-- Module 4: Attendance & Discipline Tracking
-- Run this once in the Supabase Dashboard: Project -> SQL Editor -> New query -> paste -> Run.

create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  date date not null default current_date,
  status text not null check (status in ('present', 'absent', 'late', 'excused')),
  notes text,
  unique (student_id, date)
);

create table if not exists public.discipline_records (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  incident_date date not null default current_date,
  title text not null,
  description text,
  action_taken text,
  reporter_id uuid references public.personnel(id) on delete set null
);

create index if not exists attendance_student_id_idx on public.attendance (student_id);
create index if not exists attendance_date_idx on public.attendance (date);
create index if not exists discipline_records_student_id_idx on public.discipline_records (student_id);

-- Row Level Security
-- Prototype phase: same permissive "anon full access" posture as the other
-- internal-tool tables (no public-facing form for this module). Tighten
-- before exposing this app beyond a trusted network.
alter table public.attendance enable row level security;

drop policy if exists "anon full access" on public.attendance;
create policy "anon full access" on public.attendance
  for all
  to anon
  using (true)
  with check (true);

alter table public.discipline_records enable row level security;

drop policy if exists "anon full access" on public.discipline_records;
create policy "anon full access" on public.discipline_records
  for all
  to anon
  using (true)
  with check (true);
