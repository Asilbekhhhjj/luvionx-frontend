<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
declare(strict_types=1);

require_once __DIR__ . '/db.php';

$pdo = db();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['ok' => false, 'message' => 'Method not allowed'], 405);
}

$fullName = trim($_POST['full_name'] ?? '');
$email = trim($_POST['email'] ?? '');
$password = $_POST['password'] ?? '';
$universityId = (int)($_POST['university_id'] ?? 0);
$groupNumber = trim($_POST['group_number'] ?? '');

if ($fullName === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 8 || $universityId <= 0) {
    json_response(['ok' => false, 'message' => 'Ma\'lumotlarni to\'liq va to\'g\'ri kiriting'], 422);
}

if (!preg_match('/^\d{2,4}-\d{2}$/', $groupNumber)) {
    json_response(['ok' => false, 'message' => 'Guruh raqamini 472-22 formatida kiriting'], 422);
}

$check = $pdo->prepare('select id from users where email = :email limit 1');
$check->execute(['email' => $email]);
if ($check->fetch()) {
    json_response(['ok' => false, 'message' => 'Bu email allaqachon ro\'yxatdan o\'tgan'], 409);
}

$hash = password_hash($password, PASSWORD_BCRYPT);

$stmt = $pdo->prepare(
    'insert into users (full_name, email, password, role, status, university_id, group_code)
     values (:full_name, :email, :password, :role, :status, :university_id, :group_code)'
);
$stmt->execute([
    'full_name' => $fullName,
    'email' => $email,
    'password' => $hash,
    'role' => 'student',
    'status' => 'pending',
    'university_id' => $universityId,
    'group_code' => $groupNumber,
]);

json_response(['ok' => true, 'message' => 'Ariza yuborildi. Owner tasdiqlashini kuting.']);
