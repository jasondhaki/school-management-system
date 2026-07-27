-- Module 7: Communication Hub & Role-Based Portals
-- Run this once in the Supabase Dashboard: Project -> SQL Editor -> New query -> paste -> Run.

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null,
  target_audience text not null default 'all',
  posted_by uuid references public.personnel(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.personnel(id) on delete cascade,
  receiver_id uuid not null references public.personnel(id) on delete cascade,
  message_body text not null,
  is_read boolean not null default false,
  sent_at timestamptz not null default now()
);

create index if not exists announcements_created_at_idx on public.announcements (created_at desc);
create index if not exists announcements_target_audience_idx on public.announcements (target_audience);
create index if not exists announcements_posted_by_idx on public.announcements (posted_by);

create index if not exists messages_sender_id_idx on public.messages (sender_id);
create index if not exists messages_receiver_id_idx on public.messages (receiver_id);
create index if not exists messages_sent_at_idx on public.messages (sent_at);

-- Row Level Security
-- Prototype phase: same permissive "anon full access" posture as the other
-- internal-tool tables (no public-facing form for this module, no auth
-- layer yet to scope a mailbox to its owner). Tighten before exposing this
-- app beyond a trusted network.
alter table public.announcements enable row level security;

drop policy if exists "anon full access" on public.announcements;
create policy "anon full access" on public.announcements
  for all
  to anon
  using (true)
  with check (true);

alter table public.messages enable row level security;

drop policy if exists "anon full access" on public.messages;
create policy "anon full access" on public.messages
  for all
  to anon
  using (true)
  with check (true);
