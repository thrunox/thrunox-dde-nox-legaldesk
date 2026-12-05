begin;

create or replace function public.estamp_update_estimate() returns trigger
language plpgsql set search_path = '' as $$
begin
  if (
    new.title, new.document_fingerprint, new.state_code, new.document_category,
    new.first_party, new.second_party, new.duty_paid_by, new.consideration_minor, new.execution_mode
  ) is distinct from (
    old.title, old.document_fingerprint, old.state_code, old.document_category,
    old.first_party, old.second_party, old.duty_paid_by, old.consideration_minor, old.execution_mode
  ) then
    new.revision := old.revision + 1;
    new.estimate := null;
  end if;

  if new.request_estimate then
    if new.document_fingerprint is null
      or new.state_code not in ('KA', 'MH', 'DL', 'TN', 'TS', 'UP', 'GJ', 'OTHER')
      or new.document_category not in ('agreement', 'lease', 'affidavit', 'poa', 'indemnity', 'nda', 'other')
      or new.execution_mode <> 'e_stamp'
      or new.duty_paid_by not in ('first_party', 'second_party', 'shared')
    then
      raise exception 'Review a PDF and select supported E-Stamp details.' using errcode = '23514';
    end if;

    if (new.estimate ->> 'source') is distinct from 'testing_placeholder' then
      new.estimate := jsonb_build_object(
        'source', 'testing_placeholder',
        'estimated_duty_minor', 10000,
        'service_fee_minor', 2500,
        'amount_minor', 10000 + 2500,
        'currency', 'INR',
        'revision', new.revision,
        'document_fingerprint', new.document_fingerprint,
        'issued_at', now()
      );
    end if;
  end if;

  new.request_estimate := false;
  return new;
end;
$$;

commit;
