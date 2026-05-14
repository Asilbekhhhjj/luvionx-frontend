<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
declare(strict_types=1);

require_once __DIR__ . '/db.php';

session_start();
$pdo = db();
$studentId = (int)($_SESSION['user_id'] ?? $_GET['student_id'] ?? 0);

if (($_SESSION['role'] ?? 'student') !== 'student' || $studentId <= 0) {
    json_response(['ok' => false, 'message' => 'Student session kerak'], 403);
}

$action = $_GET['action'] ?? $_POST['action'] ?? 'snapshot';

if ($action === 'snapshot') {
    $subjectsStmt = $pdo->prepare('select * from v_student_subjects where student_id = :sid order by subject_name');
    $subjectsStmt->execute(['sid' => $studentId]);

    $rankingStmt = $pdo->prepare(
        'select r.* from v_student_ranking r
         join student_groups sg on sg.group_id = r.group_id
         where sg.student_id = :sid
         order by r.total_score desc'
    );
    $rankingStmt->execute(['sid' => $studentId]);

    json_response(['ok' => true, 'data' => ['subjects' => $subjectsStmt->fetchAll(), 'ranking' => $rankingStmt->fetchAll()]]);
}

json_response(['ok' => false, 'message' => 'Unknown action'], 400);
