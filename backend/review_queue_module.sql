-- LUVIONX 7+ Teacher Review Queue module (MySQL)

create table if not exists test_submissions (
  id int auto_increment primary key,
  student_id int null,
  student_name varchar(180) not null,
  subject_name varchar(180) not null,
  topic varchar(120) not null,
  question_title varchar(255) not null,
  student_answer text null,
  correct_answer text null,
  difficulty enum('Easy', 'Medium', 'Hard') not null default 'Medium',
  status enum('pending', 'checked', 'rejected') not null default 'pending',
  score decimal(4,2) null,
  submitted_at timestamp not null default current_timestamp,
  graded_at timestamp null,
  index idx_submissions_status (status),
  index idx_submissions_student (student_id),
  index idx_submissions_subject (subject_name)
) engine=InnoDB default charset=utf8mb4;

create table if not exists notifications (
  id int auto_increment primary key,
  user_id int null,
  title varchar(190) not null,
  message text not null,
  is_read tinyint not null default 0,
  created_at timestamp not null default current_timestamp,
  index idx_notifications_user (user_id)
) engine=InnoDB default charset=utf8mb4;

create table if not exists system_settings (
  setting_key varchar(80) primary key,
  setting_value text not null
) engine=InnoDB default charset=utf8mb4;

insert into system_settings (setting_key, setting_value)
values ('pending_limit', '3'), ('scoring_value', '0.1')
on duplicate key update setting_value = values(setting_value);

insert into test_submissions (student_name, subject_name, topic, question_title, student_answer, correct_answer, difficulty, status)
values
('Madina Salimova', 'Axborot xavfsizligi', 'Mavzu 1', 'CIA triad nima?', 'Confidentiality, Integrity va Availability', 'CIA triad: Confidentiality, Integrity, Availability', 'Easy', 'pending'),
('Ali Qodiriy', 'Matematika', 'Mavzu 3', 'pendingLimit tushunchasi?', 'Limit oshsa kutish kerak', 'pendingLimit - tekshirilmagan testlar limiti', 'Medium', 'pending');
