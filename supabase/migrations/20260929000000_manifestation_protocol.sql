-- Manifestation Protocol practice tool: real account-backed persistence
-- (replaces the browser-localStorage-only pattern used elsewhere in this
-- prototype, on purpose — see project memory on why local-first was
-- rejected for this feature) — one profile row per user (blueprint +
-- journey start date) and one row per practice session, for real stats
-- and a real recent-entries list.

create table if not exists manifestation_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  start_date date not null default current_date,
  blueprint jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists manifestation_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null default current_date,
  focus text,
  emotion text,
  intensity smallint,
  action text,
  action_done boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists manifestation_sessions_user_day_idx
  on manifestation_sessions(user_id, day desc, created_at desc);

alter table manifestation_profiles enable row level security;
alter table manifestation_sessions enable row level security;

create policy "own profile" on manifestation_profiles
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "own sessions" on manifestation_sessions
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
