<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
declare(strict_types=1);

require_once __DIR__ . '/db.php';

session_start();
$pdo = db();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['ok' => false, 'message' => 'Method not allowed'], 405);
}

$login = trim($_POST['login'] ?? '');
$password = $_POST['password'] ?? '';

if ($login === '' || $password === '') {
    json_response(['ok' => false, 'message' => 'Login va parol kerak'], 422);
}

$stmt = $pdo->prepare(
    'select id, name, email, password, role, status, university_id
     from users
     where email = :login or substring_index(email, "@", 1) = :login
     limit 1'
);
$stmt->execute(['login' => $login]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user['password'])) {
    json_response(['ok' => false, 'message' => 'Login yoki parol xato'], 401);
}

if ($user['status'] !== 'active') {
    json_response(['ok' => false, 'message' => 'Akkaunt faol emas'], 403);
}

$_SESSION['user_id'] = (int)$user['id'];
$_SESSION['role'] = $user['role'];
$_SESSION['university_id'] = $user['university_id'] ? (int)$user['university_id'] : null;

json_response([
    'ok' => true,
    'data' => [
        'id' => (string)$user['id'],
        'name' => $user['name'],
        'email' => $user['email'],
        'role' => $user['role'],
        'universityId' => $user['university_id'] ? (int)$user['university_id'] : null,
    ],
]);
