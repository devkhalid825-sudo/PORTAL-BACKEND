-- Pakistan Citizen Portal - Supabase PostgreSQL Schema
-- Paste and click "Run" once in Supabase SQL Editor:
-- https://supabase.com/dashboard/project/sjqgbqreizjxuhmqulxd/sql/new

create table if not exists public.complaints (
  id bigserial primary key,
  tracking_id text not null unique,
  citizen_name text not null,
  cnic text default 'Not Provided',
  phone text default '',
  email text default '',
  province text not null,
  city text not null,
  department text not null,
  category text not null,
  title text not null,
  description text not null,
  urgency text not null default 'Medium',
  status text not null default 'Pending',
  sentiment_score double precision default -0.2,
  predicted_days double precision default 7,
  predicted_resolution_prob double precision default 75,
  resolution_days integer,
  satisfaction_rating integer,
  officer_remarks text default '',
  ai_confidence double precision default 80,
  ai_keywords text[] default '{}',
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  updated_at timestamptz not null default now()
);

create index if not exists idx_complaints_tracking_id on public.complaints (tracking_id);
create index if not exists idx_complaints_province on public.complaints (province);
create index if not exists idx_complaints_category on public.complaints (category);
create index if not exists idx_complaints_status on public.complaints (status);
create index if not exists idx_complaints_created_at on public.complaints (created_at desc);

-- Allow full backend access (disables RLS + adds explicit permissive policy)
alter table public.complaints disable row level security;
drop policy if exists "Allow full access to complaints" on public.complaints;
create policy "Allow full access to complaints"
  on public.complaints for all
  to anon, authenticated
  using (true)
  with check (true);
grant all on table public.complaints to anon, authenticated, service_role;
grant usage, select on sequence public.complaints_id_seq to anon, authenticated, service_role;
