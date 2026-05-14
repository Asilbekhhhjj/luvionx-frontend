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
$login = trim((string)($input['login'] ?? ''));
$password = (string)($input['password'] ?? '');

if ($login === '' || $password === '') {
    send_error('login va password kerak', 422);
}

try {
    $pdo = db();
    $stmt = $pdo->prepare('SELECT user_id, username, email, password_hash, role FROM users WHERE email = :login OR username = :login LIMIT 1');
    $stmt->execute(['login' => $login]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password_hash'])) {
        send_error('Login yoki parol xato', 401);
    }

    session_start();
    $_SESSION['user_id'] = (int)$user['user_id'];
    $_SESSION['role'] = $user['role'];

    send_success(['id' => (int)$user['user_id'], 'username' => $user['username'], 'email' => $user['email'], 'role' => $user['role']], 'Kirish muvaffaqiyatli');
} catch (PDOException $e) {
    send_error('DB xato: ' . $e->getMessage(), 500);
}
