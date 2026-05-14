<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
declare(strict_types=1);

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/lib/FirebaseSync.php';

session_start();
$pdo = db();

function body(): array
{
    $raw = file_get_contents('php://input') ?: '';
    $json = json_decode($raw, true);
    if (is_array($json)) return $json;
    return $_POST;
}

function route(): string
{
    $path = $_SERVER['PATH_INFO'] ?? ($_GET['route'] ?? '');
    return '/' . trim($path, '/');
}

function current_user(PDO $pdo): ?array
{
    $id = $_SESSION['user_id'] ?? null;
    if (!$id) return null;
    $stmt = $pdo->prepare('select id, name, email, role, status, university_id from users where id = :id limit 1');
    $stmt->execute(['id' => $id]);
    $user = $stmt->fetch();
    return $user ?: null;
}

function require_auth(PDO $pdo): array
{
    $user = current_user($pdo);
    if (!$user || $user['status'] !== 'active') json_response(['ok' => false, 'message' => 'Unauthorized'], 401);
    return $user;
}

function require_roles(PDO $pdo, array $roles): array
{
    $user = require_auth($pdo);
    if (!in_array($user['role'], $roles, true)) json_response(['ok' => false, 'message' => 'Forbidden'], 403);
    return $user;
}

function emit_event(PDO $pdo, string $channel, string $eventType, array $payload): void
{
    $packet = ['id' => uniqid($eventType . '_', true), 'type' => $eventType, 'payload' => $payload, 'created_at' => round(microtime(true) * 1000)];
    if (isset($payload['university_id'])) $packet['university_id'] = (int)$payload['university_id'];
    if (isset($payload['group_id'])) $packet['group_id'] = (string)$payload['group_id'];

    $stmt = $pdo->prepare('insert into realtime_events (channel, event_type, payload) values (:channel, :event_type, :payload)');
    $stmt->execute(['channel' => $channel, 'event_type' => $eventType, 'payload' => json_encode($packet, JSON_UNESCAPED_UNICODE)]);

    $sync = FirebaseSync::fromEnv();
    $sync->push('sync/' . $channel, $packet);
}

function apply_subject_time_status(PDO $pdo): void
{
    $pdo->exec("update subjects set status = 'locked' where start_time is not null and start_time > now() and status <> 'locked'");
    $pdo->exec("update subjects set status = 'active' where (start_time is null or start_time <= now()) and (end_time is null or end_time >= now()) and status <> 'active'");
    $pdo->exec("update subjects set status = 'locked' where end_time is not null and end_time < now() and status <> 'finished'");
}

$method = $_SERVER['REQUEST_METHOD'];
$route = route();
apply_subject_time_status($pdo);

if ($route === '/auth/login' && $method === 'POST') {
    $data = body();
    $login = trim($data['login'] ?? '');
    $password = $data['password'] ?? '';
    $stmt = $pdo->prepare('select id, name, email, password, role, status, university_id from users where email = :login or substring_index(email, "@", 1) = :login limit 1');
    $stmt->execute(['login' => $login]);
    $user = $stmt->fetch();
    if (!$user || !password_verify($password, $user['password']) || $user['status'] !== 'active') {
        json_response(['ok' => false, 'message' => 'Login yoki parol xato'], 401);
    }
    $_SESSION['user_id'] = (int)$user['id'];
    $_SESSION['role'] = $user['role'];
    $_SESSION['university_id'] = $user['university_id'] ? (int)$user['university_id'] : null;
    json_response(['ok' => true, 'data' => ['id' => (int)$user['id'], 'name' => $user['name'], 'email' => $user['email'], 'role' => $user['role'], 'university_id' => $user['university_id']]]);
}

if ($route === '/auth/register' && $method === 'POST') {
    $data = body();
    $name = trim($data['name'] ?? '');
    $email = trim($data['email'] ?? '');
    $password = $data['password'] ?? '';
    $universityId = (int)($data['university_id'] ?? 0);
    $groupName = trim($data['group'] ?? '');
    if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 8 || $universityId <= 0 || $groupName === '') {
        json_response(['ok' => false, 'message' => 'Ma\'lumotlar to\'liq emas'], 422);
    }
    $pdo->beginTransaction();
    $stmt = $pdo->prepare('insert into users (name, email, password, role, status, university_id) values (:name, :email, :password, "student", "pending", :university_id)');
    $stmt->execute(['name' => $name, 'email' => $email, 'password' => password_hash($password, PASSWORD_BCRYPT), 'university_id' => $universityId]);
    $studentId = (int)$pdo->lastInsertId();
    $group = $pdo->prepare('insert into `groups` (name, university_id) values (:name, :university_id) on duplicate key update name = values(name)');
    $group->execute(['name' => $groupName, 'university_id' => $universityId]);
    $groupId = (int)$pdo->lastInsertId();
    if ($groupId === 0) {
        $lookup = $pdo->prepare('select id from `groups` where name = :name and university_id = :university_id limit 1');
        $lookup->execute(['name' => $groupName, 'university_id' => $universityId]);
        $groupId = (int)$lookup->fetchColumn();
    }
    $link = $pdo->prepare('insert ignore into student_groups (student_id, group_id) values (:student_id, :group_id)');
    $link->execute(['student_id' => $studentId, 'group_id' => $groupId]);
    emit_event($pdo, 'admin_' . $universityId, 'student_registered', ['student_id' => $studentId]);
    $pdo->commit();
    json_response(['ok' => true, 'message' => 'Ariza universitetingiz adminiga yuborildi.']);
}

if ($route === '/users' && $method === 'GET') {
    $user = require_auth($pdo);
    if ($user['role'] === 'owner') {
        $stmt = $pdo->query('select id, name, email, role, status, university_id from users order by id desc');
    } else {
        $stmt = $pdo->prepare('select id, name, email, role, status, university_id from users where university_id = :uid order by id desc');
        $stmt->execute(['uid' => $user['university_id']]);
    }
    json_response(['ok' => true, 'data' => $stmt->fetchAll()]);
}

if ($route === '/subjects' && $method === 'GET') {
    $user = require_auth($pdo);
    if ($user['role'] === 'student') {
        $stmt = $pdo->prepare('select subject_id as id, subject_name as name, subject_status as status from v_student_subjects where student_id = :sid');
        $stmt->execute(['sid' => $user['id']]);
    } elseif ($user['role'] === 'teacher') {
        $stmt = $pdo->prepare('select id, name, status, start_time, end_time from subjects where teacher_id = :teacher_id order by id desc');
        $stmt->execute(['teacher_id' => $user['id']]);
    } elseif ($user['role'] === 'admin') {
        $stmt = $pdo->prepare('select s.id, s.name, s.status, s.start_time, s.end_time from subjects s join users t on t.id = s.teacher_id where t.university_id = :uid order by s.id desc');
        $stmt->execute(['uid' => $user['university_id']]);
    } else {
        $stmt = $pdo->query('select id, name, status, start_time, end_time from subjects order by id desc');
    }
    json_response(['ok' => true, 'data' => $stmt->fetchAll()]);
}

if ($route === '/subjects' && $method === 'POST') {
    $user = require_roles($pdo, ['teacher']);
    $data = body();
    $name = trim($data['name'] ?? '');
    $groups = $data['groups'] ?? [];
    if ($name === '') json_response(['ok' => false, 'message' => 'Fan nomi kerak'], 422);
    $stmt = $pdo->prepare('insert into subjects (name, teacher_id, start_time, end_time, status) values (:name, :teacher_id, :start_time, :end_time, "active")');
    $stmt->execute(['name' => $name, 'teacher_id' => $user['id'], 'start_time' => $data['start_time'] ?? null, 'end_time' => $data['end_time'] ?? null]);
    $subjectId = (int)$pdo->lastInsertId();
    foreach ((array)$groups as $groupId) {
        $link = $pdo->prepare('insert ignore into subject_groups (subject_id, group_id) values (:subject_id, :group_id)');
        $link->execute(['subject_id' => $subjectId, 'group_id' => (int)$groupId]);
    }
    emit_event($pdo, 'subjects', 'subject_created', ['subject_id' => $subjectId]);
    json_response(['ok' => true, 'data' => ['id' => $subjectId]]);
}

if ($route === '/subjects/unlock' && $method === 'POST') {
    require_roles($pdo, ['owner']);
    $id = (int)(body()['id'] ?? 0);
    $stmt = $pdo->prepare('update subjects set status = "active", end_time = date_add(now(), interval 30 day) where id = :id');
    $stmt->execute(['id' => $id]);
    emit_event($pdo, 'subjects', 'subject_unlocked', ['subject_id' => $id]);
    json_response(['ok' => true]);
}

if ($route === '/tests' && $method === 'POST') {
    $user = require_auth($pdo);
    $data = body();
    $stmt = $pdo->prepare('insert into tests (subject_id, question, correct_answer, created_by, status) values (:subject_id, :question, :correct_answer, :created_by, "approved")');
    $stmt->execute(['subject_id' => (int)$data['subject_id'], 'question' => $data['question'], 'correct_answer' => $data['correct_answer'] ?? null, 'created_by' => $user['id']]);
    $testId = (int)$pdo->lastInsertId();
    foreach (($data['options'] ?? []) as $option) {
        $opt = $pdo->prepare('insert into test_options (test_id, option_text, is_correct) values (:test_id, :option_text, :is_correct)');
        $opt->execute(['test_id' => $testId, 'option_text' => $option['text'], 'is_correct' => !empty($option['is_correct']) ? 1 : 0]);
    }
    json_response(['ok' => true, 'data' => ['id' => $testId]]);
}

if ($route === '/results' && $method === 'POST') {
    $user = require_roles($pdo, ['student']);
    $data = body();
    $testId = (int)$data['test_id'];
    $selectedOptionId = (int)$data['option_id'];
    $correct = $pdo->prepare('select is_correct from test_options where id = :id and test_id = :test_id limit 1');
    $correct->execute(['id' => $selectedOptionId, 'test_id' => $testId]);
    $isCorrect = (int)($correct->fetchColumn() ?: 0);
    $score = $isCorrect ? 0.01 : 0;
    $stmt = $pdo->prepare('insert into results (student_id, test_id, score, attempts, correct_count, wrong_count, total_score) values (:student_id, :test_id, :score, 1, :correct_count, :wrong_count, :score) on duplicate key update attempts = attempts + 1, correct_count = correct_count + values(correct_count), wrong_count = wrong_count + values(wrong_count), score = values(score), total_score = total_score + values(score)');
    $stmt->execute(['student_id' => $user['id'], 'test_id' => $testId, 'score' => $score, 'correct_count' => $isCorrect ? 1 : 0, 'wrong_count' => $isCorrect ? 0 : 1]);
    emit_event($pdo, 'ranking', 'result_created', ['student_id' => $user['id'], 'test_id' => $testId]);
    json_response(['ok' => true, 'data' => ['correct' => (bool)$isCorrect, 'score' => $score]]);
}

if ($route === '/realtime' && $method === 'GET') {
    $channel = $_GET['channel'] ?? 'global';
    $after = (int)($_GET['after'] ?? 0);
    $stmt = $pdo->prepare('select id, channel, event_type, payload, created_at from realtime_events where channel = :channel and id > :after order by id asc limit 100');
    $stmt->execute(['channel' => $channel, 'after' => $after]);
    json_response(['ok' => true, 'data' => $stmt->fetchAll()]);
}

json_response(['ok' => false, 'message' => 'Route not found: ' . $route], 404);
