alter table public.problema_submissions add column if not exists user_id uuid references auth.users(id) on delete set null;
create index if not exists problema_submissions_user_idx on public.problema_submissions (user_id, created_at desc);
alter table public.problema_submissions enable row level security;
drop policy if exists problema_submit_insert on public.problema_submissions;
create policy problema_submit_insert on public.problema_submissions for insert to authenticated with check (user_id = auth.uid());
drop policy if exists problema_submit_select_own on public.problema_submissions;
create policy problema_submit_select_own on public.problema_submissions for select to authenticated using (user_id = auth.uid());
grant select on public.problema_submissions to authenticated;
