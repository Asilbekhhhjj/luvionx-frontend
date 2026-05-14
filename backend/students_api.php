<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");

declare(strict_types=1);

require_once __DIR__ . '/db.php';
require_owner();

$pdo = db();
$stmt = $pdo->prepare(
    'select id, name, email, status, group_code, updated_at
     from users
     where role = "student"
     order by created_at desc'
);
$stmt->execute();

$rows = array_map(static function (array $row): array {
    return [
        'id' => (int)$row['id'],
        'name' => $row['name'],
        'email' => $row['email'],
        'subjects' => [],
        'tests' => 0,
        'score' => 0,
        'status' => $row['status'],
        'groupCode' => $row['group_code'] ?? null,
        'lastActive' => $row['updated_at'] ?? null,
    ];
}, $stmt->fetchAll());

json_response(['ok' => true, 'data' => $rows]);
