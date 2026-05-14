<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
declare(strict_types=1);

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/lib/JwtAuth.php';
require_once __DIR__ . '/lib/FirebaseSync.php';

$pdo = db();
$jwtSecret = getenv('JWT_SECRET') ?: 'CHANGE_ME_IN_PRODUCTION';

function request_body(): array
{
    $raw = file_get_contents('php://input') ?: '';
    $json = json_decode($raw, true);
    return is_array($json) ? $json : $_POST;
}

function api_route(): string
{
    return '/' . trim($_SERVER['PATH_INFO'] ?? ($_GET['route'] ?? ''), '/');
}

function bearer_token(): ?string
{
    $header = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
    if (str_starts_with($header, 'Bearer ')) return substr($header, 7);
    return null;
}

function auth_user(PDO $pdo, string $jwtSecret): array
{
    $token = bearer_token();
    $payload = $token ? JwtAuth::verify($token, $jwtSecret) : null;
    if (!$payload || empty($payload['id'])) json_response(['ok' => false, 'message' => 'Unauthorized'], 401);

    $stmt = $pdo->prepare('select id, name, email, role, status, university_id from users where id = :id limit 1');
    $stmt->execute(['id' => (int)$payload['id']]);
    $user = $stmt->fetch();
    if (!$user || $user['status'] !== 'active') json_response(['ok' => false, 'message' => 'Unauthorized'], 401);
    return $user;
}

function require_role(array $user, array $roles): void
{
    if (!in_array($user['role'], $roles, true)) json_response(['ok' => false, 'message' => 'Forbidden'], 403);
}

function assert_same_university(array $user, int $universityId): void
{
    if ($user['role'] === 'owner') return;
    if ((int)$user['university_id'] !== $universityId) {
        json_response(['ok' => false, 'message' => 'Tenant violation'], 403);
    }
}

function emit_sync(PDO $pdo, string $channel, string $eventType, array $payload): void
{
    $packet = [
        'id' => uniqid($eventType . '_', true),
        'type' => $eventType,
        'payload' => $payload,
        'university_id' => $payload['university_id'] ?? null,
        'group_id' => $payload['group_id'] ?? null,
        'created_at' => round(microtime(true) * 1000),
    ];
    $stmt = $pdo->prepare('insert into realtime_events (channel, event_type, payload) values (:channel, :event_type, :payload)');
    $stmt->execute(['channel' => $channel, 'event_type' => $eventType, 'payload' => json_encode($packet, JSON_UNESCAPED_UNICODE)]);
    FirebaseSync::fromEnv()->push('sync/' . $channel, $packet);
}

$route = api_route();
$method = $_SERVER['REQUEST_METHOD'];

try {
    if ($route === '/auth/login' && $method === 'POST') {
        $body = request_body();
        $login = trim($body['login'] ?? '');
        $password = $body['password'] ?? '';
        $stmt = $pdo->prepare('select id, name, email, password, role, status, university_id from users where email = :login or substring_index(email, "@", 1) = :login limit 1');
        $stmt->execute(['login' => $login]);
        $user = $stmt->fetch();
        if (!$user || !password_verify($password, $user['password']) || $user['status'] !== 'active') {
            json_response(['ok' => false, 'message' => 'Login yoki parol xato'], 401);
        }
        $token = JwtAuth::sign(['id' => (int)$user['id'], 'role' => $user['role'], 'university_id' => $user['university_id']], $GLOBALS['jwtSecret']);
        json_response(['ok' => true, 'data' => ['token' => $token, 'user' => ['id' => (int)$user['id'], 'name' => $user['name'], 'email' => $user['email'], 'role' => $user['role'], 'university_id' => $user['university_id']]]]);
    }

    if ($route === '/auth/register' && $method === 'POST') {
        $body = request_body();
        $name = trim($body['name'] ?? '');
        $email = trim($body['email'] ?? '');
        $password = $body['password'] ?? '';
        $universityId = (int)($body['university_id'] ?? 0);
        $groupName = trim($body['group'] ?? '');
        if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 8 || $universityId <= 0 || $groupName === '') {
            json_response(['ok' => false, 'message' => 'Ma\'lumotlar to\'liq emas'], 422);
        }
        $pdo->beginTransaction();
        $stmt = $pdo->prepare('insert into users (name, email, password, role, status, university_id) values (:name, :email, :password, "student", "pending", :university_id)');
        $stmt->execute(['name' => $name, 'email' => $email, 'password' => password_hash($password, PASSWORD_BCRYPT), 'university_id' => $universityId]);
        $studentId = (int)$pdo->lastInsertId();
        $groupStmt = $pdo->prepare('insert into `groups` (name, university_id) values (:name, :university_id) on duplicate key update name = values(name)');
        $groupStmt->execute(['name' => $groupName, 'university_id' => $universityId]);
        $groupId = (int)$pdo->lastInsertId();
        if ($groupId === 0) {
            $lookup = $pdo->prepare('select id from `groups` where name = :name and university_id = :university_id limit 1');
            $lookup->execute(['name' => $groupName, 'university_id' => $universityId]);
            $groupId = (int)$lookup->fetchColumn();
        }
        $link = $pdo->prepare('insert ignore into student_group (student_id, group_id) values (:student_id, :group_id)');
        $link->execute(['student_id' => $studentId, 'group_id' => $groupId]);
        $pdo->commit();
        emit_sync($pdo, 'university/' . $universityId, 'on_student_reg', ['student_id' => $studentId, 'university_id' => $universityId, 'group_id' => (string)$groupId]);
        json_response(['ok' => true, 'message' => 'Ariza universitetingiz adminiga yuborildi.']);
    }

    $user = auth_user($pdo, $jwtSecret);

    if ($route === '/admin/group/create' && $method === 'POST') {
        require_role($user, ['admin']);
        $body = request_body();
        $name = trim($body['name'] ?? '');
        if ($name === '') json_response(['ok' => false, 'message' => 'Group name required'], 422);
        $stmt = $pdo->prepare('insert into `groups` (name, university_id) values (:name, :university_id)');
        $stmt->execute(['name' => $name, 'university_id' => (int)$user['university_id']]);
        emit_sync($pdo, 'university/' . $user['university_id'], 'group_created', ['group_id' => (int)$pdo->lastInsertId(), 'university_id' => (int)$user['university_id']]);
        json_response(['ok' => true]);
    }

    if ($route === '/admin/teacher/create' && $method === 'POST') {
        require_role($user, ['admin']);
        $body = request_body();
        $stmt = $pdo->prepare('insert into users (name, email, password, role, status, university_id) values (:name, :email, :password, "teacher", "active", :university_id)');
        $stmt->execute(['name' => trim($body['name']), 'email' => trim($body['email']), 'password' => password_hash($body['password'], PASSWORD_BCRYPT), 'university_id' => (int)$user['university_id']]);
        emit_sync($pdo, 'university/' . $user['university_id'], 'teacher_created', ['teacher_id' => (int)$pdo->lastInsertId(), 'university_id' => (int)$user['university_id']]);
        json_response(['ok' => true]);
    }

    if ($route === '/admin/student/create' && $method === 'POST') {
        require_role($user, ['admin']);
        $body = request_body();
        $stmt = $pdo->prepare('insert into users (name, email, password, role, status, university_id) values (:name, :email, :password, "student", "active", :university_id)');
        $stmt->execute(['name' => trim($body['name']), 'email' => trim($body['email']), 'password' => password_hash($body['password'], PASSWORD_BCRYPT), 'university_id' => (int)$user['university_id']]);
        emit_sync($pdo, 'university/' . $user['university_id'], 'student_created', ['student_id' => (int)$pdo->lastInsertId(), 'university_id' => (int)$user['university_id']]);
        json_response(['ok' => true]);
    }

    if ($route === '/admin/assign-teacher' && $method === 'POST') {
        require_role($user, ['admin']);
        $body = request_body();
        $teacherId = (int)$body['teacher_id'];
        $groupId = (int)$body['group_id'];
        $check = $pdo->prepare('select count(*) from users t join `groups` g on g.university_id = t.university_id where t.id = :teacher_id and g.id = :group_id and t.role = "teacher" and t.university_id = :uid');
        $check->execute(['teacher_id' => $teacherId, 'group_id' => $groupId, 'uid' => (int)$user['university_id']]);
        if ((int)$check->fetchColumn() === 0) json_response(['ok' => false, 'message' => 'Scope violation'], 403);
        $stmt = $pdo->prepare('insert ignore into teacher_group (teacher_id, group_id) values (:teacher_id, :group_id)');
        $stmt->execute(['teacher_id' => $teacherId, 'group_id' => $groupId]);
        emit_sync($pdo, 'university/' . $user['university_id'], 'teacher_assigned', ['teacher_id' => $teacherId, 'group_id' => $groupId, 'university_id' => (int)$user['university_id']]);
        json_response(['ok' => true]);
    }

    if ($route === '/admin/assign-student' && $method === 'POST') {
        require_role($user, ['admin']);
        $body = request_body();
        $studentId = (int)$body['student_id'];
        $groupId = (int)$body['group_id'];
        $check = $pdo->prepare('select count(*) from users s join `groups` g on g.university_id = s.university_id where s.id = :student_id and g.id = :group_id and s.role = "student" and s.university_id = :uid');
        $check->execute(['student_id' => $studentId, 'group_id' => $groupId, 'uid' => (int)$user['university_id']]);
        if ((int)$check->fetchColumn() === 0) json_response(['ok' => false, 'message' => 'Scope violation'], 403);
        $stmt = $pdo->prepare('insert ignore into student_group (student_id, group_id) values (:student_id, :group_id)');
        $stmt->execute(['student_id' => $studentId, 'group_id' => $groupId]);
        emit_sync($pdo, 'university/' . $user['university_id'], 'student_assigned', ['student_id' => $studentId, 'group_id' => $groupId, 'university_id' => (int)$user['university_id']]);
        json_response(['ok' => true]);
    }

    if ($route === '/teacher/groups' && $method === 'GET') {
        require_role($user, ['teacher']);
        $stmt = $pdo->prepare('select g.id, g.name from `groups` g join teacher_group tg on tg.group_id = g.id where tg.teacher_id = :teacher_id and g.university_id = :uid order by g.name');
        $stmt->execute(['teacher_id' => (int)$user['id'], 'uid' => (int)$user['university_id']]);
        json_response(['ok' => true, 'data' => $stmt->fetchAll()]);
    }

    if (preg_match('#^/teacher/students/(\d+)$#', $route, $matches) && $method === 'GET') {
        require_role($user, ['teacher']);
        $groupId = (int)$matches[1];
        $check = $pdo->prepare('select count(*) from teacher_group tg join `groups` g on g.id = tg.group_id where tg.teacher_id = :teacher_id and tg.group_id = :group_id and g.university_id = :uid');
        $check->execute(['teacher_id' => (int)$user['id'], 'group_id' => $groupId, 'uid' => (int)$user['university_id']]);
        if ((int)$check->fetchColumn() === 0) json_response(['ok' => false, 'message' => 'Scope violation'], 403);
        $stmt = $pdo->prepare('select u.id, u.name, u.email from users u join student_group sg on sg.student_id = u.id where sg.group_id = :group_id and u.university_id = :uid and u.role = "student" order by u.name');
        $stmt->execute(['group_id' => $groupId, 'uid' => (int)$user['university_id']]);
        json_response(['ok' => true, 'data' => $stmt->fetchAll()]);
    }

    if ($route === '/student/group' && $method === 'GET') {
        require_role($user, ['student']);
        $stmt = $pdo->prepare('select g.id, g.name from `groups` g join student_group sg on sg.group_id = g.id where sg.student_id = :student_id and g.university_id = :uid limit 1');
        $stmt->execute(['student_id' => (int)$user['id'], 'uid' => (int)$user['university_id']]);
        json_response(['ok' => true, 'data' => $stmt->fetch() ?: null]);
    }

    if ($route === '/student/teachers' && $method === 'GET') {
        require_role($user, ['student']);
        $stmt = $pdo->prepare('select distinct t.id, t.name, t.email from users t join teacher_group tg on tg.teacher_id = t.id join student_group sg on sg.group_id = tg.group_id where sg.student_id = :student_id and t.university_id = :uid and t.role = "teacher" order by t.name');
        $stmt->execute(['student_id' => (int)$user['id'], 'uid' => (int)$user['university_id']]);
        json_response(['ok' => true, 'data' => $stmt->fetchAll()]);
    }

    if ($route === '/realtime' && $method === 'GET') {
        $channel = $_GET['channel'] ?? 'global';
        $after = (int)($_GET['after'] ?? 0);
        $stmt = $pdo->prepare('select id, channel, event_type, payload, created_at from realtime_events where channel = :channel and id > :after order by id asc limit 100');
        $stmt->execute(['channel' => $channel, 'after' => $after]);
        json_response(['ok' => true, 'data' => $stmt->fetchAll()]);
    }

    json_response(['ok' => false, 'message' => 'Route not found: ' . $route], 404);
} catch (Throwable $error) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    json_response(['ok' => false, 'message' => $error->getMessage()], 500);
}
