-- LUVIONX 7+ Security Alerts and IP blocking module (MySQL)

create table if not exists security_alerts (
  id int auto_increment primary key,
  risk_code varchar(32) not null unique,
  source varchar(190) not null,
  risk_level enum('CRITICAL', 'HIGH', 'MEDIUM', 'LOW') not null default 'MEDIUM',
  description text not null,
  delivery_status enum('SENT', 'DELIVERED') not null default 'SENT',
  time timestamp not null default current_timestamp,
  ip_address varchar(64) null,
  university_id int null,
  index idx_security_alerts_level (risk_level),
  index idx_security_alerts_time (time),
  index idx_security_alerts_university (university_id)
) engine=InnoDB default charset=utf8mb4;

create table if not exists blocked_ips (
  id int auto_increment primary key,
  ip_address varchar(64) not null unique,
  reason varchar(255) null,
  blocked_by int null,
  created_at timestamp not null default current_timestamp,
  index idx_blocked_ips_ip (ip_address)
) engine=InnoDB default charset=utf8mb4;

insert into security_alerts (risk_code, source, risk_level, description, delivery_status, time, ip_address)
values
('BR-4721', 'IP 185.220.101.42', 'CRITICAL', 'Shubhali login urinishlari', 'SENT', '2026-04-27 14:08:00', '185.220.101.42'),
('BR-4722', 'teacher@luvionx.uz', 'HIGH', '5 daqiqada 18 ta noto''g''ri parol', 'SENT', '2026-04-27 14:12:00', null),
('BR-4723', '/api/student-tests', 'MEDIUM', 'Noaniq user-agent orqali API so''rovi', 'SENT', '2026-04-27 14:19:00', null)
on duplicate key update description = values(description), risk_level = values(risk_level);
