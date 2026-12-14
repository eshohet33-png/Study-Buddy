-- Study Buddy: persistent 1,000-coin reward for the approved game account.
-- Run this complete script in Supabase SQL Editor after the base Study Buddy schema.
-- It adds a coin balance to profiles and safely credits it once per completed game session.

alter table public.profiles
  add column if not exists coins integer not null default 100
  check (coins >= 0);

create table if not exists public.study_game_reward_allowlist (
  email text primary key,
  reward_amount integer not null check (reward_amount > 0)
);

insert into public.study_game_reward_allowlist(email, reward_amount)
values ('eshohet33@gcds.net', 1000)
on conflict (email) do update set reward_amount = excluded.reward_amount;

create table if not exists public.study_game_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  reward_amount integer not null default 0 check (reward_amount >= 0)
);

create index if not exists study_game_sessions_user_started_idx
  on public.study_game_sessions(user_id, started_at desc);

alter table public.study_game_reward_allowlist enable row level security;
alter table public.study_game_sessions enable row level security;

create or replace function public.start_study_game_session()
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Please sign in first.';
  end if;
  insert into public.study_game_sessions(user_id)
  values (auth.uid())
  returning id into v_id;
  return v_id;
end;
$$;

create or replace function public.finish_study_game_session(p_session_id uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text;
  v_reward integer := 0;
  v_session public.study_game_sessions%rowtype;
begin
  if auth.uid() is null then
    raise exception 'Please sign in first.';
  end if;

  select lower(email) into v_email
  from auth.users
  where id = auth.uid();

  select * into v_session
  from public.study_game_sessions
  where id = p_session_id
    and user_id = auth.uid()
    and completed_at is null
  for update;

  if not found then
    raise exception 'This game session is invalid or has already been rewarded. Start a new game.';
  end if;

  select a.reward_amount into v_reward
  from public.study_game_reward_allowlist a
  where lower(a.email) = v_email;
  v_reward := coalesce(v_reward, 0);

  if v_reward > 0 then
    update public.profiles
    set coins = coalesce(coins, 0) + v_reward
    where id = auth.uid();
    if not found then
      raise exception 'Your Study Buddy profile was not found. Please sign out and sign in again.';
    end if;
  end if;

  update public.study_game_sessions
  set completed_at = now(), reward_amount = v_reward
  where id = p_session_id and user_id = auth.uid();

  return v_reward;
end;
$$;

revoke all on function public.start_study_game_session() from public;
revoke all on function public.finish_study_game_session(uuid) from public;
grant execute on function public.start_study_game_session() to authenticated;
grant execute on function public.finish_study_game_session(uuid) to authenticated;
