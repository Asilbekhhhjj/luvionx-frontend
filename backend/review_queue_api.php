<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
declare(strict_types=1);

require_once __DIR__ . '/db.php';

$pdo = db();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $status = $_GET['status'] ?? 'pending';
    $stmt = $pdo->prepare(
        'select id, student_name, subject_name, topic, question_title, student_answer, correct_answer, difficulty, status, score, submitted_at, graded_at
         from test_submissions
         where (:status = "all" or status = :status)
         order by submitted_at desc'
    );
    $stmt->execute(['status' => $status]);

    json_response(['ok' => true, 'data' => $stmt->fetchAll()]);
}

if ($method === 'POST') {
    $action = $_POST['action'] ?? '';

    if ($action === 'grade') {
        $id = (int)($_POST['id'] ?? 0);
        $score = max(0, min(1, (float)($_POST['score'] ?? 0)));
        $status = $_POST['status'] === 'rejected' ? 'rejected' : 'checked';

        $pdo->beginTransaction();
        $stmt = $pdo->prepare('update test_submissions set status = :status, score = :score, graded_at = now() where id = :id');
        $stmt->execute(['status' => $status, 'score' => $score, 'id' => $id]);

        $notify = $pdo->prepare(
            'insert into notifications (title, message)
             values (:title, :message)'
        );
        $notify->execute([
            'title' => 'Test tekshirildi',
            'message' => "Submission #{$id} {$status} qilindi. Ball: {$score}",
        ]);
        $pdo->commit();

        json_response(['ok' => true, 'message' => 'Submission yangilandi']);
    }

    if ($action === 'create') {
        $stmt = $pdo->prepare(
            'insert into test_submissions (student_name, subject_name, topic, question_title, student_answer, correct_answer, difficulty, status)
             values (:student_name, :subject_name, :topic, :question_title, :student_answer, :correct_answer, :difficulty, "pending")'
        );
        $stmt->execute([
            'student_name' => $_POST['student_name'] ?? 'Unknown student',
            'subject_name' => $_POST['subject_name'] ?? 'Unknown subject',
            'topic' => $_POST['topic'] ?? 'Mavzu',
            'question_title' => $_POST['question_title'] ?? 'Savol',
            'student_answer' => $_POST['student_answer'] ?? '',
            'correct_answer' => $_POST['correct_answer'] ?? '',
            'difficulty' => $_POST['difficulty'] ?? 'Medium',
        ]);
        json_response(['ok' => true, 'message' => 'Submission queuega qo\'shildi']);
    }
}

json_response(['ok' => false, 'message' => 'Method not allowed'], 405);
