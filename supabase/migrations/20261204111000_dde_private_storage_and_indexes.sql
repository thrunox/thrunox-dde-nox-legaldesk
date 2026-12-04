begin;

-- Covering indexes for foreign keys on M1.1 core DDE tables
create index if not exists orders_draft_idx on public.orders_transactions (draft_id);
create index if not exists pricing_customer_idx on public.pricing_calculations (customer_id, created_at desc);
create index if not exists pricing_order_idx on public.pricing_calculations (order_id);
create index if not exists pricing_draft_idx on public.pricing_calculations (draft_id);
create index if not exists payment_events_order_idx on public.payment_events (order_id, received_at desc);
create index if not exists execution_jobs_order_idx on public.execution_jobs (order_id, stage);
create index if not exists audit_wa_order_idx on public.audit_and_wa_queue (order_id);
create index if not exists audit_wa_customer_idx on public.audit_and_wa_queue (customer_id, created_at desc);

-- Private Supabase Storage bucket for authorised Paid DDE documents ONLY
-- (NOX LegalDesk free-tool files remain 100% on customer devices and never enter Storage.)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'dde-documents',
  'dde-documents',
  false,
  41943040,
  array['application/pdf']
)
on conflict (id) do update
set public = false,
    file_size_limit = 41943040,
    allowed_mime_types = array['application/pdf'];

-- Customer-isolated read access on private Paid DDE bucket; uploads/deletes mediated via backend service_role
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'dde_docs_owner_read'
  ) then
    create policy dde_docs_owner_read
      on storage.objects
      for select
      to authenticated
      using (
        bucket_id = 'dde-documents'
        and (storage.foldername(name))[1] = (select auth.uid()::text)
      );
  end if;
end
$$;

commit;
