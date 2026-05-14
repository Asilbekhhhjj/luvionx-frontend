<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
declare(strict_types=1);

require_once __DIR__ . '/db.php';

session_start();
$pdo = db();
$teacherId = (int)($_SESSION['user_id'] ?? $_GET['teacher_id'] ?? 0);

if (($_SESSION['role'] ?? 'teacher') !== 'teacher' || $teacherId <= 0) {
    json_response(['ok' => false, 'message' => 'Teacher session kerak'], 403);
}

$action = $_GET['action'] ?? $_POST['action'] ?? 'snapshot';

if ($action === 'snapshot') {
    $subjectsStmt = $pdo->prepare('select id, name, status, start_time, end_time from subjects where teacher_id = :tid order by name');
    $subjectsStmt->execute(['tid' => $teacherId]);

    $queueStmt = $pdo->prepare(
        'select ts.*
         from test_submissions ts
         join subjects s on s.name = ts.subject_name
         where s.teacher_id = :tid and ts.status = "pending"
         order by ts.submitted_at desc'
    );
    $queueStmt->execute(['tid' => $teacherId]);

    json_response(['ok' => true, 'data' => ['subjects' => $subjectsStmt->fetchAll(), 'reviewQueue' => $queueStmt->fetchAll()]]);
}

json_response(['ok' => false, 'message' => 'Unknown action'], 400);
