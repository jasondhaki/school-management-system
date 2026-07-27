-- Module 2: Admissions & Enrollment Workflows
-- Run this once in the Supabase Dashboard: Project -> SQL Editor -> New query -> paste -> Run.

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  student_name text not null,
  grade_applied_for text not null,
  parent_email text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  submission_date timestamptz not null default now()
);

-- Row Level Security
-- /enroll is a public, unauthenticated form, so the anon key may only INSERT
-- (submit an application) — it cannot read, update, or delete any row. The
-- /admissions staff dashboard reads and updates through Next.js Server
-- Actions using the service-role key, which bypasses RLS entirely, so no
-- anon select/update/delete policy is needed or granted.
alter table public.applications enable row level security;

drop policy if exists "anon can submit applications" on public.applications;
create policy "anon can submit applications" on public.applications
  for insert
  to anon
  with check (true);
