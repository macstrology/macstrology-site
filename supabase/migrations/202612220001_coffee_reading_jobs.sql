-- MACstrology durable coffee-reading queue
-- Run this once in Supabase SQL Editor before deploying the queue-enabled backend.

create extension if not exists pgcrypto;

create table if not exists public.coffee_reading_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  guest_token_hash text,
  topic text not null default 'Genel',
  status text not null default 'queued'
    check (status in ('queued', 'processing', 'completed', 'failed')),
  images jsonb not null default '[]'::jsonb,
  reading text,
  notice text,
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  started_at timestamptz,
  completed_at timestamptz,
  constraint coffee_reading_jobs_owner_check
    check (user_id is not null or guest_token_hash is not null)
);

create index if not exists coffee_reading_jobs_user_created_idx
  on public.coffee_reading_jobs(user_id, created_at desc)
  where user_id is not null;

create index if not exists coffee_reading_jobs_queue_idx
  on public.coffee_reading_jobs(status, created_at)
  where status = 'queued';

alter table public.coffee_reading_jobs enable row level security;

-- The backend uses the service_role key for queue inserts, reads and status updates.
-- RLS is bypassed by service_role, but PostgreSQL table privileges must still be granted.
grant usage on schema public to service_role;
grant select, insert, update, delete on table public.coffee_reading_jobs to service_role;
-- The worker also writes completed readings into the existing account history table.
grant insert on table public.coffee_readings to service_role;

drop policy if exists "Users can read their own coffee jobs" on public.coffee_reading_jobs;
create policy "Users can read their own coffee jobs"
  on public.coffee_reading_jobs for select
  to authenticated
  using (auth.uid() = user_id);

-- Only the backend service role can claim/update jobs.
create or replace function public.claim_coffee_reading_job()
returns setof public.coffee_reading_jobs
language sql
security definer
set search_path = public
as $$
  update public.coffee_reading_jobs
  set status = 'processing',
      started_at = now(),
      updated_at = now()
  where id = (
    select id
    from public.coffee_reading_jobs
    where status = 'queued'
       or (status = 'processing' and started_at < now() - interval '10 minutes')
    order by created_at
    for update skip locked
    limit 1
  )
  returning *;
$$;

revoke all on function public.claim_coffee_reading_job() from public, anon, authenticated;
grant execute on function public.claim_coffee_reading_job() to service_role;

-- Storage bucket for uploaded photos used by background jobs.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('coffee-job-photos', 'coffee-job-photos', false, 8388608,
        array['image/jpeg','image/png','image/webp'])
on conflict (id) do update
set public = false, file_size_limit = 8388608,
    allowed_mime_types = excluded.allowed_mime_types;
