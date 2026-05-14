<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
declare(strict_types=1);

require_once __DIR__ . '/db.php';

$pdo = db();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $pdo->prepare(
        'select id, risk_code, source, risk_level, description, delivery_status, time, ip_address
         from security_alerts
         order by time desc
         limit 100'
    );
    $stmt->execute();
    $rows = array_map(static function (array $row): array {
        return [
            'id' => (string) $row['id'],
            'riskCode' => $row['risk_code'],
            'source' => $row['source'],
            'riskLevel' => $row['risk_level'],
            'description' => $row['description'],
            'deliveryStatus' => $row['delivery_status'],
            'time' => date('H:i', strtotime($row['time'])),
            'ip' => $row['ip_address'],
        ];
    }, $stmt->fetchAll());

    json_response(['ok' => true, 'data' => $rows]);
}

if ($method === 'POST') {
    $action = $_POST['action'] ?? 'create_alert';

    if ($action === 'block_ip') {
        $ip = trim($_POST['ip'] ?? '');
        if ($ip === '') json_response(['ok' => false, 'message' => 'IP manzil kerak'], 422);

        $stmt = $pdo->prepare(
            'insert into blocked_ips (ip_address, reason)
             values (:ip, :reason)
             on duplicate key update reason = values(reason)'
        );
        $stmt->execute(['ip' => $ip, 'reason' => 'Owner/Admin security action']);
        json_response(['ok' => true, 'message' => 'IP bloklandi']);
    }

    $riskCode = trim($_POST['risk_code'] ?? ('BR-' . random_int(1000, 9999)));
    $source = trim($_POST['source'] ?? 'unknown');
    $riskLevel = $_POST['risk_level'] ?? 'MEDIUM';
    $description = trim($_POST['description'] ?? 'No description');
    $ip = trim($_POST['ip_address'] ?? ($_SERVER['REMOTE_ADDR'] ?? ''));

    if (!in_array($riskLevel, ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'], true)) {
        $riskLevel = 'MEDIUM';
    }

    $stmt = $pdo->prepare(
        'insert into security_alerts (risk_code, source, risk_level, description, delivery_status, ip_address)
         values (:risk_code, :source, :risk_level, :description, :delivery_status, :ip_address)'
    );
    $stmt->execute([
        'risk_code' => $riskCode,
        'source' => $source,
        'risk_level' => $riskLevel,
        'description' => $description,
        'delivery_status' => 'SENT',
        'ip_address' => $ip ?: null,
    ]);

    json_response(['ok' => true, 'message' => 'Alert saqlandi', 'riskCode' => $riskCode]);
}

json_response(['ok' => false, 'message' => 'Method not allowed'], 405);
