-- Auth Update: strict admin-only authorization
-- Run this once in the Supabase Dashboard: Project -> SQL Editor -> New query -> paste -> Run.
--
-- Modules 1-8 locked RLS to a two-tier "anon: read, authenticated: full CRUD"
-- posture. That still let anyone who created any Supabase Auth account
-- (there was no admin concept) read/write everything. This migration adds a
-- real admin allowlist and makes every policy check membership in it.
--
-- Note: this app's Server Actions (src/lib/actions/**) go through
-- src/lib/supabase/server.ts's service-role client, which bypasses RLS
-- entirely. Authorization for those code paths is enforced by the
-- admin-only gate in proxy.ts, not by these policies. These policies are
-- what protect the tables the moment anything connects with the anon or
-- authenticated key directly (client-side Supabase calls, direct PostgREST
-- access) instead of going through the app's Server Actions.

-- ── Admin allowlist ─────────────────────────────────────────────────────────

create table if not exists public.admin_users (
  id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

-- `security definer` so this can read admin_users without going through
-- admin_users' own RLS policy (a policy on admin_users that subqueries
-- admin_users directly would recurse into itself). Every policy in this
-- file, including admin_users' own, calls this instead of subquerying
-- the table directly.
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (select 1 from public.admin_users where id = auth.uid());
$$;

-- Admins may see the allowlist (to confirm their own membership); nothing
-- may insert/update/delete through the API — manage membership from the
-- Supabase Dashboard (or service-role scripts) only.
drop policy if exists "admins can read admin_users" on public.admin_users;
create policy "admins can read admin_users" on public.admin_users
  for select
  to authenticated
  using (public.is_admin());

-- ── Per-table lockdown ──────────────────────────────────────────────────────
-- Replace the "anon read / authenticated full" policies from module8 with a
-- single admin-only policy per table. No anon or plain-authenticated access
-- remains anywhere.

alter table public.students enable row level security;
alter table public.personnel enable row level security;
alter table public.applications enable row level security;
alter table public.subjects enable row level security;
alter table public.grades enable row level security;
alter table public.attendance enable row level security;
alter table public.discipline_records enable row level security;
alter table public.timetables enable row level security;
alter table public.invoices enable row level security;
alter table public.payments enable row level security;
alter table public.announcements enable row level security;
alter table public.messages enable row level security;

-- students
drop policy if exists "anon full access" on public.students;
drop policy if exists "anon read access" on public.students;
drop policy if exists "authenticated full access" on public.students;
create policy "admins full access" on public.students
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- personnel
drop policy if exists "anon full access" on public.personnel;
drop policy if exists "anon read access" on public.personnel;
drop policy if exists "authenticated full access" on public.personnel;
create policy "admins full access" on public.personnel
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- applications
drop policy if exists "anon can submit applications" on public.applications;
drop policy if exists "anon read access" on public.applications;
drop policy if exists "authenticated full access" on public.applications;
create policy "admins full access" on public.applications
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- subjects
drop policy if exists "anon full access" on public.subjects;
drop policy if exists "anon read access" on public.subjects;
drop policy if exists "authenticated full access" on public.subjects;
create policy "admins full access" on public.subjects
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- grades
drop policy if exists "anon full access" on public.grades;
drop policy if exists "anon read access" on public.grades;
drop policy if exists "authenticated full access" on public.grades;
create policy "admins full access" on public.grades
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- attendance
drop policy if exists "anon full access" on public.attendance;
drop policy if exists "anon read access" on public.attendance;
drop policy if exists "authenticated full access" on public.attendance;
create policy "admins full access" on public.attendance
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- discipline_records
drop policy if exists "anon full access" on public.discipline_records;
drop policy if exists "anon read access" on public.discipline_records;
drop policy if exists "authenticated full access" on public.discipline_records;
create policy "admins full access" on public.discipline_records
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- timetables
drop policy if exists "anon full access" on public.timetables;
drop policy if exists "anon read access" on public.timetables;
drop policy if exists "authenticated full access" on public.timetables;
create policy "admins full access" on public.timetables
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- invoices
drop policy if exists "anon full access" on public.invoices;
drop policy if exists "anon read access" on public.invoices;
drop policy if exists "authenticated full access" on public.invoices;
create policy "admins full access" on public.invoices
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- payments
drop policy if exists "anon full access" on public.payments;
drop policy if exists "anon read access" on public.payments;
drop policy if exists "authenticated full access" on public.payments;
create policy "admins full access" on public.payments
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- announcements
drop policy if exists "anon full access" on public.announcements;
drop policy if exists "anon read access" on public.announcements;
drop policy if exists "authenticated full access" on public.announcements;
create policy "admins full access" on public.announcements
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- messages
drop policy if exists "anon full access" on public.messages;
drop policy if exists "anon read access" on public.messages;
drop policy if exists "authenticated full access" on public.messages;
create policy "admins full access" on public.messages
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ── Provisioning the first admin ────────────────────────────────────────────
-- 1. Create the admin's user in Supabase Dashboard -> Authentication -> Add user
--    (or supabase.auth.admin.createUser via a trusted script).
-- 2. Grant access:
--    insert into public.admin_users (id) values ('<the new user''s auth.users.id>');
