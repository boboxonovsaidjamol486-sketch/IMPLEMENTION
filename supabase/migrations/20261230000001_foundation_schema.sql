-- M1-SEQ-04. The 13 Foundation entities, built from TDOC-02 §18.2–18.3.

create type public.account_status as enum (
  'ACTIVE', 'PENDING_VERIFICATION', 'RESTRICTED', 'SUSPENDED', 'BANNED',
  'DELETION_REQUESTED', 'DELETION_SCHEDULED', 'DELETED_ANONYMIZED'
);
create type public.override_effect as enum ('ALLOW', 'DENY');

create table public.profiles (
  id uuid not null,
  username text,
  display_name text not null,
  account_status public.account_status not null default 'PENDING_VERIFICATION'::public.account_status,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now(),
  deletion_requested_at timestamp with time zone,
  deletion_scheduled_at timestamp with time zone,
  anonymized_at timestamp with time zone,
  status_before_deletion public.account_status,
  constraint profiles_username_key UNIQUE (username),
  constraint profiles_pkey PRIMARY KEY (id),
  constraint profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE RESTRICT,
  constraint profiles_check CHECK (((deletion_scheduled_at IS NULL) OR ((deletion_requested_at IS NOT NULL) AND (deletion_scheduled_at >= deletion_requested_at)))),
  constraint profiles_check1 CHECK (((account_status <> ALL (ARRAY['DELETION_REQUESTED'::public.account_status, 'DELETION_SCHEDULED'::public.account_status])) OR (deletion_requested_at IS NOT NULL))),
  constraint profiles_check2 CHECK (((account_status <> 'DELETION_SCHEDULED'::public.account_status) OR (deletion_scheduled_at IS NOT NULL))),
  constraint profiles_check3 CHECK (((account_status <> 'DELETED_ANONYMIZED'::public.account_status) OR (anonymized_at IS NOT NULL))),
  constraint profiles_display_name_check CHECK (((char_length(btrim(display_name)) >= 1) AND (char_length(btrim(display_name)) <= 50))),
  constraint profiles_username_check CHECK ((username ~ '^[a-z0-9_]{3,30}$'::text))
);

create table public.roles (
  id uuid not null default gen_random_uuid(),
  code text not null,
  name text not null,
  description text not null,
  is_system_role boolean not null default true,
  created_at timestamp with time zone not null default now(),
  constraint roles_code_key UNIQUE (code),
  constraint roles_pkey PRIMARY KEY (id),
  constraint roles_code_check CHECK ((code = ANY (ARRAY['OWNER'::text, 'ADMIN'::text, 'MODERATOR'::text, 'CONTENT_EDITOR'::text, 'REGISTERED_USER'::text, 'GUEST'::text])))
);

create table public.permissions (
  id uuid not null default gen_random_uuid(),
  code text not null,
  description text not null,
  created_at timestamp with time zone not null default now(),
  constraint permissions_code_key UNIQUE (code),
  constraint permissions_pkey PRIMARY KEY (id),
  constraint permissions_code_check CHECK ((code ~ '^[a-z_]+(\.[a-z_]+)+$'::text)),
  constraint permissions_description_check CHECK ((btrim(description) <> ''::text))
);

create table public.role_permissions (
  role_id uuid not null,
  permission_id uuid not null,
  created_at timestamp with time zone not null default now(),
  constraint role_permissions_pkey PRIMARY KEY (role_id, permission_id),
  constraint role_permissions_permission_id_fkey FOREIGN KEY (permission_id) REFERENCES public.permissions(id) ON DELETE RESTRICT,
  constraint role_permissions_role_id_fkey FOREIGN KEY (role_id) REFERENCES public.roles(id) ON DELETE RESTRICT
);
create index role_permissions_reverse_idx on public.role_permissions using btree (permission_id, role_id);

create table public.user_roles (
  id uuid not null default gen_random_uuid(),
  user_id uuid not null,
  role_id uuid not null,
  granted_by uuid,
  granted_at timestamp with time zone not null default now(),
  expires_at timestamp with time zone,
  revoked_at timestamp with time zone,
  revoked_by uuid,
  reason text,
  constraint user_roles_pkey PRIMARY KEY (id),
  constraint user_roles_granted_by_fkey FOREIGN KEY (granted_by) REFERENCES public.profiles(id) ON DELETE RESTRICT,
  constraint user_roles_revoked_by_fkey FOREIGN KEY (revoked_by) REFERENCES public.profiles(id) ON DELETE RESTRICT,
  constraint user_roles_role_id_fkey FOREIGN KEY (role_id) REFERENCES public.roles(id) ON DELETE RESTRICT,
  constraint user_roles_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE RESTRICT,
  constraint user_roles_check CHECK ((expires_at > granted_at)),
  constraint user_roles_check1 CHECK ((revoked_at >= granted_at))
);
create unique index user_roles_active_idx on public.user_roles using btree (user_id, role_id) WHERE (revoked_at IS NULL);
create index user_roles_expiry_idx on public.user_roles using btree (expires_at) WHERE ((revoked_at IS NULL) AND (expires_at IS NOT NULL));

create table public.user_permission_overrides (
  id uuid not null default gen_random_uuid(),
  user_id uuid not null,
  permission_id uuid not null,
  effect public.override_effect not null,
  granted_by uuid not null,
  created_at timestamp with time zone not null default now(),
  expires_at timestamp with time zone,
  revoked_at timestamp with time zone,
  reason text not null,
  constraint user_permission_overrides_pkey PRIMARY KEY (id),
  constraint user_permission_overrides_granted_by_fkey FOREIGN KEY (granted_by) REFERENCES public.profiles(id) ON DELETE RESTRICT,
  constraint user_permission_overrides_permission_id_fkey FOREIGN KEY (permission_id) REFERENCES public.permissions(id) ON DELETE RESTRICT,
  constraint user_permission_overrides_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE RESTRICT,
  constraint user_permission_overrides_check CHECK ((expires_at > created_at)),
  constraint user_permission_overrides_check1 CHECK ((revoked_at >= created_at)),
  constraint user_permission_overrides_reason_check CHECK ((btrim(reason) <> ''::text))
);
create index overrides_active_idx on public.user_permission_overrides using btree (user_id, permission_id) WHERE (revoked_at IS NULL);
create index overrides_expiry_idx on public.user_permission_overrides using btree (expires_at) WHERE ((revoked_at IS NULL) AND (expires_at IS NOT NULL));

create table public.audit_logs (
  id uuid not null default gen_random_uuid(),
  actor_user_id uuid,
  actor_type text not null,
  action text not null,
  target_type text not null,
  target_id text,
  occurred_at timestamp with time zone not null default now(),
  reason text,
  previous_value jsonb,
  new_value jsonb,
  outcome text not null,
  request_id text,
  metadata jsonb not null default '{}'::jsonb,
  previous_hash text,
  record_hash text not null,
  stream_id text not null,
  sequence_no bigint not null,
  algorithm text not null,
  key_version integer not null,
  db_txid xid8 not null,
  constraint audit_logs_stream_sequence UNIQUE (stream_id, sequence_no),
  constraint audit_logs_pkey PRIMARY KEY (id),
  constraint audit_logs_actor_user_id_fkey FOREIGN KEY (actor_user_id) REFERENCES public.profiles(id) ON DELETE RESTRICT,
  constraint audit_logs_actor_type_check CHECK ((actor_type = ANY (ARRAY['USER'::text, 'SYSTEM'::text, 'WORKER'::text]))),
  constraint audit_logs_algorithm_check CHECK ((algorithm = 'HMAC-SHA-256'::text)),
  constraint audit_logs_hash_format CHECK ((record_hash ~ '^[0-9a-f]{64}$'::text)),
  constraint audit_logs_key_version_check CHECK ((key_version >= 1)),
  constraint audit_logs_ms_precision CHECK ((occurred_at = date_trunc('milliseconds'::text, occurred_at))),
  constraint audit_logs_outcome_check CHECK ((outcome = ANY (ARRAY['SUCCESS'::text, 'DENIED'::text, 'FAILED'::text]))),
  constraint audit_logs_sequence_no_check CHECK ((sequence_no >= 1)),
  constraint audit_logs_single_stream CHECK ((stream_id = 'platform'::text))
);
create index audit_logs_actor_idx on public.audit_logs using btree (actor_user_id, occurred_at DESC);
create index audit_logs_time_idx on public.audit_logs using btree (occurred_at DESC, id);
create index audit_logs_txid_idx on public.audit_logs using btree (db_txid);

create table public.platform_settings (
  key text not null,
  value jsonb not null,
  version integer not null default 1,
  updated_by uuid,
  updated_at timestamp with time zone not null default now(),
  constraint platform_settings_pkey PRIMARY KEY (key),
  constraint platform_settings_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES public.profiles(id) ON DELETE RESTRICT,
  constraint platform_settings_key_check CHECK ((btrim(key) <> ''::text)),
  constraint platform_settings_version_check CHECK ((version >= 1))
);

create table public.outbox_events (
  id uuid not null default gen_random_uuid(),
  aggregate_type text not null,
  aggregate_id text not null,
  event_type text not null,
  idempotency_key text not null,
  payload jsonb not null,
  occurred_at timestamp with time zone not null default now(),
  created_at timestamp with time zone not null default now(),
  published_at timestamp with time zone,
  status text not null default 'pending'::text,
  attempt_count integer not null default 0,
  next_attempt_at timestamp with time zone,
  last_error_code text,
  constraint outbox_events_aggregate_type_idempotency_key_key UNIQUE (aggregate_type, idempotency_key),
  constraint outbox_events_pkey PRIMARY KEY (id),
  constraint outbox_events_attempt_count_check CHECK ((attempt_count >= 0)),
  constraint outbox_events_check CHECK (((published_at IS NULL) OR (status = 'published'::text))),
  constraint outbox_events_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'published'::text, 'failed'::text])))
);
create index outbox_pending_idx on public.outbox_events using btree (next_attempt_at, created_at) WHERE (status <> 'published'::text);

create table public.background_jobs (
  id uuid not null default gen_random_uuid(),
  job_type text not null,
  payload jsonb not null,
  idempotency_key text not null,
  status text not null default 'queued'::text,
  scheduled_at timestamp with time zone not null default now(),
  attempt_count integer not null default 0,
  max_attempts integer not null,
  lease_owner text,
  lease_expires_at timestamp with time zone,
  last_error_code text,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now(),
  constraint background_jobs_job_type_idempotency_key_key UNIQUE (job_type, idempotency_key),
  constraint background_jobs_pkey PRIMARY KEY (id),
  constraint background_jobs_attempt_count_check CHECK ((attempt_count >= 0)),
  constraint background_jobs_check CHECK (((lease_owner IS NULL) = (lease_expires_at IS NULL))),
  constraint background_jobs_max_attempts_check CHECK ((max_attempts > 0)),
  constraint background_jobs_status_check CHECK ((status = ANY (ARRAY['queued'::text, 'leased'::text, 'succeeded'::text, 'dead'::text])))
);
create index jobs_lease_idx on public.background_jobs using btree (lease_expires_at) WHERE (status = 'leased'::text);
create index jobs_queued_idx on public.background_jobs using btree (scheduled_at, id) WHERE (status = 'queued'::text);

create table public.job_attempts (
  id uuid not null default gen_random_uuid(),
  job_id uuid not null,
  attempt_number integer not null,
  started_at timestamp with time zone not null default now(),
  finished_at timestamp with time zone,
  outcome text not null,
  error_code text,
  diagnostic_metadata jsonb not null default '{}'::jsonb,
  constraint job_attempts_job_id_attempt_number_key UNIQUE (job_id, attempt_number),
  constraint job_attempts_pkey PRIMARY KEY (id),
  constraint job_attempts_job_id_fkey FOREIGN KEY (job_id) REFERENCES public.background_jobs(id) ON DELETE RESTRICT,
  constraint job_attempts_attempt_number_check CHECK ((attempt_number > 0)),
  constraint job_attempts_check CHECK ((finished_at >= started_at)),
  constraint job_attempts_outcome_check CHECK ((outcome = ANY (ARRAY['running'::text, 'succeeded'::text, 'failed'::text, 'lease_expired'::text])))
);

create table public.dead_letter_jobs (
  id uuid not null default gen_random_uuid(),
  job_id uuid not null,
  dead_lettered_at timestamp with time zone not null default now(),
  reason_code text not null,
  reviewed_by uuid,
  reviewed_at timestamp with time zone,
  resolution text,
  constraint dead_letter_jobs_job_id_key UNIQUE (job_id),
  constraint dead_letter_jobs_pkey PRIMARY KEY (id),
  constraint dead_letter_jobs_job_id_fkey FOREIGN KEY (job_id) REFERENCES public.background_jobs(id) ON DELETE RESTRICT,
  constraint dead_letter_jobs_reviewed_by_fkey FOREIGN KEY (reviewed_by) REFERENCES public.profiles(id) ON DELETE RESTRICT,
  constraint dead_letter_jobs_check CHECK (((reviewed_at IS NULL) OR (reviewed_by IS NOT NULL)))
);
create index dead_letter_review_idx on public.dead_letter_jobs using btree (reviewed_at, dead_lettered_at);

create table public.privileged_factor_approvals (
  id uuid not null default gen_random_uuid(),
  user_id uuid not null,
  factor_id uuid not null,
  approved_by uuid,
  approved_at timestamp with time zone not null default now(),
  revoked_at timestamp with time zone,
  reason text not null,
  constraint privileged_factor_approvals_pkey PRIMARY KEY (id),
  constraint privileged_factor_approvals_approved_by_fkey FOREIGN KEY (approved_by) REFERENCES public.profiles(id) ON DELETE RESTRICT,
  constraint privileged_factor_approvals_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE RESTRICT
);
create unique index privileged_factor_approvals_active on public.privileged_factor_approvals using btree (user_id) WHERE (revoked_at IS NULL);
