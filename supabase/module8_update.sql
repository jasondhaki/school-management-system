-- Module 8: Analytics & Enterprise Security
-- Run this once in the Supabase Dashboard: Project -> SQL Editor -> New query -> paste -> Run.

-- ── Row Level Security lockdown ────────────────────────────────────────────
-- Modules 1-7 enabled RLS with a permissive "anon full access" policy per
-- table (prototype posture: anyone holding the anon key could read/write
-- everything). This module replaces that with a standard two-tier posture
-- across every table in the public schema:
--   - anon:          read-only (SELECT)
--   - authenticated: full CRUD (SELECT / INSERT / UPDATE / DELETE)
--
-- Note: this app's Server Actions (src/lib/actions/**) all read/write through
-- src/lib/supabase/server.ts, which uses the service-role key and bypasses
-- RLS entirely — so this lockdown does not change any existing app
-- behavior. It only takes effect the moment a client connects with the
-- anon or authenticated key directly (client-side Supabase calls, direct
-- PostgREST access). There is no Supabase Auth login flow in this app yet,
-- so no session can actually satisfy `to authenticated` today — wire up
-- Supabase Auth before relying on these policies to gate real writes.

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
create policy "anon read access" on public.students
  for select
  to anon
  using (true);

drop policy if exists "authenticated full access" on public.students;
create policy "authenticated full access" on public.students
  for all
  to authenticated
  using (true)
  with check (true);

-- personnel
drop policy if exists "anon full access" on public.personnel;
drop policy if exists "anon read access" on public.personnel;
create policy "anon read access" on public.personnel
  for select
  to anon
  using (true);

drop policy if exists "authenticated full access" on public.personnel;
create policy "authenticated full access" on public.personnel
  for all
  to authenticated
  using (true)
  with check (true);

-- applications
drop policy if exists "anon can submit applications" on public.applications;
drop policy if exists "anon read access" on public.applications;
create policy "anon read access" on public.applications
  for select
  to anon
  using (true);

drop policy if exists "authenticated full access" on public.applications;
create policy "authenticated full access" on public.applications
  for all
  to authenticated
  using (true)
  with check (true);

-- subjects
drop policy if exists "anon full access" on public.subjects;
drop policy if exists "anon read access" on public.subjects;
create policy "anon read access" on public.subjects
  for select
  to anon
  using (true);

drop policy if exists "authenticated full access" on public.subjects;
create policy "authenticated full access" on public.subjects
  for all
  to authenticated
  using (true)
  with check (true);

-- grades
drop policy if exists "anon full access" on public.grades;
drop policy if exists "anon read access" on public.grades;
create policy "anon read access" on public.grades
  for select
  to anon
  using (true);

drop policy if exists "authenticated full access" on public.grades;
create policy "authenticated full access" on public.grades
  for all
  to authenticated
  using (true)
  with check (true);

-- attendance
drop policy if exists "anon full access" on public.attendance;
drop policy if exists "anon read access" on public.attendance;
create policy "anon read access" on public.attendance
  for select
  to anon
  using (true);

drop policy if exists "authenticated full access" on public.attendance;
create policy "authenticated full access" on public.attendance
  for all
  to authenticated
  using (true)
  with check (true);

-- discipline_records
drop policy if exists "anon full access" on public.discipline_records;
drop policy if exists "anon read access" on public.discipline_records;
create policy "anon read access" on public.discipline_records
  for select
  to anon
  using (true);

drop policy if exists "authenticated full access" on public.discipline_records;
create policy "authenticated full access" on public.discipline_records
  for all
  to authenticated
  using (true)
  with check (true);

-- timetables
drop policy if exists "anon full access" on public.timetables;
drop policy if exists "anon read access" on public.timetables;
create policy "anon read access" on public.timetables
  for select
  to anon
  using (true);

drop policy if exists "authenticated full access" on public.timetables;
create policy "authenticated full access" on public.timetables
  for all
  to authenticated
  using (true)
  with check (true);

-- invoices
drop policy if exists "anon full access" on public.invoices;
drop policy if exists "anon read access" on public.invoices;
create policy "anon read access" on public.invoices
  for select
  to anon
  using (true);

drop policy if exists "authenticated full access" on public.invoices;
create policy "authenticated full access" on public.invoices
  for all
  to authenticated
  using (true)
  with check (true);

-- payments
drop policy if exists "anon full access" on public.payments;
drop policy if exists "anon read access" on public.payments;
create policy "anon read access" on public.payments
  for select
  to anon
  using (true);

drop policy if exists "authenticated full access" on public.payments;
create policy "authenticated full access" on public.payments
  for all
  to authenticated
  using (true)
  with check (true);

-- announcements
drop policy if exists "anon full access" on public.announcements;
drop policy if exists "anon read access" on public.announcements;
create policy "anon read access" on public.announcements
  for select
  to anon
  using (true);

drop policy if exists "authenticated full access" on public.announcements;
create policy "authenticated full access" on public.announcements
  for all
  to authenticated
  using (true)
  with check (true);

-- messages
drop policy if exists "anon full access" on public.messages;
drop policy if exists "anon read access" on public.messages;
create policy "anon read access" on public.messages
  for select
  to anon
  using (true);

drop policy if exists "authenticated full access" on public.messages;
create policy "authenticated full access" on public.messages
  for all
  to authenticated
  using (true)
  with check (true);
