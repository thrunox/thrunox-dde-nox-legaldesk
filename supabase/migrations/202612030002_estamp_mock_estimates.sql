begin;
alter table public.estamp_drafts
  add column revision integer not null default 1,
  add column request_estimate boolean not null default false,
  add column estimate jsonb;
grant update (request_estimate) on public.estamp_drafts to authenticated;

create function public.estamp_update_estimate() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.title is distinct from old.title then
    new.revision := old.revision + 1;
    new.estimate := null;
  elsif new.request_estimate and old.estimate is null then
    new.estimate := jsonb_build_object('amount_minor', 12500, 'currency', 'INR',
      'source', 'mock', 'revision', old.revision, 'issued_at', now());
  end if;
  new.request_estimate := false;
  return new;
end;
$$;
create trigger estamp_update_estimate before update on public.estamp_drafts
for each row execute function public.estamp_update_estimate();
commit;
