<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
declare(strict_types=1);

require_once __DIR__ . '/db.php';
require_owner();

$pdo = db();
$action = $_GET['action'] ?? $_POST['action'] ?? 'snapshot';

if ($action === 'snapshot') {
    $universities = $pdo->query('select id, name, name as domain, name as region, 1 as status from universities order by name')->fetchAll();
    $admins = $pdo->query('select id, name, email, role, status, university_id from users where role = "admin" order by name')->fetchAll();
    $teachers = $pdo->query('select id, name, email, role, status, university_id from users where role = "teacher" order by name')->fetchAll();
    $students = $pdo->query('select id, name, email, role, status, university_id from users where role = "student" order by name')->fetchAll();
    $subjects = $pdo->query(
        'select s.id, s.name, u.name as teacher, s.status, s.start_time, s.end_time,
          (select count(*) from lessons l where l.subject_id = s.id) as topics,
          (select count(*) from subject_groups sg join student_groups stg on stg.group_id = sg.group_id where sg.subject_id = s.id) as students
         from subjects s
         join users u on u.id = s.teacher_id
         order by s.name'
    )->fetchAll();
    $queue = $pdo->query('select * from test_submissions order by submitted_at desc limit 100')->fetchAll();
    $alerts = $pdo->query('select * from security_alerts order by time desc limit 100')->fetchAll();

    json_response(['ok' => true, 'data' => compact('universities', 'admins', 'teachers', 'students', 'subjects', 'queue', 'alerts')]);
}

json_response(['ok' => false, 'message' => 'Unknown action'], 400);
