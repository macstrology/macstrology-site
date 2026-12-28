-- MACstrology: private birth details required by the natal chart and 2027 forecast.
-- Apply this migration to the active Supabase project before testing the chart flow.

create table if not exists public.birth_details (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  birth_date date not null,
  birth_time time without time zone not null,
  birth_city text not null,
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists birth_details_user_id_idx
  on public.birth_details(user_id);

alter table public.birth_details enable row level security;

drop policy if exists "Users read their own birth details" on public.birth_details;
create policy "Users read their own birth details"
  on public.birth_details for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users insert their own birth details" on public.birth_details;
create policy "Users insert their own birth details"
  on public.birth_details for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users update their own birth details" on public.birth_details;
create policy "Users update their own birth details"
  on public.birth_details for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users delete their own birth details" on public.birth_details;
create policy "Users delete their own birth details"
  on public.birth_details for delete to authenticated
  using (auth.uid() = user_id);

grant select, insert, update, delete on public.birth_details to authenticated;
