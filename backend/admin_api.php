<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
declare(strict_types=1);

require_once __DIR__ . '/db.php';

session_start();
$pdo = db();

$role = $_SESSION['role'] ?? null;
$sessionUniversityId = (int)($_SESSION['university_id'] ?? 0);
$universityId = (int)($_GET['university_id'] ?? $sessionUniversityId);

if ($role !== 'admin' || $universityId <= 0 || $universityId !== $sessionUniversityId) {
    json_response(['ok' => false, 'message' => 'Admin universitet scope xato'], 403);
}

$action = $_GET['action'] ?? $_POST['action'] ?? 'snapshot';

if ($action === 'snapshot') {
    $studentsStmt = $pdo->prepare('select id, name, email, status, university_id from users where role = "student" and university_id = :uid order by name');
    $studentsStmt->execute(['uid' => $universityId]);

    $teachersStmt = $pdo->prepare('select id, name, email, status, university_id from users where role = "teacher" and university_id = :uid order by name');
    $teachersStmt->execute(['uid' => $universityId]);

    $subjectsStmt = $pdo->prepare(
        'select s.id, s.name, u.name as teacher, s.status, s.start_time, s.end_time
         from subjects s
         join users u on u.id = s.teacher_id
         where u.university_id = :uid
         order by s.name'
    );
    $subjectsStmt->execute(['uid' => $universityId]);

    $alertsStmt = $pdo->prepare('select * from security_alerts where university_id = :uid order by time desc limit 100');
    $alertsStmt->execute(['uid' => $universityId]);

    json_response(['ok' => true, 'data' => [
        'students' => $studentsStmt->fetchAll(),
        'teachers' => $teachersStmt->fetchAll(),
        'subjects' => $subjectsStmt->fetchAll(),
        'securityAlerts' => $alertsStmt->fetchAll(),
    ]]);
}

if ($action === 'add_teacher' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $name = trim($_POST['name'] ?? '');
    $email = trim($_POST['email'] ?? '');
    $password = $_POST['password'] ?? '';
    if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 8) {
        json_response(['ok' => false, 'message' => 'Teacher ma\'lumotlari to\'liq emas'], 422);
    }
    $stmt = $pdo->prepare('insert into users (name, email, password, role, status, university_id) values (:name, :email, :password, "teacher", "active", :uid)');
    $stmt->execute(['name' => $name, 'email' => $email, 'password' => password_hash($password, PASSWORD_BCRYPT), 'uid' => $universityId]);
    json_response(['ok' => true, 'message' => 'Teacher qo\'shildi']);
}

json_response(['ok' => false, 'message' => 'Unknown action'], 400);
