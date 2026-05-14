-- LUVIONX 7+ Academic records and teacher-subject relations (MySQL)

create table if not exists student_academic_records (
  id int auto_increment primary key,
  student_id int not null,
  subject_id int not null,
  grade decimal(5,2) not null default 0,
  progress tinyint not null default 0,
  updated_at timestamp not null default current_timestamp on update current_timestamp,
  unique key uniq_student_subject_record (student_id, subject_id),
  index idx_student_records_student (student_id),
  index idx_student_records_subject (subject_id),
  constraint fk_student_records_student foreign key (student_id) references users(id) on delete cascade,
  constraint fk_student_records_subject foreign key (subject_id) references subjects(id) on delete cascade
) engine=InnoDB default charset=utf8mb4;

create table if not exists teacher_subjects (
  teacher_id int not null,
  subject_id int not null,
  target_group varchar(40) null,
  department varchar(180) null,
  primary key (teacher_id, subject_id),
  index idx_teacher_subjects_department (department),
  constraint fk_teacher_subjects_teacher foreign key (teacher_id) references teachers(id) on delete cascade,
  constraint fk_teacher_subjects_subject foreign key (subject_id) references subjects(id) on delete cascade
) engine=InnoDB default charset=utf8mb4;
