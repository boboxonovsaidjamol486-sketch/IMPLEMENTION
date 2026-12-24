-- M1 Foundation: the 12 Owner-approved entities (register §9, TDOC-02 §12 and §16).
-- Values marked PROVISIONAL are open in the specifications and need Owner review.

create type public.account_status as enum (
  'ACTIVE', 'PENDING_VERIFICATION', 'RESTRICTED', 'SUSPENDED', 'BANNED',
  'DELETION_REQUESTED', 'DELETION_SCHEDULED', 'DELETED_ANONYMIZED');
create type public.override_effect as enum ('ALLOW', 'DENY');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete restrict,
  -- PROVISIONAL: format and optional-until-chosen. Lowercase-only keeps uniqueness case-insensitive.
  username text unique check (username ~ '^[a-z0-9_]{3,30}$'),
  display_name text not null check (char_length(btrim(display_name)) between 1 and 50),
  account_status public.account_status not null default 'PENDING_VERIFICATION',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deletion_requested_at timestamptz,
  deletion_scheduled_at timestamptz,
  anonymized_at timestamptz,
  check (deletion_scheduled_at is null or (deletion_requested_at is not null and deletion_scheduled_at >= deletion_requested_at)),
  check (account_status not in ('DELETION_REQUESTED', 'DELETION_SCHEDULED') or deletion_requested_at is not null),
  check (account_status <> 'DELETION_SCHEDULED' or deletion_scheduled_at is not null),
  check (account_status <> 'DELETED_ANONYMIZED' or anonymized_at is not null)
);

create table public.roles (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code in ('OWNER', 'ADMIN', 'MODERATOR', 'CONTENT_EDITOR', 'REGISTERED_USER', 'GUEST')),
  name text not null,
  description text not null,
  is_system_role boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.permissions (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[a-z_]+(\.[a-z_]+)+$'),
  description text not null check (btrim(description) <> ''),
  created_at timestamptz not null default now()
);

create table public.role_permissions (
  role_id uuid not null references public.roles (id) on delete restrict,
  permission_id uuid not null references public.permissions (id) on delete restrict,
  created_at timestamptz not null default now(),
  primary key (role_id, permission_id)
);
create index role_permissions_reverse_idx on public.role_permissions (permission_id, role_id);

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete restrict,
  role_id uuid not null references public.roles (id) on delete restrict,
  granted_by uuid references public.profiles (id) on delete restrict, -- null means the system
  granted_at timestamptz not null default now(),
  expires_at timestamptz check (expires_at > granted_at),
  revoked_at timestamptz check (revoked_at >= granted_at),
  revoked_by uuid references public.profiles (id) on delete restrict,
  reason text
);
-- One unrevoked assignment per user and role. An expired one must be revoked before re-granting.
create unique index user_roles_active_idx on public.user_roles (user_id, role_id) where revoked_at is null;
create index user_roles_expiry_idx on public.user_roles (expires_at) where revoked_at is null and expires_at is not null;

create table public.user_permission_overrides (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete restrict,
  permission_id uuid not null references public.permissions (id) on delete restrict,
  effect public.override_effect not null,
  granted_by uuid not null references public.profiles (id) on delete restrict,
  created_at timestamptz not null default now(),
  expires_at timestamptz check (expires_at > created_at),
  revoked_at timestamptz check (revoked_at >= created_at),
  reason text not null check (btrim(reason) <> '')
);
create index overrides_active_idx on public.user_permission_overrides (user_id, permission_id) where revoked_at is null;
create index overrides_expiry_idx on public.user_permission_overrides (expires_at) where revoked_at is null and expires_at is not null;

-- No writer exists yet: the hash-chain design (TDOC-02 §15.3) is not approved.
create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid references public.profiles (id) on delete restrict,
  actor_type text not null check (actor_type in ('USER', 'SYSTEM', 'WORKER')),
  action text not null,
  target_type text not null,
  target_id text,
  occurred_at timestamptz not null default now(),
  reason text,
  previous_value jsonb,
  new_value jsonb,
  outcome text not null check (outcome in ('SUCCESS', 'DENIED', 'FAILED')),
  request_id text,
  metadata jsonb not null default '{}',
  previous_hash text,
  record_hash text not null
);
create index audit_logs_time_idx on public.audit_logs (occurred_at desc, id);
create index audit_logs_actor_idx on public.audit_logs (actor_user_id, occurred_at desc);

create table public.platform_settings (
  key text primary key check (btrim(key) <> ''),
  value jsonb not null,
  version integer not null default 1 check (version >= 1),
  updated_by uuid references public.profiles (id) on delete restrict,
  updated_at timestamptz not null default now()
);

-- PROVISIONAL status values below; TDOC-09/14 own the final enums and retry settings.
create table public.outbox_events (
  id uuid primary key default gen_random_uuid(),
  aggregate_type text not null,
  aggregate_id text not null,
  event_type text not null,
  idempotency_key text not null,
  payload jsonb not null,
  occurred_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  published_at timestamptz,
  status text not null default 'pending' check (status in ('pending', 'published', 'failed')),
  attempt_count integer not null default 0 check (attempt_count >= 0),
  next_attempt_at timestamptz,
  last_error_code text,
  unique (aggregate_type, idempotency_key),
  check (published_at is null or status = 'published')
);
create index outbox_pending_idx on public.outbox_events (next_attempt_at, created_at) where status <> 'published';

create table public.background_jobs (
  id uuid primary key default gen_random_uuid(),
  job_type text not null,
  payload jsonb not null,
  idempotency_key text not null,
  status text not null default 'queued' check (status in ('queued', 'leased', 'succeeded', 'dead')),
  scheduled_at timestamptz not null default now(),
  attempt_count integer not null default 0 check (attempt_count >= 0),
  max_attempts integer not null check (max_attempts > 0),
  lease_owner text,
  lease_expires_at timestamptz,
  last_error_code text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (job_type, idempotency_key),
  check ((lease_owner is null) = (lease_expires_at is null))
);
create index jobs_queued_idx on public.background_jobs (scheduled_at, id) where status = 'queued';
create index jobs_lease_idx on public.background_jobs (lease_expires_at) where status = 'leased';

create table public.job_attempts (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.background_jobs (id) on delete restrict,
  attempt_number integer not null check (attempt_number > 0),
  started_at timestamptz not null default now(),
  finished_at timestamptz check (finished_at >= started_at),
  outcome text not null check (outcome in ('running', 'succeeded', 'failed', 'lease_expired')),
  error_code text,
  diagnostic_metadata jsonb not null default '{}',
  unique (job_id, attempt_number)
);

create table public.dead_letter_jobs (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null unique references public.background_jobs (id) on delete restrict,
  dead_lettered_at timestamptz not null default now(),
  reason_code text not null,
  reviewed_by uuid references public.profiles (id) on delete restrict,
  reviewed_at timestamptz,
  resolution text,
  check (reviewed_at is null or reviewed_by is not null)
);
create index dead_letter_review_idx on public.dead_letter_jobs (reviewed_at, dead_lettered_at);
