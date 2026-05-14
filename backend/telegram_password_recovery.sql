-- LUVIONX 7+ Telegram password recovery migration (MySQL)

alter table users
  add column telegram_id varchar(64) null,
  add column reset_code varchar(12) null,
  add column reset_code_expires_at datetime null;

create index idx_users_telegram_id on users (telegram_id);
create index idx_users_reset_code on users (reset_code);
