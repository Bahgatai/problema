-- Problema.ai v1 schema. Idempotent: safe to re-run.
create table if not exists public.problema_problems (
  id text primary key,
  slug text unique not null,
  title text not null,
  short text,
  statement text[] default '{}',
  category text,
  subcategory text,
  scope text default 'global',
  visibility text not null default 'public' check (visibility in ('private','shared','public')),
  industry text,
  discipline text,
  keywords text[] default '{}',
  type text,
  status text not null default 'open',
  geo text,
  affected text,
  impact text,
  complexity text,
  difficulty text,
  root_causes text[] default '{}',
  constraints text[] default '{}',
  previous_attempts text[] default '{}',
  why_unsolved text,
  research text[] default '{}',
  datasets text[] default '{}',
  papers text[] default '{}',
  patents text[] default '{}',
  related_tech text[] default '{}',
  skills text[] default '{}',
  resources text[] default '{}',
  expected_outcome text,
  acceptance_criteria text,
  reward text,
  budget text,
  deadline date,
  owner text,
  source_name text,
  source_url text,
  source_type text default 'native',
  discovered date,
  updated date,
  verified date,
  license text,
  related text[] default '{}',
  verification_level text not null default 'unverified',
  suitable_for_agents boolean not null default false,
  open_for_collab boolean not null default true,
  language text not null default 'en',
  example boolean not null default false,
  completeness int,
  created_at timestamptz not null default now()
);
create index if not exists problema_problems_category_idx on public.problema_problems (category);
create index if not exists problema_problems_visibility_idx on public.problema_problems (visibility, status);
create index if not exists problema_problems_status_idx on public.problema_problems (status);
create index if not exists problema_problems_updated_idx on public.problema_problems (updated desc);
alter table public.problema_problems enable row level security;
drop policy if exists problema_public_read on public.problema_problems;
-- Only public records are readable by anyone. Private and shared records are never returned
-- by the public API, whatever query is sent.
create policy problema_public_read on public.problema_problems for select using (visibility = 'public');
grant select on public.problema_problems to anon, authenticated;

create table if not exists public.problema_submissions (
  id uuid primary key default gen_random_uuid(),
  public_ref text unique not null,
  title text not null check (char_length(title) between 3 and 300),
  short text,
  statement text not null check (char_length(statement) between 10 and 5000),
  description text,
  category text,
  subcategory text,
  scope text,
  industry text,
  discipline text,
  problem_type text,
  organization text,
  submitter_name text not null,
  submitter_email text not null check (position('@' in submitter_email) > 1),
  source_url text,
  supporting_links text,
  skills text,
  constraints text,
  known_attempts text,
  desired_solution text,
  visibility text default 'public',
  license_terms text,
  suitable_for_agents boolean default false,
  status text not null default 'pending_review',
  source text default 'native',
  created_at timestamptz not null default now()
);
create index if not exists problema_submissions_status_idx on public.problema_submissions (status, created_at desc);
alter table public.problema_submissions enable row level security;
drop policy if exists problema_submit_insert on public.problema_submissions;
create policy problema_submit_insert on public.problema_submissions for insert to anon, authenticated with check (true);
grant insert on public.problema_submissions to anon, authenticated;
revoke select, update, delete on public.problema_submissions from anon, authenticated;
