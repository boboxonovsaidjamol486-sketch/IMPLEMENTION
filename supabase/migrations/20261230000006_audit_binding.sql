-- M1-SEQ-05 exit verification (register §26). Migration 5 matched a record by account and action
-- family only. A record must now state the change it accompanies, and history rows cannot be removed.

-- True when this transaction wrote a successful record about the account that satisfies the filters.
create function public.has_audit_record(
  p_target uuid, p_actions text[], p_previous jsonb, p_next jsonb, p_metadata jsonb
) returns boolean language sql security definer set search_path = '' as $$
  select exists (
    select 1 from public.audit_logs a
    where a.db_txid = pg_current_xact_id() and a.outcome = 'SUCCESS' and a.target_type = 'profile'
      and a.target_id = p_target::text and a.action = any (p_actions)
      and (p_previous is null or a.previous_value @> p_previous)
      and (p_next is null or a.new_value @> p_next)
      and (p_metadata is null or a.metadata @> p_metadata)
  )
$$;

-- Records hold millisecond times, so a finer expiry never matches (fail closed).
create function public.audit_expiry_matches(
  p_target uuid, p_action text, p_next jsonb, p_expires timestamptz
) returns boolean language sql security definer set search_path = '' as $$
  select exists (
    select 1 from public.audit_logs a
    where a.db_txid = pg_current_xact_id() and a.outcome = 'SUCCESS' and a.target_type = 'profile'
      and a.target_id = p_target::text and a.action = p_action and a.new_value @> p_next
      and (a.new_value ->> 'expires_at')::timestamptz is not distinct from p_expires
  )
$$;

create or replace function public.require_audit_record() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_ok boolean := false; v_role text; v_permission text; v_pair jsonb;
begin
  if tg_table_name = 'profiles' then
    -- Activation is the only status change with a defined event (TDOC-12 §21.4). Others are refused.
    v_ok := old.account_status = 'PENDING_VERIFICATION' and new.account_status = 'ACTIVE'
      and public.has_audit_record(new.id, array['account.activated'],
        jsonb_build_object('account_status', old.account_status),
        jsonb_build_object('account_status', new.account_status), null);

  elsif tg_table_name = 'user_roles' then
    select code into v_role from public.roles where id = new.role_id;
    v_pair := jsonb_build_object('role', v_role);
    if new.revoked_at is not null and (tg_op = 'INSERT' or old.revoked_at is null) then
      v_ok := public.has_audit_record(new.user_id, array['role.revoked'], v_pair, null, null)
        or (public.audit_expiry_matches(new.user_id, 'role.assigned', v_pair, (
              select expires_at from public.user_roles
              where user_id = new.user_id and role_id = new.role_id and revoked_at is null))
            and exists (select 1 from public.user_roles
              where user_id = new.user_id and role_id = new.role_id and revoked_at is null));
    else
      v_ok := public.audit_expiry_matches(new.user_id, 'role.assigned', v_pair, new.expires_at)
        or (new.expires_at is null and v_role = 'REGISTERED_USER'
            and public.has_audit_record(new.user_id, array['account.activated'], null, v_pair, null))
        or (new.expires_at is null and v_role = 'OWNER'
            and public.has_audit_record(new.user_id, array['owner.bootstrapped'], null, v_pair, null));
    end if;

  elsif tg_table_name = 'user_permission_overrides' then
    select code into v_permission from public.permissions where id = new.permission_id;
    v_pair := jsonb_build_object('permission', v_permission, 'effect', new.effect);
    if new.revoked_at is not null and (tg_op = 'INSERT' or old.revoked_at is null) then
      -- Either an explicit revocation, or a replacement by a live override of the same kind.
      v_ok := public.has_audit_record(new.user_id, array['permission.override_revoked'], v_pair, null, null)
        or exists (select 1 from public.user_permission_overrides o
             where o.user_id = new.user_id and o.permission_id = new.permission_id
               and o.effect = new.effect and o.revoked_at is null
               and public.audit_expiry_matches(o.user_id, 'permission.override_set', v_pair, o.expires_at));
    else
      v_ok := public.audit_expiry_matches(new.user_id, 'permission.override_set', v_pair, new.expires_at);
    end if;

  else
    if new.revoked_at is null then
      v_ok := public.has_audit_record(new.user_id,
        array['mfa.factor_approved', 'owner.mfa_approved', 'owner.bootstrapped'],
        null, null, jsonb_build_object('factor_id', new.factor_id));
    else
      -- Revoked by an ADMIN role change, by disabling that factor, or by approving a replacement.
      v_ok := public.has_audit_record(new.user_id, array['role.assigned'], null, '{"role":"ADMIN"}', null)
        or public.has_audit_record(new.user_id, array['role.revoked'], '{"role":"ADMIN"}', null, null)
        or public.has_audit_record(new.user_id, array['mfa.disable_authorized'], null, null,
             jsonb_build_object('factor_id', new.factor_id))
        or exists (select 1 from public.privileged_factor_approvals p
             where p.user_id = new.user_id and p.revoked_at is null
               and public.has_audit_record(p.user_id,
                 array['mfa.factor_approved', 'owner.mfa_approved'],
                 null, null, jsonb_build_object('factor_id', p.factor_id)));
    end if;
  end if;

  if not coalesce(v_ok, false) then
    raise exception 'this change requires a matching audit record in the same transaction'
      using errcode = 'check_violation';
  end if;
  return null;
end $$;

-- History rows are revoked, never removed, and what they describe cannot be rewritten.
create function public.reject_history_removal() returns trigger
language plpgsql set search_path = '' as $$
begin
  raise exception 'access history rows cannot be deleted; revoke them instead'
    using errcode = 'insufficient_privilege';
end $$;

create function public.keep_history_identity() returns trigger
language plpgsql set search_path = '' as $$
declare o jsonb := to_jsonb(old); n jsonb := to_jsonb(new); k text;
begin
  foreach k in array tg_argv loop
    if o -> k is distinct from n -> k then
      raise exception 'column % of an access history row cannot change', k using errcode = 'check_violation';
    end if;
  end loop;
  if old.revoked_at is not null and new.revoked_at is distinct from old.revoked_at then
    raise exception 'a revocation cannot be undone or rewritten' using errcode = 'check_violation';
  end if;
  return new;
end $$;

create trigger user_roles_no_delete before delete on public.user_roles
  for each row execute function public.reject_history_removal();
create trigger overrides_no_delete before delete on public.user_permission_overrides
  for each row execute function public.reject_history_removal();
create trigger approvals_no_delete before delete on public.privileged_factor_approvals
  for each row execute function public.reject_history_removal();
create trigger user_roles_no_truncate before truncate on public.user_roles
  for each statement execute function public.reject_history_removal();
create trigger overrides_no_truncate before truncate on public.user_permission_overrides
  for each statement execute function public.reject_history_removal();
create trigger approvals_no_truncate before truncate on public.privileged_factor_approvals
  for each statement execute function public.reject_history_removal();

create trigger user_roles_identity before update on public.user_roles
  for each row execute function public.keep_history_identity('user_id', 'role_id');
create trigger overrides_identity before update on public.user_permission_overrides
  for each row execute function public.keep_history_identity('user_id', 'permission_id', 'effect');
create trigger approvals_identity before update on public.privileged_factor_approvals
  for each row execute function public.keep_history_identity('user_id', 'factor_id');

revoke all on all functions in schema public from public, anon, authenticated, service_role;
