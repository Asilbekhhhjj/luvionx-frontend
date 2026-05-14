-- LUVIONX 7+ production patch for fully working API/realtime polling.
-- Run after backend/luvionx_full_schema.sql.

alter table results
  add column attempts int not null default 1,
  add column correct_count int not null default 0,
  add column wrong_count int not null default 0,
  add column total_score decimal(8,2) not null default 0;

create table if not exists realtime_events (
  id bigint auto_increment primary key,
  channel varchar(80) not null,
  event_type varchar(80) not null,
  payload json not null,
  created_at timestamp not null default current_timestamp,
  index idx_realtime_events_channel_id (channel, id),
  index idx_realtime_events_created (created_at)
) engine=InnoDB default charset=utf8mb4 collate=utf8mb4_unicode_ci;

create table if not exists notifications (
  id bigint auto_increment primary key,
  user_id int null,
  title varchar(190) not null,
  message text not null,
  is_read tinyint not null default 0,
  created_at timestamp not null default current_timestamp,
  constraint fk_notifications_user foreign key (user_id) references users(id) on delete cascade,
  index idx_notifications_user (user_id),
  index idx_notifications_created (created_at)
) engine=InnoDB default charset=utf8mb4 collate=utf8mb4_unicode_ci;
