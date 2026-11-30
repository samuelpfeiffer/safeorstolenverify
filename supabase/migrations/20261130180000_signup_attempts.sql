-- Nov 30 2026: per-connection limit for the app's own email sign-up route (/signup-api).
-- Only a salted SHA-256 of the connection is stored, never the raw address. Service role only.
create table if not exists public.signup_attempts (
  id bigint generated always as identity primary key,
  ip_hash text not null,
  action text not null default 'signup',
  created_at timestamptz not null default now()
);
create index if not exists signup_attempts_ip_created_idx on public.signup_attempts (ip_hash, created_at desc);
alter table public.signup_attempts enable row level security;
-- No policies: browsers can't read or write it; the server uses the service role.
