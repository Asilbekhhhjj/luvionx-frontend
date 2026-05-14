-- LUVIONX 7+ full relational MySQL schema
-- This schema follows the core flow:
-- Universities -> Users -> Groups -> Subjects -> Lessons -> Tests -> Results

set foreign_key_checks = 0;

drop table if exists results;
drop table if exists test_options;
drop table if exists tests;
drop table if exists lessons;
drop table if exists subject_groups;
drop table if exists student_groups;
drop table if exists subjects;
drop table if exists `groups`;
drop table if exists users;
drop table if exists universities;

set foreign_key_checks = 1;

create table universities (
  id int auto_increment primary key,
  name varchar(255) not null unique,
  created_at timestamp not null default current_timestamp,
  updated_at timestamp not null default current_timestamp on update current_timestamp
) engine=InnoDB default charset=utf8mb4 collate=utf8mb4_unicode_ci;

create table users (
  id int auto_increment primary key,
  name varchar(255) not null,
  email varchar(255) not null unique,
  password varchar(255) not null,
  role enum('owner', 'admin', 'teacher', 'student') not null,
  status enum('pending', 'active', 'blocked') not null default 'active',
  university_id int null,
  telegram_id varchar(64) null,
  reset_code varchar(12) null,
  reset_code_expires_at datetime null,
  created_at timestamp not null default current_timestamp,
  updated_at timestamp not null default current_timestamp on update current_timestamp,
  constraint fk_users_university
    foreign key (university_id) references universities(id)
    on delete set null,
  index idx_users_role (role),
  index idx_users_status (status),
  index idx_users_university (university_id)
) engine=InnoDB default charset=utf8mb4 collate=utf8mb4_unicode_ci;

create table `groups` (
  id int auto_increment primary key,
  name varchar(50) not null,
  university_id int not null,
  created_at timestamp not null default current_timestamp,
  updated_at timestamp not null default current_timestamp on update current_timestamp,
  constraint fk_groups_university
    foreign key (university_id) references universities(id)
    on delete cascade,
  unique key uq_group_university (name, university_id),
  index idx_groups_university (university_id)
) engine=InnoDB default charset=utf8mb4 collate=utf8mb4_unicode_ci;

create table subjects (
  id int auto_increment primary key,
  name varchar(255) not null,
  teacher_id int not null,
  start_time datetime null,
  end_time datetime null,
  status enum('active', 'locked', 'finished') not null default 'active',
  created_at timestamp not null default current_timestamp,
  updated_at timestamp not null default current_timestamp on update current_timestamp,
  constraint fk_subjects_teacher
    foreign key (teacher_id) references users(id)
    on delete cascade,
  index idx_subjects_teacher (teacher_id),
  index idx_subjects_status (status)
) engine=InnoDB default charset=utf8mb4 collate=utf8mb4_unicode_ci;

create table student_groups (
  id int auto_increment primary key,
  student_id int not null,
  group_id int not null,
  created_at timestamp not null default current_timestamp,
  constraint fk_student_groups_student
    foreign key (student_id) references users(id)
    on delete cascade,
  constraint fk_student_groups_group
    foreign key (group_id) references `groups`(id)
    on delete cascade,
  unique key uq_student_group (student_id, group_id),
  index idx_student_groups_student (student_id),
  index idx_student_groups_group (group_id)
) engine=InnoDB default charset=utf8mb4 collate=utf8mb4_unicode_ci;

create table subject_groups (
  id int auto_increment primary key,
  subject_id int not null,
  group_id int not null,
  created_at timestamp not null default current_timestamp,
  constraint fk_subject_groups_subject
    foreign key (subject_id) references subjects(id)
    on delete cascade,
  constraint fk_subject_groups_group
    foreign key (group_id) references `groups`(id)
    on delete cascade,
  unique key uq_subject_group (subject_id, group_id),
  index idx_subject_groups_subject (subject_id),
  index idx_subject_groups_group (group_id)
) engine=InnoDB default charset=utf8mb4 collate=utf8mb4_unicode_ci;

create table lessons (
  id int auto_increment primary key,
  subject_id int not null,
  title varchar(255) not null,
  file_url varchar(500) null,
  created_at timestamp not null default current_timestamp,
  updated_at timestamp not null default current_timestamp on update current_timestamp,
  constraint fk_lessons_subject
    foreign key (subject_id) references subjects(id)
    on delete cascade,
  index idx_lessons_subject (subject_id)
) engine=InnoDB default charset=utf8mb4 collate=utf8mb4_unicode_ci;

create table tests (
  id int auto_increment primary key,
  subject_id int not null,
  question text not null,
  correct_answer text null,
  created_by int null,
  status enum('draft', 'pending', 'approved', 'rejected') not null default 'pending',
  created_at timestamp not null default current_timestamp,
  updated_at timestamp not null default current_timestamp on update current_timestamp,
  constraint fk_tests_subject
    foreign key (subject_id) references subjects(id)
    on delete cascade,
  constraint fk_tests_creator
    foreign key (created_by) references users(id)
    on delete set null,
  index idx_tests_subject (subject_id),
  index idx_tests_created_by (created_by),
  index idx_tests_status (status)
) engine=InnoDB default charset=utf8mb4 collate=utf8mb4_unicode_ci;

create table test_options (
  id int auto_increment primary key,
  test_id int not null,
  option_text text not null,
  is_correct tinyint(1) not null default 0,
  created_at timestamp not null default current_timestamp,
  constraint fk_test_options_test
    foreign key (test_id) references tests(id)
    on delete cascade,
  index idx_test_options_test (test_id)
) engine=InnoDB default charset=utf8mb4 collate=utf8mb4_unicode_ci;

create table results (
  id int auto_increment primary key,
  student_id int not null,
  test_id int not null,
  score decimal(6,2) not null default 0,
  created_at timestamp not null default current_timestamp,
  constraint fk_results_student
    foreign key (student_id) references users(id)
    on delete cascade,
  constraint fk_results_test
    foreign key (test_id) references tests(id)
    on delete cascade,
  unique key uq_student_test_result (student_id, test_id),
  index idx_results_student (student_id),
  index idx_results_test (test_id)
) engine=InnoDB default charset=utf8mb4 collate=utf8mb4_unicode_ci;

-- Useful views for dashboards and ranking.
create or replace view v_student_subjects as
select
  u.id as student_id,
  u.name as student_name,
  u.university_id,
  g.id as group_id,
  g.name as group_name,
  s.id as subject_id,
  s.name as subject_name,
  s.status as subject_status
from users u
join student_groups sg on sg.student_id = u.id
join `groups` g on g.id = sg.group_id
join subject_groups subg on subg.group_id = g.id
join subjects s on s.id = subg.subject_id
where u.role = 'student';

create or replace view v_student_ranking as
select
  u.id as student_id,
  u.name as student_name,
  u.university_id,
  g.id as group_id,
  g.name as group_name,
  coalesce(sum(r.score), 0) as total_score
from users u
join student_groups sg on sg.student_id = u.id
join `groups` g on g.id = sg.group_id
left join results r on r.student_id = u.id
where u.role = 'student'
group by u.id, u.name, u.university_id, g.id, g.name;

-- Minimal seed data.
insert into universities (id, name) values
  (1, 'TATU'),
  (2, 'Jizzax Milliy Universiteti')
on duplicate key update name = values(name);

insert into users (id, name, email, password, role, status, university_id) values
  (1, 'LUVIONX Owner', 'owner@luvionx.uz', '$2y$10$replace_owner_hash', 'owner', 'active', null),
  (2, 'TATU Admin', 'admin@tatu.uz', '$2y$10$replace_admin_hash', 'admin', 'active', 1),
  (3, 'Azizbek Karimov', 'teacher@tatu.uz', '$2y$10$replace_teacher_hash', 'teacher', 'active', 1),
  (4, 'Madina Salimova', 'student@tatu.uz', '$2y$10$replace_student_hash', 'student', 'active', 1)
on duplicate key update email = values(email), role = values(role), university_id = values(university_id);

insert into `groups` (id, name, university_id) values
  (1, '472-22', 1)
on duplicate key update name = values(name), university_id = values(university_id);

insert into student_groups (student_id, group_id) values
  (4, 1)
on duplicate key update group_id = values(group_id);

insert into subjects (id, name, teacher_id, start_time, end_time, status) values
  (1, 'Axborot xavfsizligi', 3, now(), date_add(now(), interval 4 month), 'active')
on duplicate key update name = values(name), teacher_id = values(teacher_id), status = values(status);

insert into subject_groups (subject_id, group_id) values
  (1, 1)
on duplicate key update group_id = values(group_id);
