-- Opt-in Android Chrome device subscriptions; existing snapshots are untouched.
create extension if not exists pg_cron;
create extension if not exists pg_net;
create table public.forward_daily_push(
 endpoint text primary key check(length(endpoint)<=2048 and endpoint ~ '^https://fcm\.googleapis\.com/fcm/send/[A-Za-z0-9_:%.-]+$'),
 user_id uuid not null references auth.users(id) on delete cascade,
 p256dh text not null check(p256dh ~ '^[A-Za-z0-9_-]{87}$'),
 auth text not null check(auth ~ '^[A-Za-z0-9_-]{22}$'),
 created_at timestamptz not null default now(),
 last_attempt_date date,
 last_sent_date date
);
create index forward_daily_push_user on public.forward_daily_push(user_id);
alter table public.forward_daily_push enable row level security;
revoke all on public.forward_daily_push from public, anon, authenticated;
grant select, delete on public.forward_daily_push to authenticated;
grant insert(endpoint,user_id,p256dh,auth), update(endpoint,user_id,p256dh,auth) on public.forward_daily_push to authenticated;
grant all on public.forward_daily_push to service_role;
create policy "Own device read" on public.forward_daily_push for select to authenticated using ((select auth.uid())=user_id);
create policy "Own device register" on public.forward_daily_push for insert to authenticated with check ((select auth.uid())=user_id);
create policy "Own device update" on public.forward_daily_push for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy "Own device remove" on public.forward_daily_push for delete to authenticated using ((select auth.uid())=user_id);

-- One claim per device per India calendar day. Never accept a client-supplied date or user.
create function public.claim_forward_daily_push()
returns table(endpoint text,p256dh text,auth text,day text,topic text)
language sql security definer set search_path='' as $$
 with clock as (select (now() at time zone 'Asia/Kolkata')::date d, to_char(now() at time zone 'Asia/Kolkata','HH24:MI') tm),
 candidates as (
  select p.endpoint, c.d, coalesce(s.data->'dailyLearning'->>'topic','ai') topic
  from public.forward_daily_push p join public.user_snapshots s on s.user_id=p.user_id cross join clock c
  where c.d>=date '2027-01-01' and (p.last_attempt_date is null or p.last_attempt_date<c.d)
   and coalesce(s.data->'dailyLearning'->>'time','') ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
   and c.tm >= (s.data->'dailyLearning'->>'time')
   and not (coalesce(s.data->'dailyLearning'->'answers','{}'::jsonb) ? c.d::text)
  order by p.created_at limit 100 for update of p skip locked
 ), claimed as (
  update public.forward_daily_push p set last_attempt_date=c.d from candidates c
  where p.endpoint=c.endpoint returning p.endpoint,p.p256dh,p.auth,c.d,c.topic
 )
 select c.endpoint,c.p256dh,c.auth,c.d::text,c.topic from claimed c;
$$;
revoke all on function public.claim_forward_daily_push() from public,anon,authenticated;
grant execute on function public.claim_forward_daily_push() to service_role;
do $$begin
 if not exists(select 1 from vault.secrets where name='forward_daily_cron_secret') then
  perform vault.create_secret(encode(extensions.gen_random_bytes(32),'hex'),'forward_daily_cron_secret');
 end if;
end$$;
create function public.forward_daily_push_secrets() returns jsonb
language sql security definer set search_path='' as $$
 select jsonb_build_object(
 'cron',(select decrypted_secret from vault.decrypted_secrets where name='forward_daily_cron_secret' limit 1),
 'vapid_private',(select decrypted_secret from vault.decrypted_secrets where name='forward_daily_vapid_private' limit 1)
 );
$$;
revoke all on function public.forward_daily_push_secrets() from public,anon,authenticated;
grant execute on function public.forward_daily_push_secrets() to service_role;

-- Scheduler runs every five minutes, but only invokes an Edge Function when a question is due.
-- Signature is time-limited; the raw signing secret never enters pg_net's queue.
select cron.schedule('forward-daily-challenge','*/5 * * * *',$job$
 with clock as (select (now() at time zone 'Asia/Kolkata')::date d,to_char(now() at time zone 'Asia/Kolkata','HH24:MI') tm,extract(epoch from now())::bigint::text ts)
 select net.http_post(
  url:='https://wyhejfjtnsqrijwhgcra.supabase.co/functions/v1/forward-daily-push',
  headers:=jsonb_build_object('content-type','application/json','x-forward-timestamp',c.ts,'x-forward-signature',encode(extensions.hmac(c.ts,(select decrypted_secret from vault.decrypted_secrets where name='forward_daily_cron_secret'),'sha256'),'hex')),
  body:='{}'::jsonb,timeout_milliseconds:=10000)
 from clock c where c.d>=date '2027-01-01'
 and exists(select 1 from vault.secrets where name='forward_daily_vapid_private')
 and exists(select 1 from public.forward_daily_push p join public.user_snapshots s on s.user_id=p.user_id
  where (p.last_attempt_date is null or p.last_attempt_date<c.d)
   and coalesce(s.data->'dailyLearning'->>'time','') ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
   and c.tm >= (s.data->'dailyLearning'->>'time')
   and not (coalesce(s.data->'dailyLearning'->'answers','{}'::jsonb) ? c.d::text));
$job$);
