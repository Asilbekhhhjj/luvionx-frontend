-- LUVIONX 7+ Multi-Tenant University Core Schema
-- Run this in MySQL for the strict University -> Groups -> Teachers/Students flow.

create table if not exists universities (
  id int auto_increment primary key,
  name varchar(255) not null unique,
  created_at timestamp not null default current_timestamp,
  updated_at timestamp not null default current_timestamp on update current_timestamp
) engine=InnoDB default charset=utf8mb4 collate=utf8mb4_unicode_ci;

create table if not exists users (
  id int auto_increment primary key,
  name varchar(255) not null,
  email varchar(255) not null unique,
  password varchar(255) not null,
  role enum('owner', 'admin', 'teacher', 'student') not null,
  status enum('pending', 'active', 'blocked') not null default 'active',
  university_id int null,
  created_at timestamp not null default current_timestamp,
  updated_at timestamp not null default current_timestamp on update current_timestamp,
  constraint fk_users_university_core foreign key (university_id) references universities(id) on delete set null,
  index idx_users_role (role),
  index idx_users_university (university_id),
  index idx_users_status (status)
) engine=InnoDB default charset=utf8mb4 collate=utf8mb4_unicode_ci;

create table if not exists `groups` (
  id int auto_increment primary key,
  name varchar(80) not null,
  university_id int not null,
  created_at timestamp not null default current_timestamp,
  updated_at timestamp not null default current_timestamp on update current_timestamp,
  constraint fk_groups_university_core foreign key (university_id) references universities(id) on delete cascade,
  unique key uq_groups_name_university (name, university_id),
  index idx_groups_university (university_id)
) engine=InnoDB default charset=utf8mb4 collate=utf8mb4_unicode_ci;

create table if not exists teacher_group (
  id int auto_increment primary key,
  teacher_id int not null,
  group_id int not null,
  created_at timestamp not null default current_timestamp,
  constraint fk_teacher_group_teacher foreign key (teacher_id) references users(id) on delete cascade,
  constraint fk_teacher_group_group foreign key (group_id) references `groups`(id) on delete cascade,
  unique key uq_teacher_group (teacher_id, group_id),
  index idx_teacher_group_teacher (teacher_id),
  index idx_teacher_group_group (group_id)
) engine=InnoDB default charset=utf8mb4 collate=utf8mb4_unicode_ci;

create table if not exists student_group (
  id int auto_increment primary key,
  student_id int not null,
  group_id int not null,
  created_at timestamp not null default current_timestamp,
  constraint fk_student_group_student foreign key (student_id) references users(id) on delete cascade,
  constraint fk_student_group_group foreign key (group_id) references `groups`(id) on delete cascade,
  unique key uq_student_group (student_id, group_id),
  index idx_student_group_student (student_id),
  index idx_student_group_group (group_id)
) engine=InnoDB default charset=utf8mb4 collate=utf8mb4_unicode_ci;

create table if not exists realtime_events (
  id bigint auto_increment primary key,
  channel varchar(120) not null,
  event_type varchar(120) not null,
  payload json not null,
  created_at timestamp not null default current_timestamp,
  index idx_realtime_channel_id (channel, id),
  index idx_realtime_created (created_at)
) engine=InnoDB default charset=utf8mb4 collate=utf8mb4_unicode_ci;

-- Seed sample flow.
insert into universities (id, name) values
  (1, 'TATU'),
  (2, 'Alisher Navoiy nomidagi Toshkent davlat o''zbek tili va adabiyoti universiteti')
on duplicate key update name = values(name);

insert into users (id, name, email, password, role, status, university_id) values
  (1, 'LUVIONX Owner', 'owner@luvionx.uz', '$2y$10$replace_owner_hash', 'owner', 'active', null),
  (2, 'TATU Admin', 'admin@tatu.uz', '$2y$10$replace_admin_hash', 'admin', 'active', 1),
  (3, 'Ali Teacher', 'ali.teacher@tatu.uz', '$2y$10$replace_teacher_hash', 'teacher', 'active', 1),
  (4, 'Vali Student', 'vali.student@tatu.uz', '$2y$10$replace_student_hash', 'student', 'active', 1)
on duplicate key update name = values(name), role = values(role), university_id = values(university_id);

insert into `groups` (id, name, university_id) values
  (10, '472-22', 1)
on duplicate key update name = values(name), university_id = values(university_id);

insert into teacher_group (teacher_id, group_id) values (3, 10)
on duplicate key update group_id = values(group_id);

insert into student_group (student_id, group_id) values (4, 10)
on duplicate key update group_id = values(group_id);
