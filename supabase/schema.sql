-- LUVIONX 7+ Supabase schema
-- Run this file in Supabase SQL Editor before connecting the frontend.

create extension if not exists pgcrypto;

create table if not exists public.app_state (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.app_state enable row level security;

drop policy if exists "demo app can read state" on public.app_state;
drop policy if exists "demo app can insert state" on public.app_state;
drop policy if exists "demo app can update state" on public.app_state;

-- Demo policy. For production, replace this with authenticated role-based policies.
create policy "demo app can read state"
on public.app_state for select
using (true);

create policy "demo app can insert state"
on public.app_state for insert
with check (true);

create policy "demo app can update state"
on public.app_state for update
using (true)
with check (true);

-- Professional normalized tables for the next production step.
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  full_name text not null,
  role text not null check (role in ('owner', 'admin', 'teacher', 'student')),
  status text not null default 'active' check (status in ('active', 'blocked')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  teacher_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.student_tests (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references public.profiles(id) on delete cascade,
  subject_id uuid references public.subjects(id) on delete cascade,
  topic text not null,
  question text not null,
  difficulty text not null default 'Medium',
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  score numeric(5,2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.security_alerts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  source text not null,
  severity text not null check (severity in ('KRITIK', 'HIGH', 'MEDIUM', 'LOW')),
  delivered_to_admin boolean not null default false,
  created_at timestamptz not null default now()
);
