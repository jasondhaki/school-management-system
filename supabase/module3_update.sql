-- Module 3: Academics & Grade Management
-- Run this once in the Supabase Dashboard: Project -> SQL Editor -> New query -> paste -> Run.

create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  teacher_id uuid references public.personnel(id) on delete set null
);

create table if not exists public.grades (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete cascade,
  assessment_name text not null,
  score numeric not null check (score >= 0),
  max_score numeric not null check (max_score > 0),
  date_recorded date not null default current_date,
  check (score <= max_score)
);

create index if not exists grades_student_id_idx on public.grades (student_id);
create index if not exists grades_subject_id_idx on public.grades (subject_id);

-- Row Level Security
-- Prototype phase: same permissive "anon full access" posture as the
-- students/personnel tables (internal-tool only, no public-facing form for
-- this module). Tighten before exposing this app beyond a trusted network.
alter table public.subjects enable row level security;

drop policy if exists "anon full access" on public.subjects;
create policy "anon full access" on public.subjects
  for all
  to anon
  using (true)
  with check (true);

alter table public.grades enable row level security;

drop policy if exists "anon full access" on public.grades;
create policy "anon full access" on public.grades
  for all
  to anon
  using (true)
  with check (true);
