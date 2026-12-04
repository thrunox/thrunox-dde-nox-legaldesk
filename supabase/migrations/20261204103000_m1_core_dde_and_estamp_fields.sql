begin;

-- 1. Extend estamp_drafts with M1.2 E-Stamp jurisdiction, category & party metadata
alter table public.estamp_drafts
  add column if not exists state_code text not null default 'KA',
  add column if not exists document_category text not null default 'agreement',
  add column if not exists first_party text not null default '',
  add column if not exists second_party text not null default '',
  add column if not exists duty_paid_by text not null default 'first_party',
  add column if not exists consideration_minor bigint not null default 0 check (consideration_minor >= 0),
  add column if not exists execution_mode text not null default 'e_stamp' check (execution_mode in ('e_stamp', 'combined_preview'));

grant insert (state_code, document_category, first_party, second_party, duty_paid_by, consideration_minor, execution_mode)
  on public.estamp_drafts to authenticated;
grant update (state_code, document_category, first_party, second_party, duty_paid_by, consideration_minor, execution_mode)
  on public.estamp_drafts to authenticated;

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

-- 2. M1.1 Core Paid DDE Tables (RLS isolated per customer; privileged writes backend-only)
create table if not exists public.customer_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone_e164 text,
  whatsapp_opt_in boolean not null default false,
  whatsapp_opt_in_at timestamptz,
  whatsapp_opt_out_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.customer_profiles enable row level security;
revoke all on public.customer_profiles from public, anon, authenticated;
grant select, insert, update on public.customer_profiles to authenticated;
create policy profiles_owner_select on public.customer_profiles for select to authenticated using (user_id = (select auth.uid()));
create policy profiles_owner_insert on public.customer_profiles for insert to authenticated with check (user_id = (select auth.uid()));
create policy profiles_owner_update on public.customer_profiles for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create table if not exists public.orders_transactions (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  customer_id uuid not null references auth.users(id) on delete cascade,
  draft_id uuid references public.estamp_drafts(id) on delete set null,
  service_type text not null check (service_type in ('e_stamp', 'e_sign', 'combined', 'clm')),
  state text not null default 'DRAFT' check (state in (
    'DRAFT', 'ESTIMATED', 'PAYMENT_INITIATED', 'PAYMENT_PENDING', 'PAYMENT_FAILED',
    'PAYMENT_VERIFIED', 'STAMP_ISSUED', 'EXECUTION_IN_PROGRESS', 'COMPLETED',
    'EXECUTION_FAILED', 'REFUND_INITIATED', 'REFUND_COMPLETED'
  )),
  idempotency_key text not null unique,
  document_sha256 text check (document_sha256 is null or document_sha256 ~ '^[0-9a-f]{64}$'),
  amount_minor bigint not null default 0 check (amount_minor >= 0),
  currency text not null default 'INR',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.orders_transactions enable row level security;
revoke all on public.orders_transactions from public, anon, authenticated;
grant select on public.orders_transactions to authenticated;
create policy orders_owner_select on public.orders_transactions for select to authenticated using (customer_id = (select auth.uid()));
create index if not exists orders_customer_idx on public.orders_transactions (customer_id, created_at desc);

create table if not exists public.pricing_calculations (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references auth.users(id) on delete cascade,
  order_id uuid references public.orders_transactions(id) on delete cascade,
  draft_id uuid references public.estamp_drafts(id) on delete set null,
  normalized_inputs jsonb not null,
  sandbox_response jsonb not null,
  sandbox_configured boolean not null default false,
  amount_minor bigint not null default 0 check (amount_minor >= 0),
  currency text not null default 'INR',
  created_at timestamptz not null default now()
);
alter table public.pricing_calculations enable row level security;
revoke all on public.pricing_calculations from public, anon, authenticated;
grant select on public.pricing_calculations to authenticated;
create policy pricing_owner_select on public.pricing_calculations for select to authenticated using (customer_id = (select auth.uid()));

create table if not exists public.payment_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders_transactions(id) on delete cascade,
  provider text not null,
  provider_event_id text not null unique,
  webhook_signature_verified boolean not null default false,
  status text not null,
  amount_minor bigint not null default 0 check (amount_minor >= 0),
  raw_redacted_payload jsonb not null default '{}'::jsonb,
  received_at timestamptz not null default now()
);
alter table public.payment_events enable row level security;
revoke all on public.payment_events from public, anon, authenticated;

create table if not exists public.execution_jobs (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders_transactions(id) on delete cascade,
  stage text not null check (stage in ('stamp', 'sign')),
  idempotency_key text not null unique,
  provider_ref text,
  status text not null default 'PENDING',
  doc_sha256 text check (doc_sha256 is null or doc_sha256 ~ '^[0-9a-f]{64}$'),
  storage_object_path text,
  retention_delete_after timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.execution_jobs enable row level security;
revoke all on public.execution_jobs from public, anon, authenticated;
grant select on public.execution_jobs to authenticated;
create policy jobs_owner_select on public.execution_jobs for select to authenticated
  using (exists (
    select 1 from public.orders_transactions o
    where o.id = execution_jobs.order_id and o.customer_id = (select auth.uid())
  ));

create table if not exists public.audit_and_wa_queue (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders_transactions(id) on delete set null,
  customer_id uuid references auth.users(id) on delete set null,
  channel text not null default 'whatsapp' check (channel in ('whatsapp', 'email', 'dashboard', 'system')),
  event_type text not null,
  wa_template_name text,
  status text not null default 'QUEUED',
  retry_count integer not null default 0,
  redacted_payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
alter table public.audit_and_wa_queue enable row level security;
revoke all on public.audit_and_wa_queue from public, anon, authenticated;

commit;
