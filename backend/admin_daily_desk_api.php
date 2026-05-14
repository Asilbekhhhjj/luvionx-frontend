<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
declare(strict_types=1);

require_once __DIR__ . '/db.php';

$pdo = db();
$targetUniName = "Alisher Navoiy nomidagi Toshkent davlat o'zbek tili va adabiyoti universiteti";

$uniStmt = $pdo->prepare('select id from universities where name = :name and status = 1 limit 1');
$uniStmt->execute(['name' => $targetUniName]);
$targetUniversityId = (int)($uniStmt->fetchColumn() ?: ($_GET['university_id'] ?? 0));

if ($targetUniversityId <= 0) {
    json_response(['ok' => false, 'message' => 'Target university not found'], 404);
}

// Every query below is strictly scoped by university_id.
$pendingStmt = $pdo->prepare('select count(*) from users where university_id = :uid and role = "student" and status = "pending"');
$pendingStmt->execute(['uid' => $targetUniversityId]);
$pendingUsers = (int)$pendingStmt->fetchColumn();

$usersStmt = $pdo->prepare('select count(*) from users where university_id = :uid and role in ("student", "teacher")');
$usersStmt->execute(['uid' => $targetUniversityId]);
$usersManaged = (int)$usersStmt->fetchColumn();

$blockedStmt = $pdo->prepare('select count(*) from users where university_id = :uid and status = "blocked"');
$blockedStmt->execute(['uid' => $targetUniversityId]);
$blockedUsers = (int)$blockedStmt->fetchColumn();

$alertsStmt = $pdo->prepare(
    'select id, risk_code, source, risk_level, description, delivery_status, time, ip_address
     from security_alerts
     where university_id = :uid
     order by time desc
     limit 25'
);
$alertsStmt->execute(['uid' => $targetUniversityId]);
$alerts = array_map(static function (array $row): array {
    return [
        'id' => (string)$row['id'],
        'riskCode' => $row['risk_code'],
        'source' => $row['source'],
        'riskLevel' => $row['risk_level'],
        'description' => $row['description'],
        'deliveryStatus' => $row['delivery_status'],
        'time' => date('H:i', strtotime($row['time'])),
        'ip' => $row['ip_address'],
    ];
}, $alertsStmt->fetchAll());

$logsStmt = $pdo->prepare(
    'select id, actor_email, ip_address, action, status, created_at
     from audit_logs
     where university_id = :uid
     order by created_at desc
     limit 30'
);
$logsStmt->execute(['uid' => $targetUniversityId]);
$logs = array_map(static function (array $row): array {
    return [
        'id' => (string)$row['id'],
        'actor' => $row['actor_email'],
        'ip' => $row['ip_address'],
        'action' => $row['action'],
        'status' => $row['status'],
        'createdAt' => $row['created_at'],
    ];
}, $logsStmt->fetchAll());

json_response([
    'ok' => true,
    'data' => [
        'stats' => [
            'pendingUserRequests' => $pendingUsers,
            'failedLoginReview' => count($alerts),
            'teacherApprovals' => 0,
            'usersManaged' => $usersManaged,
            'blockedUsers' => $blockedUsers,
            'auditLogs' => count($logs),
        ],
        'logs' => $logs,
        'alerts' => $alerts,
    ],
]);
