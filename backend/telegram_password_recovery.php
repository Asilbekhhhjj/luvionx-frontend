<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
declare(strict_types=1);

// LUVIONX 7+ Telegram password recovery module.
// Configure these values from environment variables in production.
$dsn = 'mysql:host=localhost;dbname=luvionx;charset=utf8mb4';
$dbUser = 'root';
$dbPass = '';
$telegramBotToken = getenv('TELEGRAM_BOT_TOKEN') ?: 'YOUR_BOT_TOKEN_HERE';

function pdo(): PDO
{
    global $dsn, $dbUser, $dbPass;
    return new PDO($dsn, $dbUser, $dbPass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
}

function sendTelegramMessage(string $chatId, string $message): bool
{
    global $telegramBotToken;
    $url = "https://api.telegram.org/bot{$telegramBotToken}/sendMessage";
    $payload = http_build_query([
        'chat_id' => $chatId,
        'text' => $message,
        'parse_mode' => 'HTML',
    ]);

    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => $payload,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 10,
    ]);
    $response = curl_exec($ch);
    $status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    return $response !== false && $status >= 200 && $status < 300;
}

function jsonResponse(array $payload, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: application/json');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

$action = $_POST['action'] ?? '';
$database = pdo();

if ($action === 'request_code') {
    $login = trim($_POST['login'] ?? '');
    if ($login === '') jsonResponse(['ok' => false, 'message' => 'Login yoki email kiriting'], 422);

    $stmt = $database->prepare('select id, telegram_id from users where email = :login or username = :login limit 1');
    $stmt->execute(['login' => $login]);
    $user = $stmt->fetch();

    if (!$user || empty($user['telegram_id'])) {
        jsonResponse(['ok' => false, 'message' => 'Telegram ID bog\'lanmagan'], 404);
    }

    $code = (string) random_int(100000, 999999);
    $expiresAt = (new DateTimeImmutable('+10 minutes'))->format('Y-m-d H:i:s');

    $update = $database->prepare('update users set reset_code = :code, reset_code_expires_at = :expires where id = :id');
    $update->execute(['code' => $code, 'expires' => $expiresAt, 'id' => $user['id']]);

    sendTelegramMessage($user['telegram_id'], "Sizning LUVIONX 7+ tizimi uchun tiklash kodingiz: <b>{$code}</b>");
    jsonResponse(['ok' => true, 'message' => 'Tiklash kodi Telegram orqali yuborildi']);
}

if ($action === 'reset_password') {
    $login = trim($_POST['login'] ?? '');
    $code = trim($_POST['code'] ?? '');
    $newPassword = $_POST['new_password'] ?? '';

    if ($login === '' || $code === '' || strlen($newPassword) < 8) {
        jsonResponse(['ok' => false, 'message' => 'Ma\'lumotlar to\'liq emas yoki parol qisqa'], 422);
    }

    $stmt = $database->prepare('select id, reset_code, reset_code_expires_at from users where email = :login or username = :login limit 1');
    $stmt->execute(['login' => $login]);
    $user = $stmt->fetch();

    if (!$user || $user['reset_code'] !== $code || strtotime($user['reset_code_expires_at']) < time()) {
        jsonResponse(['ok' => false, 'message' => 'Kod xato yoki muddati tugagan'], 403);
    }

    $hash = password_hash($newPassword, PASSWORD_BCRYPT);
    $update = $database->prepare('update users set password = :password, reset_code = null, reset_code_expires_at = null where id = :id');
    $update->execute(['password' => $hash, 'id' => $user['id']]);

    jsonResponse(['ok' => true, 'message' => 'Parol muvaffaqiyatli yangilandi']);
}

jsonResponse(['ok' => false, 'message' => 'Noto\'g\'ri action'], 400);
