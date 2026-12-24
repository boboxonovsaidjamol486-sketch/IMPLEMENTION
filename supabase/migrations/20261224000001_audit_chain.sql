-- HMAC-SHA-256 audit chain (TDOC-02 §15.3, approved 2026-12-24). The signing key never enters the database.

-- No password or login here: operators enable login per environment, outside version control.
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'wil_audit_writer') then create role wil_audit_writer nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'wil_audit_verifier') then create role wil_audit_verifier nologin; end if;
end $$;

-- No writer existed before this migration, so the table is empty in any real environment.
alter table public.audit_logs
  add column stream_id text not null constraint audit_logs_single_stream check (stream_id = 'platform'),
  add column sequence_no bigint not null check (sequence_no >= 1),
  add column algorithm text not null check (algorithm = 'HMAC-SHA-256'),
  add column key_version integer not null check (key_version >= 1),
  add column db_txid xid8 not null,
  add constraint audit_logs_stream_sequence unique (stream_id, sequence_no),
  add constraint audit_logs_hash_format check (record_hash ~ '^[0-9a-f]{64}$'),
  add constraint audit_logs_ms_precision check (occurred_at = date_trunc('milliseconds', occurred_at));
create index audit_logs_txid_idx on public.audit_logs (db_txid);

-- Sequence and linkage are enforced for every inserter. HMAC validity can only be checked by the verifier.
create function public.enforce_audit_chain() returns trigger language plpgsql security definer set search_path = '' as $$
declare head record;
begin
  perform pg_advisory_xact_lock(hashtextextended('wil:audit:' || new.stream_id, 0));
  select sequence_no, record_hash, key_version into head from public.audit_logs
    where stream_id = new.stream_id order by sequence_no desc limit 1;
  if new.sequence_no <> coalesce(head.sequence_no, 0) + 1 or new.previous_hash is distinct from head.record_hash then
    raise exception 'audit chain linkage violation';
  end if;
  if new.key_version < coalesce(head.key_version, 1) then raise exception 'audit key version cannot go backwards'; end if;
  new.db_txid := pg_current_xact_id(); -- never taken from the client
  return new;
end $$;
create trigger audit_chain before insert on public.audit_logs for each row execute function public.enforce_audit_chain();

revoke all on public.audit_logs from service_role;
grant select on public.audit_logs to service_role;
grant usage on schema public to wil_audit_writer, wil_audit_verifier;
grant select, insert on public.audit_logs to wil_audit_writer;
grant select on public.audit_logs to wil_audit_verifier;
create policy audit_writer_read on public.audit_logs for select to wil_audit_writer using (true);
create policy audit_writer_append on public.audit_logs for insert to wil_audit_writer with check (true);
create policy audit_verifier_read on public.audit_logs for select to wil_audit_verifier using (true);

-- Status and role changes must commit together with an audit record, or not at all (TDOC-02 §15.3 item 7).
create function public.require_audit_record() returns trigger language plpgsql security definer set search_path = '' as $$
declare target uuid;
begin
  if tg_table_name = 'profiles' then target := new.id; else target := new.user_id; end if;
  if not exists (select 1 from public.audit_logs
    where db_txid = pg_current_xact_id() and target_type = 'profile' and target_id = target::text) then
    raise exception 'change to % requires an audit record in the same transaction', tg_table_name;
  end if;
  return null;
end $$;
create constraint trigger profiles_status_audited after update of account_status on public.profiles
  deferrable initially deferred for each row when (old.account_status is distinct from new.account_status)
  execute function public.require_audit_record();
create constraint trigger user_roles_audited after insert or update on public.user_roles
  deferrable initially deferred for each row execute function public.require_audit_record();
create constraint trigger overrides_audited after insert or update on public.user_permission_overrides
  deferrable initially deferred for each row execute function public.require_audit_record();

-- Activation moves out of the auth.users trigger, which cannot sign, into the audited server transaction.
drop trigger on_auth_user_confirmed on auth.users;
create or replace function public.handle_auth_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(nullif(btrim(left(btrim(new.raw_user_meta_data ->> 'display_name'), 50)), ''), 'Member'))
  on conflict (id) do nothing;
  return new;
end $$;
drop function public.activate_profile(uuid);

/** True only if this call activated the account. The caller must append the audit record before committing. */
create function public.activate_account(target uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles p set account_status = 'ACTIVE'
  where p.id = target and p.account_status = 'PENDING_VERIFICATION'
    and exists (select 1 from auth.users u where u.id = target and u.email_confirmed_at is not null);
  if not found then return false; end if;
  insert into public.user_roles (user_id, role_id, reason)
  select target, r.id, 'email verified' from public.roles r where r.code = 'REGISTERED_USER'
  on conflict do nothing;
  return true;
end $$;

revoke execute on function public.activate_account(uuid), public.require_audit_record(), public.enforce_audit_chain()
  from public, anon, authenticated, service_role;
grant execute on function public.activate_account(uuid) to wil_audit_writer;
