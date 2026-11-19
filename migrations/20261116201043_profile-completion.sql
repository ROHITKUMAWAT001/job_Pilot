alter table public.profiles
  add column if not exists completion_percentage integer not null default 0
    check (completion_percentage between 0 and 100),
  add column if not exists missing_fields text[] not null default '{}'::text[];
