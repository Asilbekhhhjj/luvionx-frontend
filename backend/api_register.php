<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
declare(strict_types=1);
require_once __DIR__ . '/db.php';

enable_cors();
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    send_error('Method not allowed', 405);
}

$input = json_input();
$name = trim((string)($input['name'] ?? ''));
$email = trim((string)($input['email'] ?? ''));
$password = (string)($input['password'] ?? '');
$role = in_array($input['role'] ?? 'student', ['student','teacher','admin','owner']) ? $input['role'] : 'student';

if ($name === '' || $email === '' || $password === '') {
    send_error('name, email va password kerak', 422);
}

try {
    $pdo = db();
    $stmt = $pdo->prepare('SELECT COUNT(*) FROM users WHERE email = :email');
    $stmt->execute(['email' => $email]);
    if ($stmt->fetchColumn() > 0) {
        send_error('Bu email bilan ro\'yxatdan o\'tilgan', 409);
    }

    $hash = password_hash($password, PASSWORD_DEFAULT);
    $insert = $pdo->prepare('INSERT INTO users (username, email, password_hash, role, created_at, updated_at) VALUES (:name, :email, :pass, :role, NOW(), NOW())');
    $insert->execute(['name' => $name, 'email' => $email, 'pass' => $hash, 'role' => $role]);
    $id = (int)$pdo->lastInsertId();

    send_success(['id' => $id, 'email' => $email, 'role' => $role], 'Ro\'yxatdan o\'tildi');
} catch (PDOException $e) {
    send_error('DB xato: ' . $e->getMessage(), 500);
}
