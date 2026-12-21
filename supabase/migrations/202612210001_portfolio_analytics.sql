create extension if not exists pgcrypto;

create table if not exists public.portfolio_sessions (
  id uuid primary key default gen_random_uuid(),
  session_key uuid not null unique,
  started_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  duration_seconds integer not null default 0 check (duration_seconds between 0 and 86400),
  click_count integer not null default 0 check (click_count between 0 and 10000),
  country text,
  region text,
  city text,
  page_path text not null default '/',
  report_sent boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.portfolio_events (
  id bigint generated always as identity primary key,
  session_key uuid not null references public.portfolio_sessions(session_key) on delete cascade,
  event_type text not null check (event_type in ('page_view', 'click', 'heartbeat', 'session_end')),
  target_label text,
  page_path text not null default '/',
  occurred_at timestamptz not null default now()
);

create index if not exists portfolio_sessions_started_at_idx on public.portfolio_sessions (started_at desc);
create index if not exists portfolio_events_session_key_idx on public.portfolio_events (session_key);
create index if not exists portfolio_events_occurred_at_idx on public.portfolio_events (occurred_at desc);

alter table public.portfolio_sessions enable row level security;
alter table public.portfolio_events enable row level security;

-- Leitura apenas para a conta admin; escritas públicas passam pela Edge Function.
drop policy if exists "portfolio admin reads sessions" on public.portfolio_sessions;
create policy "portfolio admin reads sessions"
  on public.portfolio_sessions for select to authenticated
  using ((auth.jwt() ->> 'email') = 'jof_frota@hotmail.com');

drop policy if exists "portfolio admin reads events" on public.portfolio_events;
create policy "portfolio admin reads events"
  on public.portfolio_events for select to authenticated
  using ((auth.jwt() ->> 'email') = 'jof_frota@hotmail.com');

revoke all on public.portfolio_sessions from anon, authenticated;
revoke all on public.portfolio_events from anon, authenticated;
grant select on public.portfolio_sessions, public.portfolio_events to authenticated;

-- Evita que a função publique dados que não tenham sido validados no servidor.
grant usage, select on sequence public.portfolio_events_id_seq to service_role;
grant select, insert, update, delete on public.portfolio_sessions, public.portfolio_events to service_role;
