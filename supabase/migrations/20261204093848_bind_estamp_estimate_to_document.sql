begin;

alter table public.estamp_drafts
  add column document_fingerprint text
    check (document_fingerprint ~ '^[0-9a-f]{64}$');
grant update (document_fingerprint) on public.estamp_drafts to authenticated;

create or replace function public.estamp_update_estimate() returns trigger
language plpgsql set search_path = '' as $$
begin
  if (new.title, new.document_fingerprint) is distinct from (old.title, old.document_fingerprint) then
    new.revision := old.revision + 1;
    new.estimate := null;
  end if;

  if new.request_estimate then
    if new.document_fingerprint is null then
      raise exception 'Select and review a PDF before requesting an estimate.' using errcode = '23514';
    end if;
    if new.estimate is null then
      new.estimate := jsonb_build_object(
        'amount_minor', 12500, 'currency', 'INR', 'source', 'mock',
        'revision', new.revision, 'document_fingerprint', new.document_fingerprint,
        'issued_at', now()
      );
    end if;
  end if;
  new.request_estimate := false;
  return new;
end;
$$;

commit;
