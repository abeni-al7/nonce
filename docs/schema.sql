-- Run once as the Neon project owner (docs/adr/0005). The API's role,
-- nonce_api, has read_write access to tables in public and cannot run DDL.
create table if not exists nc_cases (
  id text primary key,
  doc jsonb not null,
  delete_hash bytea not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);
create index if not exists nc_cases_expires on nc_cases (expires_at);
