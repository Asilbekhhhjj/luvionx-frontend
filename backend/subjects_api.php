<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
declare(strict_types=1);

require_once __DIR__ . '/db.php';

$pdo = db();

$sql = <<<SQL
select
  s.id,
  s.name as subject_name,
  t.full_name as teacher_name,
  s.topic_count,
  count(ss.student_id) as student_count
from subjects s
join teachers t on t.id = s.teacher_id
left join student_subjects ss on ss.subject_id = s.id
group by s.id, s.name, t.full_name, s.topic_count
order by s.name asc
SQL;

$stmt = $pdo->prepare($sql);
$stmt->execute();

json_response(['ok' => true, 'data' => $stmt->fetchAll()]);
