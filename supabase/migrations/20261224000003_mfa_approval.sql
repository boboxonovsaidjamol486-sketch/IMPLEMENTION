-- Staged activation of privileged access. A verified TOTP factor proves only that whoever held the session
-- could add an authenticator. Owner and Admin permissions exist only in a live aal2 session opened with the
-- exact factor that was independently approved: by the Owner for an Admin, by an operator for the Owner.
-- The auth schema is Supabase's and is only read here.

create table public.privileged_factor_approvals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete restrict,
  factor_id uuid not null,
  approved_by uuid references public.profiles (id) on delete restrict, -- null means an operator
  approved_at timestamptz not null default now(),
  revoked_at timestamptz,
  reason text not null
);
create unique index privileged_factor_approvals_active on public.privileged_factor_approvals (user_id)
  where revoked_at is null;
alter table public.privileged_factor_approvals enable row level security;
revoke all on public.privileged_factor_approvals from public, anon, authenticated, service_role;
create constraint trigger approvals_audited after insert or update on public.privileged_factor_approvals
  deferrable initially deferred for each row execute function public.require_audit_record();

drop function public.assign_role(uuid, uuid, text, timestamptz, text);
drop function public.revoke_role(uuid, uuid, text);
drop function public.set_override(uuid, uuid, text, text, timestamptz, text);
drop function public.revoke_override(uuid, uuid, uuid);
drop function public.governance_account(uuid, uuid);
drop function public.governance_refusal(uuid, uuid);
drop function public.bootstrap_owner(uuid);

-- The person compares this with the approver over a trusted channel, which ties the approval to one factor.
create function public.factor_code(factor uuid) returns text language sql immutable set search_path = '' as $$
  select upper(substr(encode(sha256(convert_to(factor::text, 'UTF8')), 'hex'), 1, 10))
$$;

create function public.has_trusted_mfa(person uuid, session uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from auth.sessions s
    join public.privileged_factor_approvals a on a.user_id = s.user_id and a.factor_id = s.factor_id and a.revoked_at is null
    join auth.mfa_factors f on f.id = a.factor_id and f.user_id = s.user_id
      and f.status::text = 'verified' and f.factor_type::text = 'totp'
    where s.id = session and s.user_id = person and s.aal::text = 'aal2' and (s.not_after is null or s.not_after > now()))
$$;

-- A code was checked in this session moments ago. This bounds "a code entered for this action"; it is not the
-- freshness window that TDOC-03 leaves open.
create function public.has_fresh_code(session uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from auth.mfa_amr_claims c
    where c.session_id = session and c.authentication_method = 'totp' and c.updated_at > now() - interval '2 minutes')
$$;

-- Permissions beyond what a non-privileged role can hold.
create function public.is_elevated(permission_code text) returns boolean language sql stable set search_path = '' as $$
  select not exists (select 1 from public.role_permissions rp
    join public.roles r on r.id = rp.role_id join public.permissions p on p.id = rp.permission_id
    where p.code = permission_code and r.code in ('MODERATOR', 'CONTENT_EDITOR', 'REGISTERED_USER'))
$$;

create or replace function public.my_authorization_context() returns jsonb
language sql stable security definer set search_path = '' as $$
  with me as (select id, account_status, display_name from public.profiles where id = auth.uid()),
  active_roles as (
    select r.id, r.code from public.user_roles ur join public.roles r on r.id = ur.role_id join me on me.id = ur.user_id
    where ur.revoked_at is null and (ur.expires_at is null or ur.expires_at > now())),
  state as (
    select coalesce(public.has_trusted_mfa(me.id, nullif(auth.jwt() ->> 'session_id', '')::uuid), false) as trusted,
      exists (select 1 from active_roles where code in ('OWNER', 'ADMIN')) as privileged
    from me)
  select jsonb_build_object(
    'userId', me.id,
    'displayName', me.display_name,
    'status', me.account_status,
    'trustedMfa', state.trusted,
    'roles', coalesce((select jsonb_agg(code order by code) from active_roles), '[]'),
    'roleGrants', coalesce((select jsonb_agg(distinct jsonb_build_object('role', ar.code, 'permission', p.code))
      from active_roles ar join public.role_permissions rp on rp.role_id = ar.id
      join public.permissions p on p.id = rp.permission_id
      where state.trusted or ar.code not in ('OWNER', 'ADMIN')), '[]'),
    -- DENY always applies. An elevated ALLOW needs a privileged role and trusted MFA.
    'overrides', coalesce((select jsonb_agg(jsonb_build_object('permission', p.code, 'effect', o.effect))
      from public.user_permission_overrides o join public.permissions p on p.id = o.permission_id
      where o.user_id = me.id and o.revoked_at is null and (o.expires_at is null or o.expires_at > now())
        and (o.effect = 'DENY' or not public.is_elevated(p.code) or (state.trusted and state.privileged))), '[]'))
  from me cross join state
$$;

create function public.is_active_owner(person uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = person and p.account_status = 'ACTIVE')
    and public.active_role_codes(person) ? 'OWNER'
$$;

create function public.governance_refusal(actor uuid, session uuid, target uuid) returns text
language sql stable security definer set search_path = '' as $$
  select case
    when not public.is_active_owner(actor) then 'not_owner'
    when not public.has_trusted_mfa(actor, session) then 'mfa_not_trusted'
    when not public.has_fresh_code(session) then 'verification_required'
    when target = actor then 'self_change'
    when not exists (select 1 from public.profiles where id = target) then 'target_not_eligible'
    -- Any unrevoked Owner row protects the account, expired or not.
    when exists (select 1 from public.user_roles ur join public.roles r on r.id = ur.role_id
      where ur.user_id = target and r.code = 'OWNER' and ur.revoked_at is null) then 'target_is_owner'
  end
$$;

create function public.revoke_approvals(target uuid) returns void language sql security definer set search_path = '' as $$
  update public.privileged_factor_approvals set revoked_at = now() where user_id = target and revoked_at is null
$$;

create function public.assign_role(actor uuid, session uuid, target uuid, role_code text, expires timestamptz, why text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare refusal text := public.governance_refusal(actor, session, target); before jsonb; role uuid;
begin
  if refusal is not null then return jsonb_build_object('result', refusal); end if;
  if role_code not in ('ADMIN', 'MODERATOR', 'CONTENT_EDITOR') then return jsonb_build_object('result', 'role_not_assignable'); end if;
  if not exists (select 1 from public.profiles where id = target and account_status = 'ACTIVE') then
    return jsonb_build_object('result', 'target_not_eligible');
  end if;
  if expires <= now() then return jsonb_build_object('result', 'bad_expiry'); end if;
  select id into role from public.roles where code = role_code;
  if exists (select 1 from public.user_roles where user_id = target and role_id = role and revoked_at is null
    and (expires_at is null or expires_at > now())) then
    return jsonb_build_object('result', 'already_assigned');
  end if;
  before := public.active_role_codes(target);
  update public.user_roles set revoked_at = now(), revoked_by = actor where user_id = target and role_id = role and revoked_at is null;
  insert into public.user_roles (user_id, role_id, granted_by, expires_at, reason) values (target, role, actor, expires, why);
  -- A new Admin assignment always starts pending, whatever was approved before.
  if role_code = 'ADMIN' then perform public.revoke_approvals(target); end if;
  return jsonb_build_object('result', 'ok', 'before', before, 'after', public.active_role_codes(target));
end $$;

create function public.revoke_role(actor uuid, session uuid, target uuid, role_code text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare refusal text := public.governance_refusal(actor, session, target); before jsonb;
begin
  if refusal is not null then return jsonb_build_object('result', refusal); end if;
  if role_code not in ('ADMIN', 'MODERATOR', 'CONTENT_EDITOR') then return jsonb_build_object('result', 'role_not_assignable'); end if;
  before := public.active_role_codes(target);
  update public.user_roles ur set revoked_at = now(), revoked_by = actor from public.roles r
    where r.id = ur.role_id and r.code = role_code and ur.user_id = target and ur.revoked_at is null;
  if not found then return jsonb_build_object('result', 'not_assigned'); end if;
  if role_code = 'ADMIN' then perform public.revoke_approvals(target); end if;
  return jsonb_build_object('result', 'ok', 'before', before, 'after', public.active_role_codes(target));
end $$;

create function public.set_override(actor uuid, session uuid, target uuid, permission_code text, new_effect text,
  expires timestamptz, why text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare refusal text := public.governance_refusal(actor, session, target); permission uuid;
begin
  if refusal is not null then return jsonb_build_object('result', refusal); end if;
  select id into permission from public.permissions where code = permission_code;
  if permission is null then return jsonb_build_object('result', 'unknown_permission'); end if;
  if new_effect = 'ALLOW' and permission_code in ('roles.assign','roles.modify','roles.revoke','permissions.grant','permissions.revoke') then
    return jsonb_build_object('result', 'owner_only');
  end if;
  if new_effect = 'ALLOW' and public.is_elevated(permission_code) and not public.active_role_codes(target) ? 'ADMIN' then
    return jsonb_build_object('result', 'admin_role_required');
  end if;
  if expires <= now() then return jsonb_build_object('result', 'bad_expiry'); end if;
  -- Only a previous override with the same effect is replaced, so adding ALLOW never lifts a DENY.
  update public.user_permission_overrides set revoked_at = now()
    where user_id = target and permission_id = permission and effect = new_effect::public.override_effect and revoked_at is null;
  insert into public.user_permission_overrides (user_id, permission_id, effect, granted_by, expires_at, reason)
    values (target, permission, new_effect::public.override_effect, actor, expires, why);
  return jsonb_build_object('result', 'ok');
end $$;

create function public.revoke_override(actor uuid, session uuid, target uuid, override_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare refusal text := public.governance_refusal(actor, session, target); gone record;
begin
  if refusal is not null then return jsonb_build_object('result', refusal); end if;
  update public.user_permission_overrides o set revoked_at = now() from public.permissions p
    where o.id = override_id and o.user_id = target and o.revoked_at is null and p.id = o.permission_id
    returning p.code, o.effect into gone;
  if not found then return jsonb_build_object('result', 'not_assigned'); end if;
  return jsonb_build_object('result', 'ok', 'permission', gone.code, 'effect', gone.effect);
end $$;

-- The verified authenticator of `target` whose code matches, if any.
create function public.matching_factor(target uuid, code text) returns uuid
language sql stable security definer set search_path = '' as $$
  select id from auth.mfa_factors where user_id = target and status::text = 'verified' and factor_type::text = 'totp'
    and public.factor_code(id) = upper(code) limit 1
$$;

create function public.approve_factor(actor uuid, session uuid, target uuid, confirmation text, why text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare refusal text := public.governance_refusal(actor, session, target); factor uuid;
begin
  if refusal is not null then return jsonb_build_object('result', refusal); end if;
  if not public.active_role_codes(target) ? 'ADMIN'
    or not exists (select 1 from public.profiles where id = target and account_status = 'ACTIVE') then
    return jsonb_build_object('result', 'target_not_eligible');
  end if;
  factor := public.matching_factor(target, confirmation);
  if factor is null then return jsonb_build_object('result', 'code_mismatch'); end if;
  perform public.revoke_approvals(target);
  insert into public.privileged_factor_approvals (user_id, factor_id, approved_by, reason) values (target, factor, actor, why);
  return jsonb_build_object('result', 'ok', 'factorId', factor);
end $$;

create function public.bootstrap_owner(target uuid, confirmation text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare before jsonb; factor uuid;
begin
  perform pg_advisory_xact_lock(hashtextextended('wil:owner', 0));
  if exists (select 1 from public.user_roles ur join public.roles r on r.id = ur.role_id where r.code = 'OWNER') then
    return jsonb_build_object('result', 'owner_exists');
  end if;
  if not exists (select 1 from public.profiles p join auth.users u on u.id = p.id
    where p.id = target and p.account_status = 'ACTIVE' and u.email_confirmed_at is not null) then
    return jsonb_build_object('result', 'target_not_eligible');
  end if;
  if not exists (select 1 from auth.mfa_factors where user_id = target and status::text = 'verified' and factor_type::text = 'totp') then
    return jsonb_build_object('result', 'mfa_required');
  end if;
  factor := public.matching_factor(target, confirmation);
  if factor is null then return jsonb_build_object('result', 'code_mismatch'); end if;
  before := public.active_role_codes(target);
  insert into public.user_roles (user_id, role_id, reason) select target, id, 'owner bootstrap' from public.roles where code = 'OWNER';
  insert into public.privileged_factor_approvals (user_id, factor_id, reason) values (target, factor, 'owner bootstrap');
  return jsonb_build_object('result', 'ok', 'before', before, 'after', public.active_role_codes(target));
end $$;

-- Owner recovery after a replaced or lost authenticator. Operator connection only.
create function public.approve_owner_factor(target uuid, confirmation text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare factor uuid;
begin
  perform pg_advisory_xact_lock(hashtextextended('wil:owner', 0));
  if not public.is_active_owner(target) then return jsonb_build_object('result', 'not_owner'); end if;
  factor := public.matching_factor(target, confirmation);
  if factor is null then return jsonb_build_object('result', 'code_mismatch'); end if;
  perform public.revoke_approvals(target);
  insert into public.privileged_factor_approvals (user_id, factor_id, reason) values (target, factor, 'operator approval');
  return jsonb_build_object('result', 'ok', 'factorId', factor);
end $$;

create function public.governance_account(actor uuid, session uuid, target uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', p.id, 'displayName', p.display_name, 'status', p.account_status,
    'roles', public.active_role_codes(p.id),
    'mfaApproved', exists (select 1 from public.privileged_factor_approvals a join auth.mfa_factors f on f.id = a.factor_id
      where a.user_id = p.id and a.revoked_at is null and f.status::text = 'verified'),
    'overrides', coalesce((select jsonb_agg(jsonb_build_object('id', o.id, 'permission', pm.code, 'effect', o.effect) order by pm.code)
      from public.user_permission_overrides o join public.permissions pm on pm.id = o.permission_id
      where o.user_id = p.id and o.revoked_at is null and (o.expires_at is null or o.expires_at > now())), '[]'))
  from public.profiles p
  where p.id = target and public.is_active_owner(actor) and public.has_trusted_mfa(actor, session)
$$;

revoke execute on function public.factor_code(uuid), public.has_trusted_mfa(uuid, uuid), public.has_fresh_code(uuid),
  public.is_elevated(text), public.is_active_owner(uuid), public.governance_refusal(uuid, uuid, uuid),
  public.revoke_approvals(uuid), public.assign_role(uuid, uuid, uuid, text, timestamptz, text),
  public.revoke_role(uuid, uuid, uuid, text), public.set_override(uuid, uuid, uuid, text, text, timestamptz, text),
  public.revoke_override(uuid, uuid, uuid, uuid), public.matching_factor(uuid, text),
  public.approve_factor(uuid, uuid, uuid, text, text), public.bootstrap_owner(uuid, text),
  public.approve_owner_factor(uuid, text), public.governance_account(uuid, uuid, uuid)
  from public, anon, authenticated, service_role;
grant execute on function public.bootstrap_owner(uuid, text), public.approve_owner_factor(uuid, text) to wil_owner_bootstrap;
grant execute on function public.assign_role(uuid, uuid, uuid, text, timestamptz, text),
  public.revoke_role(uuid, uuid, uuid, text), public.set_override(uuid, uuid, uuid, text, text, timestamptz, text),
  public.revoke_override(uuid, uuid, uuid, uuid), public.approve_factor(uuid, uuid, uuid, text, text),
  public.governance_account(uuid, uuid, uuid) to wil_audit_writer;
