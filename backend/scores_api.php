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

if ($method === 'POST') {
    // save a student's score
    $input = json_input();
    $student_id = isset($input['student_id']) ? (int)$input['student_id'] : (int)($_SESSION['user_id'] ?? 0);
    $test_id = isset($input['test_id']) ? (int)$input['test_id'] : 0;
    $scored_points = isset($input['scored_points']) ? (int)$input['scored_points'] : null;
    $total_points = isset($input['total_points']) ? (int)$input['total_points'] : null;

    if (!$student_id || !$test_id || $scored_points === null || $total_points === null) {
        send_error('student_id, test_id, scored_points va total_points kerak', 422);
    }

    $percentage = $total_points > 0 ? (int)round(($scored_points / $total_points) * 100) : 0;
    $stmt = $pdo->prepare('INSERT INTO student_scores (student_id, test_id, scored_points, total_points, percentage, attempted_at) VALUES (:student_id, :test_id, :scored_points, :total_points, :percentage, NOW())');
    $stmt->execute(['student_id' => $student_id, 'test_id' => $test_id, 'scored_points' => $scored_points, 'total_points' => $total_points, 'percentage' => $percentage]);

    send_success(['score_id' => (int)$pdo->lastInsertId(), 'percentage' => $percentage], 'Ball saqlandi');

} elseif ($method === 'GET') {
    // /scores_api.php?student_id= or ?ranking=1
    if (isset($_GET['student_id'])) {
        $sid = (int)$_GET['student_id'];
        $stmt = $pdo->prepare('SELECT * FROM student_scores WHERE student_id = :sid ORDER BY attempted_at DESC');
        $stmt->execute(['sid' => $sid]);
        send_success($stmt->fetchAll());
    }

    if (isset($_GET['ranking'])) {
        // simple ranking by average percentage
        $stmt = $pdo->query('SELECT student_id, AVG(percentage) AS avg_percentage, COUNT(*) AS attempts FROM student_scores GROUP BY student_id ORDER BY avg_percentage DESC LIMIT 100');
        send_success($stmt->fetchAll());
    }

    send_error('student_id yoki ranking parametrini qo\'ying', 422);

} else {
    send_error('Method not allowed', 405);
}
