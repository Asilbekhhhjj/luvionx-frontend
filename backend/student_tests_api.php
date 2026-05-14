<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
declare(strict_types=1);
require_once __DIR__ . '/db.php';

enable_cors();
session_start();
$pdo = db();

$method = $_SERVER['REQUEST_METHOD'];
$id = isset($_GET['id']) ? (int)$_GET['id'] : null;

if ($method === 'GET') {
    if ($id) {
        $stmt = $pdo->prepare('SELECT * FROM student_tests WHERE test_id = :id');
        $stmt->execute(['id' => $id]);
        $row = $stmt->fetch();
        if (!$row) send_error('Test topilmadi', 404);
        send_success($row);
    }

    // list - with optional student_id filter
    $studentId = isset($_GET['student_id']) ? (int)$_GET['student_id'] : null;
    if ($studentId) {
        $stmt = $pdo->prepare('SELECT * FROM student_tests WHERE student_id = :sid ORDER BY created_at DESC');
        $stmt->execute(['sid' => $studentId]);
        $rows = $stmt->fetchAll();
        send_success($rows);
    }

    $stmt = $pdo->query('SELECT * FROM student_tests ORDER BY created_at DESC LIMIT 500');
    send_success($stmt->fetchAll());

} elseif ($method === 'POST') {
    // create a new student test - only students
    require_role(['student']);
    $input = json_input();
    $student_id = (int)($_SESSION['user_id'] ?? 0);
    $subject_id = (int)($input['subject_id'] ?? 0);
    $topic_number = isset($input['topic_number']) ? (int)$input['topic_number'] : null;
    $question = trim((string)($input['question'] ?? ''));
    $options = $input['options'] ?? null;
    $correct_answer = trim((string)($input['correct_answer'] ?? ''));

    if (!$subject_id || !$topic_number || $question === '' || !is_array($options) || $correct_answer === '') {
        send_error('subject_id, topic_number, question, options va correct_answer kerak', 422);
    }

    // store options as JSON
    $options_json = json_encode($options, JSON_UNESCAPED_UNICODE);

    $stmt = $pdo->prepare('INSERT INTO student_tests (student_id, subject_id, topic_number, question, options, correct_answer, status, created_at, updated_at) VALUES (:student_id, :subject_id, :topic_number, :question, :options, :correct_answer, :status, NOW(), NOW())');
    $stmt->execute([
        'student_id' => $student_id,
        'subject_id' => $subject_id,
        'topic_number' => $topic_number,
        'question' => $question,
        'options' => $options_json,
        'correct_answer' => $correct_answer,
        'status' => 'draft'
    ]);

    $newId = (int)$pdo->lastInsertId();
    send_success(['test_id' => $newId], 'Test yaratildi');

} elseif ($method === 'PUT') {
    // update test - only owner of test or teacher/admin
    $input = json_input();
    if (!$id) send_error('id kerak', 422);

    $stmt = $pdo->prepare('SELECT * FROM student_tests WHERE test_id = :id');
    $stmt->execute(['id' => $id]);
    $test = $stmt->fetch();
    if (!$test) send_error('Test topilmadi', 404);

    $userId = (int)($_SESSION['user_id'] ?? 0);
    $role = $_SESSION['role'] ?? null;
    if ($role !== 'teacher' && $role !== 'admin' && $test['student_id'] !== $userId) {
        send_error('Tahrirlash huquqi yo\'q', 403);
    }

    $fields = [];
    $params = ['id' => $id];
    if (isset($input['question'])) { $fields[] = 'question = :question'; $params['question'] = $input['question']; }
    if (isset($input['options'])) { $fields[] = 'options = :options'; $params['options'] = json_encode($input['options'], JSON_UNESCAPED_UNICODE); }
    if (isset($input['correct_answer'])) { $fields[] = 'correct_answer = :correct_answer'; $params['correct_answer'] = $input['correct_answer']; }
    if (isset($input['status'])) { $fields[] = 'status = :status'; $params['status'] = $input['status']; }

    if (count($fields) === 0) send_error('Hech narsa yangilanmadi', 400);

    $sql = 'UPDATE student_tests SET ' . implode(', ', $fields) . ', updated_at = NOW() WHERE test_id = :id';
    $upd = $pdo->prepare($sql);
    $upd->execute($params);
    send_success(null, 'Yangilandi');

} elseif ($method === 'DELETE') {
    // delete test - only owner or admin
    if (!$id) send_error('id kerak', 422);
    $stmt = $pdo->prepare('SELECT * FROM student_tests WHERE test_id = :id');
    $stmt->execute(['id' => $id]);
    $test = $stmt->fetch();
    if (!$test) send_error('Test topilmadi', 404);

    $userId = (int)($_SESSION['user_id'] ?? 0);
    $role = $_SESSION['role'] ?? null;
    if ($role !== 'admin' && $test['student_id'] !== $userId) send_error('O\'chirish huquqi yo\'q', 403);

    $del = $pdo->prepare('DELETE FROM student_tests WHERE test_id = :id');
    $del->execute(['id' => $id]);
    send_success(null, 'O\'chirildi');

} else {
    send_error('Method not allowed', 405);
}
