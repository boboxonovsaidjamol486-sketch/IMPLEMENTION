-- M1-SEQ-04. Triggers (TDOC-02 §18.5) and the rules they enforce.

create function public.touch_updated_at() returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- Sign-up: a pending profile. Nothing from user metadata can grant a role or status.
create function public.handle_auth_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_name text;
begin
  v_name := btrim(left(btrim(coalesce(new.raw_user_meta_data ->> 'display_name', '')), 50));
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(nullif(v_name, ''), 'Member'));
  return new;
end $$;

-- New profiles start pending; status_before_deletion is set here and never by the caller.
create function public.enforce_deletion_return() returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    if new.account_status <> 'PENDING_VERIFICATION' or new.status_before_deletion is not null then
      raise exception 'a new profile must start as PENDING_VERIFICATION' using errcode = 'check_violation';
    end if;
    return new;
  end if;

  if old.account_status in ('DELETION_REQUESTED', 'DELETION_SCHEDULED')
     and new.account_status not in ('DELETION_REQUESTED', 'DELETION_SCHEDULED', 'DELETED_ANONYMIZED') then
    if new.account_status is distinct from old.status_before_deletion then
      raise exception 'a cancelled deletion returns only to the previous status' using errcode = 'check_violation';
    end if;
    new.deletion_requested_at := null;
    new.deletion_scheduled_at := null;
    new.status_before_deletion := null;
  elsif new.account_status = 'DELETION_REQUESTED' and old.account_status <> 'DELETION_REQUESTED' then
    new.status_before_deletion := old.account_status;
  elsif new.account_status in ('DELETION_REQUESTED', 'DELETION_SCHEDULED') then
    new.status_before_deletion := old.status_before_deletion;
  else
    new.status_before_deletion := null;
  end if;
  return new;
end $$;

-- TDOC-03 §4.3 transition matrix and the Owner invariant (§13.3).
create function public.enforce_account_transition() returns trigger
language plpgsql security definer set search_path = '' as $$
declare f text := old.account_status::text; t text := new.account_status::text; ok boolean;
begin
  if f = t then
    return new;
  end if;
  ok := case f
    when 'PENDING_VERIFICATION' then t = 'ACTIVE'
    when 'ACTIVE' then t in ('RESTRICTED', 'SUSPENDED', 'BANNED', 'DELETION_REQUESTED')
    when 'RESTRICTED' then t in ('ACTIVE', 'SUSPENDED', 'BANNED', 'DELETION_REQUESTED')
    when 'SUSPENDED' then t in ('ACTIVE', 'BANNED', 'DELETION_REQUESTED')
    when 'BANNED' then t in ('ACTIVE', 'DELETION_REQUESTED')
    -- Returns from deletion are checked against status_before_deletion by enforce_deletion_return.
    when 'DELETION_REQUESTED' then t = 'DELETION_SCHEDULED' or t = old.status_before_deletion::text
    when 'DELETION_SCHEDULED' then t = 'DELETED_ANONYMIZED' or t = old.status_before_deletion::text
    else false
  end;
  if not coalesce(ok, false) then
    raise exception 'account transition % -> % is not allowed', f, t using errcode = 'check_violation';
  end if;
  if t <> 'ACTIVE' and exists (
    select 1 from public.user_roles ur join public.roles r on r.id = ur.role_id
    where ur.user_id = old.id and r.code = 'OWNER' and ur.revoked_at is null
  ) then
    raise exception 'the Owner account cannot be restricted, suspended, banned or deleted' using errcode = 'check_violation';
  end if;
  return new;
end $$;

create function public.single_owner() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.roles where id = new.role_id and code = 'OWNER') then
    perform pg_advisory_xact_lock(hashtext('wil.single_owner'));
    if new.expires_at is not null or new.revoked_at is not null then
      raise exception 'the Owner role cannot expire or be created revoked' using errcode = 'check_violation';
    end if;
    if exists (select 1 from public.user_roles where role_id = new.role_id and revoked_at is null) then
      raise exception 'there is already an Owner' using errcode = 'unique_violation';
    end if;
  end if;
  return new;
end $$;

create function public.protect_owner_role() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_owner uuid;
begin
  select id into v_owner from public.roles where code = 'OWNER';
  if tg_op = 'DELETE' then
    if old.role_id = v_owner then
      raise exception 'the Owner role cannot be removed' using errcode = 'check_violation';
    end if;
    return old;
  end if;
  if (old.role_id = v_owner or new.role_id = v_owner)
     and (new.user_id, new.role_id, new.expires_at, new.revoked_at)
         is distinct from (old.user_id, old.role_id, old.expires_at, old.revoked_at) then
    raise exception 'the Owner role cannot be changed' using errcode = 'check_violation';
  end if;
  return new;
end $$;

create function public.protect_owner_override() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.effect = 'DENY' and new.revoked_at is null and exists (
    select 1 from public.user_roles ur join public.roles r on r.id = ur.role_id
    where ur.user_id = new.user_id and r.code = 'OWNER' and ur.revoked_at is null
  ) then
    raise exception 'a DENY override cannot target the Owner' using errcode = 'check_violation';
  end if;
  return new;
end $$;

create function public.reject_change() returns trigger language plpgsql set search_path = '' as $$
begin
  raise exception 'audit records are append-only' using errcode = 'insufficient_privilege';
end $$;

-- Structural chain rules only. The HMAC is computed and verified by the application (M1-SEQ-05).
create function public.enforce_audit_chain() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_last record;
begin
  perform pg_advisory_xact_lock(hashtext('wil.audit.' || new.stream_id));
  select sequence_no, record_hash, key_version into v_last
  from public.audit_logs where stream_id = new.stream_id order by sequence_no desc limit 1;
  if new.sequence_no <> coalesce(v_last.sequence_no, 0) + 1
     or new.previous_hash is distinct from v_last.record_hash
     or new.key_version < coalesce(v_last.key_version, 1) then
    raise exception 'audit record does not extend the chain' using errcode = 'check_violation';
  end if;
  new.db_txid := pg_current_xact_id();
  return new;
end $$;

-- A protected change cannot commit unless this transaction also wrote an audit record.
create function public.require_audit_record() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.audit_logs where db_txid = pg_current_xact_id()) then
    raise exception 'this change requires an audit record in the same transaction' using errcode = 'check_violation';
  end if;
  return null;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_auth_user();
create trigger profiles_deletion_return before insert or update on public.profiles
  for each row execute function public.enforce_deletion_return();
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();
create trigger profiles_transition before update on public.profiles
  for each row execute function public.enforce_account_transition();
create trigger jobs_touch before update on public.background_jobs
  for each row execute function public.touch_updated_at();
create trigger user_roles_single_owner before insert on public.user_roles
  for each row execute function public.single_owner();
create trigger user_roles_protect_owner before delete or update on public.user_roles
  for each row execute function public.protect_owner_role();
create trigger overrides_protect_owner before insert or update on public.user_permission_overrides
  for each row execute function public.protect_owner_override();
create trigger audit_chain before insert on public.audit_logs
  for each row execute function public.enforce_audit_chain();
create trigger audit_no_change before update or delete on public.audit_logs
  for each row execute function public.reject_change();
create trigger audit_no_truncate before truncate on public.audit_logs
  for each statement execute function public.reject_change();

create constraint trigger profiles_status_audited after update of account_status on public.profiles
  deferrable initially deferred for each row
  when (old.account_status is distinct from new.account_status)
  execute function public.require_audit_record();
create constraint trigger user_roles_audited after insert or update on public.user_roles
  deferrable initially deferred for each row execute function public.require_audit_record();
create constraint trigger overrides_audited after insert or update on public.user_permission_overrides
  deferrable initially deferred for each row execute function public.require_audit_record();
create constraint trigger approvals_audited after insert or update on public.privileged_factor_approvals
  deferrable initially deferred for each row execute function public.require_audit_record();

revoke all on all functions in schema public from public, anon, authenticated, service_role;
