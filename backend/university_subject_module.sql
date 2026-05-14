-- LUVIONX 7+ University and Subject Management module (MySQL)
-- Run this in MySQL before using the PHP endpoints.

create table if not exists universities (
  id int auto_increment primary key,
  name varchar(180) not null unique,
  location varchar(120) not null,
  status tinyint not null default 1,
  created_at timestamp default current_timestamp
) engine=InnoDB default charset=utf8mb4;

alter table users
  add column university_id int null,
  add constraint fk_users_university
    foreign key (university_id) references universities(id)
    on delete set null;

create table if not exists teachers (
  id int auto_increment primary key,
  full_name varchar(180) not null,
  email varchar(180) not null unique,
  phone varchar(40) null,
  password varchar(255) not null,
  university_id int not null,
  created_at timestamp default current_timestamp,
  constraint fk_teachers_university foreign key (university_id) references universities(id)
    on delete cascade
) engine=InnoDB default charset=utf8mb4;

create table if not exists subjects (
  id int auto_increment primary key,
  name varchar(180) not null,
  teacher_id int not null,
  topic_count int not null default 0,
  created_at timestamp default current_timestamp,
  constraint fk_subjects_teacher foreign key (teacher_id) references teachers(id)
    on delete cascade
) engine=InnoDB default charset=utf8mb4;

create table if not exists student_subjects (
  student_id int not null,
  subject_id int not null,
  primary key (student_id, subject_id),
  constraint fk_student_subjects_user foreign key (student_id) references users(id)
    on delete cascade,
  constraint fk_student_subjects_subject foreign key (subject_id) references subjects(id)
    on delete cascade
) engine=InnoDB default charset=utf8mb4;

insert into universities (name, location) values
  ('TATU', 'Toshkent'),
  ('Samarqand Davlat Universiteti', 'Samarqand')
on duplicate key update location = values(location), status = 1;

-- Demo teacher and subject. Replace password hash in production.
insert into teachers (full_name, email, phone, password, university_id)
select 'Azizbek Karimov', 'azizbek@tatu.uz', '+998901112233', '$2y$10$demo.hash.replace.me', u.id
from universities u
where u.name = 'TATU'
on duplicate key update full_name = values(full_name), university_id = values(university_id);

insert into subjects (name, teacher_id, topic_count)
select 'Axborot xavfsizligi', t.id, 20
from teachers t
where t.email = 'azizbek@tatu.uz'
on duplicate key update topic_count = values(topic_count);
