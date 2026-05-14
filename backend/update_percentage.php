<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
declare(strict_types=1);

require_once __DIR__ . '/db.php';
require_owner();

$id = (int)($_POST['id'] ?? 0);
$score = max(0, min(100, (float)($_POST['score'] ?? 0)));
if ($id <= 0) json_response(['ok' => false, 'message' => 'ID noto\'g\'ri'], 422);

$pdo = db();

// Store as a synthetic result row if a direct student percentage column does not exist.
$stmt = $pdo->prepare(
    'insert into results (student_id, test_id, score)
     values (:student_id, 1, :score)
     on duplicate key update score = values(score)'
);
$stmt->execute(['student_id' => $id, 'score' => $score]);

json_response(['ok' => true, 'data' => ['id' => $id, 'score' => $score]]);
