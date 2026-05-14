<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
declare(strict_types=1);

require_once __DIR__ . '/db.php';

$pdo = db();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $pdo->prepare('select id, name, location from universities where status = 1 order by name asc');
    $stmt->execute();
    json_response(['ok' => true, 'data' => $stmt->fetchAll()]);
}

if ($method === 'POST') {
    require_owner();
    $name = trim($_POST['name'] ?? '');
    $location = trim($_POST['location'] ?? '');

    if ($name === '' || $location === '') {
        json_response(['ok' => false, 'message' => 'Universitet nomi va joylashuvini kiriting'], 422);
    }

    $stmt = $pdo->prepare(
        'insert into universities (name, location, status) values (:name, :location, 1)
         on duplicate key update location = values(location), status = 1'
    );
    $stmt->execute(['name' => $name, 'location' => $location]);

    json_response(['ok' => true, 'message' => 'Universitet qo\'shildi']);
}

if ($method === 'DELETE') {
    require_owner();
    parse_str(file_get_contents('php://input'), $payload);
    $id = (int)($payload['id'] ?? 0);

    if ($id <= 0) {
        json_response(['ok' => false, 'message' => 'Universitet ID noto\'g\'ri'], 422);
    }

    $stmt = $pdo->prepare('update universities set status = 0 where id = :id');
    $stmt->execute(['id' => $id]);

    json_response(['ok' => true, 'message' => 'Universitet o\'chirildi']);
}

json_response(['ok' => false, 'message' => 'Method not allowed'], 405);
