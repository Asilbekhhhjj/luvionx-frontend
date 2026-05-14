<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
declare(strict_types=1);

require_once __DIR__ . '/db.php';

session_start();
$role = $_SESSION['role'] ?? null;
$universityId = (int)($_SESSION['university_id'] ?? 0);

if ($role !== 'admin' || $universityId <= 0) {
    json_response(['ok' => false, 'message' => 'Admin scope talab qilinadi'], 403);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['ok' => false, 'message' => 'Method not allowed'], 405);
}

$fullName = trim($_POST['full_name'] ?? '');
$email = trim($_POST['email'] ?? '');
$phone = trim($_POST['phone'] ?? '');
$password = $_POST['password'] ?? '';
$faculty = trim($_POST['faculty'] ?? '');
$department = trim($_POST['department'] ?? '');
$targetGroup = trim($_POST['target_group'] ?? '');
$subjects = $_POST['subjects'] ?? [];
if (is_string($subjects)) {
    $subjects = array_filter(array_map('trim', explode(',', $subjects)));
}
$subjects = array_slice(array_unique($subjects), 0, 5);

if ($fullName === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 8 || count($subjects) === 0) {
    json_response(['ok' => false, 'message' => 'Ma\'lumotlar to\'liq emas'], 422);
}

$pdo = db();
$pdo->beginTransaction();

$teacherStmt = $pdo->prepare(
    'insert into teachers (full_name, email, phone, password, university_id)
     values (:full_name, :email, :phone, :password, :university_id)'
);
$teacherStmt->execute([
    'full_name' => $fullName,
    'email' => $email,
    'phone' => $phone,
    'password' => password_hash($password, PASSWORD_BCRYPT),
    'university_id' => $universityId,
]);
$teacherId = (int)$pdo->lastInsertId();

$subjectSelect = $pdo->prepare('select id from subjects where name = :name and teacher_id = :teacher_id limit 1');
$subjectInsert = $pdo->prepare('insert into subjects (name, teacher_id, topic_count) values (:name, :teacher_id, 20)');
$junction = $pdo->prepare(
    'insert into teacher_subjects (teacher_id, subject_id, target_group, department)
     values (:teacher_id, :subject_id, :target_group, :department)'
);

foreach ($subjects as $subjectName) {
    $subjectSelect->execute(['name' => $subjectName, 'teacher_id' => $teacherId]);
    $subjectId = (int)($subjectSelect->fetchColumn() ?: 0);
    if ($subjectId === 0) {
        $subjectInsert->execute(['name' => $subjectName, 'teacher_id' => $teacherId]);
        $subjectId = (int)$pdo->lastInsertId();
    }

    $junction->execute([
        'teacher_id' => $teacherId,
        'subject_id' => $subjectId,
        'target_group' => $targetGroup ?: null,
        'department' => $department ?: $faculty,
    ]);
}

$pdo->commit();
json_response(['ok' => true, 'message' => 'O\'qituvchi qo\'shildi', 'teacher_id' => $teacherId]);
