-- Module 5: Scheduling & Course Management
-- Run this once in the Supabase Dashboard: Project -> SQL Editor -> New query -> paste -> Run.

create table if not exists public.timetables (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects(id) on delete cascade,
  teacher_id uuid references public.personnel(id) on delete set null,
  day_of_week text not null check (
    day_of_week in ('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday')
  ),
  start_time time not null,
  end_time time not null,
  room_number text not null,
  created_at timestamptz not null default now(),
  check (end_time > start_time)
);

create index if not exists timetables_subject_id_idx on public.timetables (subject_id);
create index if not exists timetables_teacher_id_idx on public.timetables (teacher_id);
create index if not exists timetables_day_of_week_idx on public.timetables (day_of_week);
create index if not exists timetables_room_number_idx on public.timetables (room_number);

-- Row Level Security
-- Prototype phase: same permissive "anon full access" posture as the other
-- internal-tool tables (no public-facing form for this module). Overlap
-- prevention (same teacher/room double-booked) is enforced in the
-- application layer, not here — tighten this policy and consider a
-- database-level exclusion constraint before exposing this app beyond a
-- trusted network.
alter table public.timetables enable row level security;

drop policy if exists "anon full access" on public.timetables;
create policy "anon full access" on public.timetables
  for all
  to anon
  using (true)
  with check (true);
