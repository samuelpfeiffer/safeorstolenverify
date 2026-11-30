-- Nov 30 2026 (owner): stolen alerts come with a subscription only (monthly plans and the Business
-- plan). One-time checks ('single', 'complete') and free accounts can't turn alerts on.
-- The site already shows non-subscribers a locked card; this makes the database agree.
create or replace function public.enforce_stolen_alerts_subscription()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- The server (service role) and scheduled jobs are not limited.
  if auth.uid() is null then
    return new;
  end if;
  if new.alert_email is true and not exists (
    select 1 from public.subscriptions s
    where s.user_id = new.user_id
      and s.status = 'active'
      and coalesce(s.plan, '') not in ('single', 'complete', 'free', '')
  ) then
    raise exception 'Stolen alerts come with the monthly plan.' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists user_watchlist_alerts_need_subscription on public.user_watchlist;
create trigger user_watchlist_alerts_need_subscription
before insert or update of alert_email on public.user_watchlist
for each row execute function public.enforce_stolen_alerts_subscription();

-- When a subscription ends, its stolen alerts stop. Runs every day at 13:45 UTC, just before the
-- 14:00 UTC re-check (watchlist-daily-recheck). Items stay on the watchlist; only the emails stop.
select cron.unschedule('stolen-alerts-subscribers-only')
where exists (select 1 from cron.job where jobname = 'stolen-alerts-subscribers-only');
select cron.schedule(
  'stolen-alerts-subscribers-only',
  '45 13 * * *',
  $cron$
    update public.user_watchlist w
       set alert_email = false
     where w.alert_email is true
       and not exists (
         select 1 from public.subscriptions s
          where s.user_id = w.user_id
            and s.status = 'active'
            and coalesce(s.plan, '') not in ('single', 'complete', 'free', '')
       );
  $cron$
);
