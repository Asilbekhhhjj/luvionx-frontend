<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
declare(strict_types=1);

// LUVIONX 7+ PDO connection helper.
// In production, set these values from environment variables.
$DB_HOST = getenv('DB_HOST') ?: '127.0.0.1';
$DB_NAME = getenv('DB_NAME') ?: 'luvionx';
$DB_USER = getenv('DB_USER') ?: 'root';
$DB_PASS = getenv('DB_PASS') ?: '';

function db(): PDO
{
    global $DB_HOST, $DB_NAME, $DB_USER, $DB_PASS;

    return new PDO(
        "mysql:host={$DB_HOST};dbname={$DB_NAME};charset=utf8mb4",
        $DB_USER,
        $DB_PASS,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]
    );
}

function json_response(array $payload, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

function require_owner(): void
{
    session_start();
    if (($_SESSION['role'] ?? null) !== 'owner') {
        json_response(['ok' => false, 'message' => 'Faqat Owner uchun ruxsat berilgan'], 403);
    }
    }

/**
 * Enable CORS for API responses. Set ALLOWED_ORIGINS env var (comma separated) to restrict.
 */
function enable_cors(): void
{
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $allowed = getenv('ALLOWED_ORIGINS') ?: '';
    $allowedOrigins = array_filter(array_map('trim', explode(',', $allowed)));

    if ($origin && (empty($allowedOrigins) || in_array($origin, $allowedOrigins) || preg_match('/vercel\.app$/', parse_url($origin, PHP_URL_HOST ?? '')))) {
        header('Access-Control-Allow-Origin: ' . $origin);
        header('Access-Control-Allow-Credentials: true');
    } else {
        // default - allow all (useful for local/dev). In production, set ALLOWED_ORIGINS.
        header('Access-Control-Allow-Origin: *');
    }

    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');

    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}

/**
 * Send standardized success response
 */
function send_success($data = null, string $message = ''): void
{
    http_response_code(200);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['status' => 'success', 'data' => $data, 'message' => $message], JSON_UNESCAPED_UNICODE);
    exit;
}

/**
 * Send standardized error response
 */
function send_error(string $message, int $code = 400, $details = null): void
{
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    $payload = ['status' => 'error', 'code' => $code, 'error' => $message];
    if ($details !== null) {
        $payload['details'] = $details;
    }
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

/**
 * Require that the current session user has one of the provided roles.
 */
function require_role(array $roles): void
{
    session_start();
    $role = $_SESSION['role'] ?? null;
    if ($role === null || !in_array($role, $roles, true)) {
        send_error('Ruxsat etilmagan. Role kerak: ' . implode(',', $roles), 403);
    }
}

/**
 * Parse JSON body into associative array
 */
function json_input(): array
{
    $raw = file_get_contents('php://input');
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}
}
