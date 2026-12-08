-- Dec 8 2026: abandoned-checkout reminders (Samuel approved Dec 8).
-- stripe-webhook queues one row per expired Stripe checkout when the buyer ticked Stripe's
-- promotional-email box; process-abandoned-checkouts emails the recovery link once.
create table if not exists public.checkout_recoveries (
  id uuid primary key default gen_random_uuid(),
  stripe_session_id text not null unique,
  email text not null,
  user_id uuid,
  plan_name text,
  recovery_url text not null,
  recovery_expires_at timestamptz,
  created_at timestamptz not null default now(),
  attempts integer not null default 0,
  last_error text,
  sent_at timestamptz,
  skipped_reason text,
  converted_at timestamptz
);
create index if not exists checkout_recoveries_unsent_idx on public.checkout_recoveries (created_at) where sent_at is null and skipped_reason is null;
create index if not exists checkout_recoveries_email_idx on public.checkout_recoveries (email);
alter table public.checkout_recoveries enable row level security;
-- No policies: only the service role (edge functions) reads or writes it.

-- People who asked not to get emails (for example by replying "stop"). Checked before every reminder.
create table if not exists public.email_opt_outs (
  email text primary key,
  created_at timestamptz not null default now(),
  note text
);
alter table public.email_opt_outs enable row level security;

-- Secret the hourly job sends, generated in the database; never in code.
insert into public.app_config (key, value)
select 'checkout_recovery_cron_secret', replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')
where not exists (select 1 from public.app_config where key = 'checkout_recovery_cron_secret');

select cron.unschedule('checkout-recovery-hourly') where exists (select 1 from cron.job where jobname = 'checkout-recovery-hourly');
select cron.schedule('checkout-recovery-hourly', '23 * * * *', $$
  select net.http_post(
    url := 'https://lxrdzbknktwlubbmlsqe.supabase.co/functions/v1/process-abandoned-checkouts',
    headers := jsonb_build_object('Content-Type','application/json','x-recovery-secret',(select value from public.app_config where key='checkout_recovery_cron_secret')),
    body := '{"mode":"send"}'::jsonb,
    timeout_milliseconds := 120000
  );
$$);
