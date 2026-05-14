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
    json_response(['ok' => false, 'message' => 'Admin scope required'], 403);
}

$studentId = (int)($_GET['student_id'] ?? 0);
if ($studentId <= 0) {
    json_response(['ok' => false, 'message' => 'student_id required'], 422);
}

$pdo = db();

// Strict university scope: admin cannot read another university student.
$studentStmt = $pdo->prepare(
    'select id, full_name, email, group_code, status
     from users
     where id = :student_id and university_id = :university_id and role = "student"
     limit 1'
);
$studentStmt->execute(['student_id' => $studentId, 'university_id' => $universityId]);
$student = $studentStmt->fetch();

if (!$student) {
    json_response(['ok' => false, 'message' => 'Talaba topilmadi yoki boshqa universitetga tegishli'], 404);
}

$recordsStmt = $pdo->prepare(
    'select s.name as subject_name, ar.grade, ar.progress, ar.updated_at
     from student_academic_records ar
     join subjects s on s.id = ar.subject_id
     where ar.student_id = :student_id
     order by s.name asc'
);
$recordsStmt->execute(['student_id' => $studentId]);

$historyStmt = $pdo->prepare(
    'select subject_name, question_title, status, score, submitted_at, graded_at
     from test_submissions
     where student_id = :student_id
     order by submitted_at desc
     limit 25'
);
$historyStmt->execute(['student_id' => $studentId]);

json_response([
    'ok' => true,
    'data' => [
        'student' => $student,
        'academicRecords' => $recordsStmt->fetchAll(),
        'testHistory' => $historyStmt->fetchAll(),
    ],
]);
