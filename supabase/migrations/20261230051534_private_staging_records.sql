create table public.staging_records (
 seq bigint generated always as identity primary key,
 event_id text not null unique check (length(event_id) between 16 and 80),
 kind text not null check (kind in ('activity','admin','evidence','improvement','inquiry','telemetry','report','control')),
 recorded_at timestamptz not null default now(),
 payload jsonb not null check (pg_column_size(payload) <= 131072)
);
alter table public.staging_records enable row level security;
revoke all on public.staging_records from public, anon, authenticated;
grant select,insert on public.staging_records to service_role;
grant usage on sequence public.staging_records_seq_seq to service_role;
create index staging_records_stream on public.staging_records(kind,seq desc);
create index staging_records_visitor on public.staging_records((payload->>'visitor'),seq desc) where kind='activity';
create unique index staging_improvement_stage on public.staging_records ((payload->>'id'),(payload->>'stage')) where kind='improvement';
