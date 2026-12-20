-- FORWARD 2027 — account-scoped snapshots with optimistic concurrency and AI quotas.
-- Run as a trusted database owner, not as an end user. No service-role key in the frontend.
create table if not exists public.user_snapshots (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null,
  revision integer not null default 1 check (revision > 0),
  updated_at timestamptz not null default now(),
  constraint forward_data_is_object check (jsonb_typeof(data) = 'object'),
  constraint forward_data_max_size check (octet_length(data::text) <= 700000)
);

alter table public.user_snapshots enable row level security;
drop policy if exists forward_own_snapshot_read on public.user_snapshots;
create policy forward_own_snapshot_read on public.user_snapshots for select to authenticated
  using (user_id = (select auth.uid()));
-- No direct insert/update/delete privileges: writes are an atomic, identity-checked RPC.
revoke all on public.user_snapshots from anon, authenticated;
grant select on public.user_snapshots to authenticated;

create or replace function public.save_forward_snapshot(p_expected_revision integer, p_payload jsonb)
returns integer
language plpgsql security definer set search_path = ''
as $$
declare
  v_owner uuid := (select auth.uid());
  v_existing integer;
  v_revision integer;
begin
  if v_owner is null then raise exception 'not_authenticated' using errcode='42501'; end if;
  if p_expected_revision is null or p_expected_revision < 0 then raise exception 'invalid_revision'; end if;
  if p_payload is null or jsonb_typeof(p_payload) <> 'object'
     or p_payload->>'version' <> '1'
     or jsonb_typeof(p_payload->'goals') <> 'array'
     or jsonb_typeof(p_payload->'habits') <> 'array'
     or jsonb_typeof(p_payload->'checkins') <> 'object'
     or octet_length(p_payload::text) > 700000 then
    raise exception 'invalid_forward_payload';
  end if;
  -- Single writer per account within this transaction: no lost updates during first insert.
  perform pg_advisory_xact_lock(hashtextextended(v_owner::text, 2027));
  select revision into v_existing from public.user_snapshots where user_id = v_owner for update;
  if not found then
    if p_expected_revision <> 0 then raise exception 'forward_revision_conflict'; end if;
    insert into public.user_snapshots(user_id,data,revision) values(v_owner,p_payload,1);
    return 1;
  end if;
  if v_existing <> p_expected_revision then raise exception 'forward_revision_conflict'; end if;
  v_revision := v_existing + 1;
  update public.user_snapshots set data=p_payload,revision=v_revision,updated_at=now() where user_id=v_owner;
  return v_revision;
end;
$$;
revoke all on function public.save_forward_snapshot(integer,jsonb) from public, anon;
grant execute on function public.save_forward_snapshot(integer,jsonb) to authenticated;

create table if not exists public.forward_agent_daily_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null default (now() at time zone 'utc')::date,
  requests integer not null default 0 check (requests >= 0),
  primary key (user_id, day)
);
alter table public.forward_agent_daily_usage enable row level security;
revoke all on public.forward_agent_daily_usage from anon, authenticated;

create or replace function public.consume_forward_agent_quota()
returns integer
language plpgsql security definer set search_path = ''
as $$
declare v_owner uuid := (select auth.uid());v_used integer;
begin
  if v_owner is null then raise exception 'not_authenticated' using errcode='42501'; end if;
  insert into public.forward_agent_daily_usage(user_id, day, requests)
    values(v_owner,(now() at time zone 'utc')::date,1)
    on conflict(user_id,day) do update set requests=public.forward_agent_daily_usage.requests+1
      where public.forward_agent_daily_usage.requests < 30
    returning requests into v_used;
  if v_used is null then raise exception 'forward_agent_quota_exceeded'; end if;
  return v_used;
end;
$$;
revoke all on function public.consume_forward_agent_quota() from public, anon;
grant execute on function public.consume_forward_agent_quota() to authenticated;

create or replace function public.delete_forward_account_data()
returns void
language plpgsql security definer set search_path = ''
as $$
declare v_owner uuid := (select auth.uid());
begin
  if v_owner is null then raise exception 'not_authenticated' using errcode='42501'; end if;
  delete from public.user_snapshots where user_id=v_owner;
  delete from public.forward_agent_daily_usage where user_id=v_owner;
end;
$$;
revoke all on function public.delete_forward_account_data() from public, anon;
grant execute on function public.delete_forward_account_data() to authenticated;
