-- LUVIONX 7+ Admin Daily Desk scoped module (MySQL)

create table if not exists audit_logs (
  id int auto_increment primary key,
  actor_email varchar(180) not null,
  ip_address varchar(64) not null,
  action varchar(120) not null,
  status varchar(40) not null,
  university_id int not null,
  created_at timestamp not null default current_timestamp,
  index idx_audit_logs_university (university_id),
  index idx_audit_logs_created (created_at)
) engine=InnoDB default charset=utf8mb4;

-- Demo rows for Alisher Navoiy nomidagi Toshkent davlat o'zbek tili va adabiyoti universiteti.
set @target_uni_id = (
  select id from universities
  where name = 'Alisher Navoiy nomidagi Toshkent davlat o''zbek tili va adabiyoti universiteti'
  limit 1
);

insert into audit_logs (actor_email, ip_address, action, status, university_id)
values
('student@luvionx.uz', '192.168.1.20', 'login', 'success', coalesce(@target_uni_id, 1)),
('teacher@luvionx.uz', '192.168.1.21', 'approved test', 'success', coalesce(@target_uni_id, 1)),
('admin@luvionx.uz', '192.168.1.22', 'blocked user', 'success', coalesce(@target_uni_id, 1));
