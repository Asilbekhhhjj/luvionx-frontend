<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
declare(strict_types=1);
require_once __DIR__ . '/db.php';

enable_cors();
session_start();
if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
    send_error('Method not allowed', 405);
}

$input = json_input();
$id = isset($input['id']) ? (int)$input['id'] : null;
$action = $input['action'] ?? '';
$comment = $input['teacher_comment'] ?? null;

if (!$id || !in_array($action, ['approve','reject'], true)) {
    send_error('id va action (approve|reject) kerak', 422);
}

require_role(['teacher','admin']);

try {
    $pdo = db();
    $stmt = $pdo->prepare('SELECT * FROM student_tests WHERE test_id = :id');
    $stmt->execute(['id' => $id]);
    $test = $stmt->fetch();
    if (!$test) send_error('Test topilmadi', 404);

    $status = $action === 'approve' ? 'approved' : 'rejected';
    $approved_by = (int)($_SESSION['user_id'] ?? 0);

    $upd = $pdo->prepare('UPDATE student_tests SET status = :status, approved_by = :approved_by, teacher_comment = :comment, updated_at = NOW() WHERE test_id = :id');
    $upd->execute(['status' => $status, 'approved_by' => $approved_by, 'comment' => $comment, 'id' => $id]);

    send_success(['test_id' => $id, 'status' => $status], 'Status o\'zgardi');
} catch (PDOException $e) {
    send_error('DB xato: ' . $e->getMessage(), 500);
}
