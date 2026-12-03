begin;
create table public.estamp_drafts (
  id uuid primary key,
  customer_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 120),
  created_at timestamptz not null default now()
);
alter table public.estamp_drafts enable row level security;
revoke all on public.estamp_drafts from public, anon, authenticated;
grant select on public.estamp_drafts to authenticated;
grant insert (id, title), update (title) on public.estamp_drafts to authenticated;
create policy read_own on public.estamp_drafts for select to authenticated
  using (customer_id = (select auth.uid()));
create policy create_own on public.estamp_drafts for insert to authenticated
  with check (customer_id = (select auth.uid()));
create policy change_own on public.estamp_drafts for update to authenticated
  using (customer_id = (select auth.uid())) with check (customer_id = (select auth.uid()));
create index estamp_customer_drafts on public.estamp_drafts (customer_id, created_at desc);
commit;
