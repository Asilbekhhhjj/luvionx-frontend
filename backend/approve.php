<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
declare(strict_types=1);

require_once __DIR__ . '/db.php';
require_owner();

$id = (int)($_POST['id'] ?? 0);
if ($id <= 0) json_response(['ok' => false, 'message' => 'ID noto\'g\'ri'], 422);

$pdo = db();
$stmt = $pdo->prepare('update users set status = "active" where id = :id and role = "student"');
$stmt->execute(['id' => $id]);

json_response(['ok' => true, 'data' => ['id' => $id]]);
