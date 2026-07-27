-- Module 6: Finance & Fee Tracking
-- Run this once in the Supabase Dashboard: Project -> SQL Editor -> New query -> paste -> Run.

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  description text not null,
  amount_due numeric not null check (amount_due > 0),
  due_date date not null,
  status text not null default 'pending' check (status in ('pending', 'partial', 'paid')),
  created_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  amount_paid numeric not null check (amount_paid > 0),
  payment_date date not null default current_date,
  payment_method text not null,
  recorded_by uuid references public.personnel(id) on delete set null
);

create index if not exists invoices_student_id_idx on public.invoices (student_id);
create index if not exists payments_invoice_id_idx on public.payments (invoice_id);

-- Row Level Security
-- Prototype phase: same permissive "anon full access" posture as the other
-- internal-tool tables (no public-facing form for this module). Tighten
-- before exposing this app beyond a trusted network.
alter table public.invoices enable row level security;

drop policy if exists "anon full access" on public.invoices;
create policy "anon full access" on public.invoices
  for all
  to anon
  using (true)
  with check (true);

alter table public.payments enable row level security;

drop policy if exists "anon full access" on public.payments;
create policy "anon full access" on public.payments
  for all
  to anon
  using (true)
  with check (true);
