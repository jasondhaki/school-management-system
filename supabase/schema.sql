-- School Management System — initial schema
-- Run this once in the Supabase Dashboard: Project -> SQL Editor -> New query -> paste -> Run.

create extension if not exists "pgcrypto";

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  grade text not null,
  parent_contact text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.personnel (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null,
  department text not null,
  created_at timestamptz not null default now()
);

-- Row Level Security
-- This app has no auth layer (internal tool), so we enable RLS and add a
-- permissive policy for the anon key. Anyone holding the anon key can
-- read/write these tables. Add real auth + scoped policies before
-- exposing this beyond a trusted internal network.
alter table public.students enable row level security;
alter table public.personnel enable row level security;

drop policy if exists "anon full access" on public.students;
create policy "anon full access" on public.students
  for all
  to anon
  using (true)
  with check (true);

drop policy if exists "anon full access" on public.personnel;
create policy "anon full access" on public.personnel
  for all
  to anon
  using (true)
  with check (true);
