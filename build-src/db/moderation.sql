-- Phase 1 closeout: submitter approval, tags, admin role, publish path, rate limit.
alter table public.problema_submissions add column if not exists submitter_approved boolean not null default false;
alter table public.problema_submissions add column if not exists tags text[] default '{}';
alter table public.problema_submissions add column if not exists review_note text;

create table if not exists public.problema_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text,
  created_at timestamptz not null default now()
);
alter table public.problema_admins enable row level security;
drop policy if exists problema_admins_self on public.problema_admins;
create policy problema_admins_self on public.problema_admins for select to authenticated using (user_id = auth.uid());
grant select on public.problema_admins to authenticated;

drop policy if exists problema_submissions_admin_read on public.problema_submissions;
create policy problema_submissions_admin_read on public.problema_submissions for select to authenticated
  using (exists (select 1 from public.problema_admins a where a.user_id = auth.uid()));

drop policy if exists problema_submissions_admin_update on public.problema_submissions;
create policy problema_submissions_admin_update on public.problema_submissions for update to authenticated
  using (exists (select 1 from public.problema_admins a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.problema_admins a where a.user_id = auth.uid()));

drop policy if exists problema_problems_admin_insert on public.problema_problems;
create policy problema_problems_admin_insert on public.problema_problems for insert to authenticated
  with check (exists (select 1 from public.problema_admins a where a.user_id = auth.uid()));
grant insert on public.problema_problems to authenticated;

create or replace function public.problema_rate_limit() returns trigger language plpgsql as $$
begin
  if (select count(*) from public.problema_submissions s
      where s.user_id = new.user_id and s.created_at > now() - interval '24 hours') >= 10 then
    raise exception 'Submission limit reached: 10 per 24 hours per account.';
  end if;
  return new;
end $$;
drop trigger if exists problema_rate_limit_trg on public.problema_submissions;
create trigger problema_rate_limit_trg before insert on public.problema_submissions
  for each row execute function public.problema_rate_limit();
