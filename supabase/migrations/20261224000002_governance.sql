-- Audited Owner bootstrap and Owner-only role governance. The audit triggers from 0001 of this day
-- already reject any of these writes that lack an audit record in the same transaction.

do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'wil_owner_bootstrap') then create role wil_owner_bootstrap nologin; end if;
end $$;
grant usage on schema public to wil_owner_bootstrap;
grant select, insert on public.audit_logs to wil_owner_bootstrap;
create policy audit_bootstrap_read on public.audit_logs for select to wil_owner_bootstrap using (true);
create policy audit_bootstrap_append on public.audit_logs for insert to wil_owner_bootstrap with check (true);

-- At most one Owner, ever, through ordinary writes. Succession is a separate procedure that does not exist yet.
create function public.single_owner() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.roles where id = new.role_id and code = 'OWNER') then
    perform pg_advisory_xact_lock(hashtextextended('wil:owner', 0));
    if exists (select 1 from public.user_roles ur join public.roles r on r.id = ur.role_id where r.code = 'OWNER') then
      raise exception 'an Owner assignment already exists';
    end if;
  end if;
  return new;
end $$;
create trigger user_roles_single_owner before insert on public.user_roles for each row execute function public.single_owner();

create function public.active_role_codes(target uuid) returns jsonb language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(r.code order by r.code), '[]') from public.user_roles ur join public.roles r on r.id = ur.role_id
  where ur.user_id = target and ur.revoked_at is null and (ur.expires_at is null or ur.expires_at > now())
$$;

create function public.find_account_id(target_email text) returns uuid language sql stable security definer set search_path = '' as $$
  select p.id from auth.users u join public.profiles p on p.id = u.id where lower(u.email) = lower(target_email) limit 1
$$;

create function public.bootstrap_owner(target uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare before jsonb;
begin
  perform pg_advisory_xact_lock(hashtextextended('wil:owner', 0));
  if exists (select 1 from public.user_roles ur join public.roles r on r.id = ur.role_id where r.code = 'OWNER') then
    return jsonb_build_object('result', 'owner_exists');
  end if;
  if not exists (select 1 from public.profiles p join auth.users u on u.id = p.id
    where p.id = target and p.account_status = 'ACTIVE' and u.email_confirmed_at is not null) then
    return jsonb_build_object('result', 'target_not_eligible');
  end if;
  before := public.active_role_codes(target);
  insert into public.user_roles (user_id, role_id, reason) select target, id, 'owner bootstrap' from public.roles where code = 'OWNER';
  return jsonb_build_object('result', 'ok', 'before', before, 'after', public.active_role_codes(target));
end $$;

-- The web server passes the actor it authenticated. These functions re-check that the actor is an active Owner.
create function public.governance_refusal(actor uuid, target uuid) returns text language sql stable security definer set search_path = '' as $$
  select case
    when not exists (select 1 from public.profiles p join public.user_roles ur on ur.user_id = p.id join public.roles r on r.id = ur.role_id
      where p.id = actor and p.account_status = 'ACTIVE' and r.code = 'OWNER' and ur.revoked_at is null) then 'not_owner'
    when target = actor then 'self_change'
    when not exists (select 1 from public.profiles where id = target) then 'target_not_eligible'
    when public.active_role_codes(target) ? 'OWNER' then 'target_is_owner'
  end
$$;

create function public.assign_role(actor uuid, target uuid, role_code text, expires timestamptz, why text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare refusal text := public.governance_refusal(actor, target); before jsonb; role uuid;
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
  return jsonb_build_object('result', 'ok', 'before', before, 'after', public.active_role_codes(target));
end $$;

create function public.revoke_role(actor uuid, target uuid, role_code text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare refusal text := public.governance_refusal(actor, target); before jsonb;
begin
  if refusal is not null then return jsonb_build_object('result', refusal); end if;
  if role_code not in ('ADMIN', 'MODERATOR', 'CONTENT_EDITOR') then return jsonb_build_object('result', 'role_not_assignable'); end if;
  before := public.active_role_codes(target);
  update public.user_roles ur set revoked_at = now(), revoked_by = actor from public.roles r
    where r.id = ur.role_id and r.code = role_code and ur.user_id = target and ur.revoked_at is null;
  if not found then return jsonb_build_object('result', 'not_assigned'); end if;
  return jsonb_build_object('result', 'ok', 'before', before, 'after', public.active_role_codes(target));
end $$;

create function public.set_override(actor uuid, target uuid, permission_code text, new_effect text, expires timestamptz, why text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare refusal text := public.governance_refusal(actor, target); permission uuid;
begin
  if refusal is not null then return jsonb_build_object('result', refusal); end if;
  select id into permission from public.permissions where code = permission_code;
  if permission is null then return jsonb_build_object('result', 'unknown_permission'); end if;
  if new_effect = 'ALLOW' and permission_code in ('roles.assign','roles.modify','roles.revoke','permissions.grant','permissions.revoke') then
    return jsonb_build_object('result', 'owner_only');
  end if;
  if expires <= now() then return jsonb_build_object('result', 'bad_expiry'); end if;
  -- Only a previous override with the same effect is replaced, so adding ALLOW never lifts a DENY.
  update public.user_permission_overrides set revoked_at = now()
    where user_id = target and permission_id = permission and effect = new_effect::public.override_effect and revoked_at is null;
  insert into public.user_permission_overrides (user_id, permission_id, effect, granted_by, expires_at, reason)
    values (target, permission, new_effect::public.override_effect, actor, expires, why);
  return jsonb_build_object('result', 'ok');
end $$;

create function public.revoke_override(actor uuid, target uuid, override_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare refusal text := public.governance_refusal(actor, target); gone record;
begin
  if refusal is not null then return jsonb_build_object('result', refusal); end if;
  update public.user_permission_overrides o set revoked_at = now() from public.permissions p
    where o.id = override_id and o.user_id = target and o.revoked_at is null and p.id = o.permission_id
    returning p.code, o.effect into gone;
  if not found then return jsonb_build_object('result', 'not_assigned'); end if;
  return jsonb_build_object('result', 'ok', 'permission', gone.code, 'effect', gone.effect);
end $$;

create function public.governance_account(actor uuid, target uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', p.id, 'displayName', p.display_name, 'status', p.account_status,
    'roles', public.active_role_codes(p.id),
    'overrides', coalesce((select jsonb_agg(jsonb_build_object('id', o.id, 'permission', pm.code, 'effect', o.effect) order by pm.code)
      from public.user_permission_overrides o join public.permissions pm on pm.id = o.permission_id
      where o.user_id = p.id and o.revoked_at is null and (o.expires_at is null or o.expires_at > now())), '[]'))
  from public.profiles p where p.id = target and public.governance_refusal(actor, target) is distinct from 'not_owner'
$$;

revoke execute on function public.single_owner(), public.active_role_codes(uuid), public.find_account_id(text),
  public.bootstrap_owner(uuid), public.governance_refusal(uuid, uuid), public.assign_role(uuid, uuid, text, timestamptz, text),
  public.revoke_role(uuid, uuid, text), public.set_override(uuid, uuid, text, text, timestamptz, text),
  public.revoke_override(uuid, uuid, uuid), public.governance_account(uuid, uuid)
  from public, anon, authenticated, service_role;
grant execute on function public.find_account_id(text) to wil_audit_writer, wil_owner_bootstrap;
grant execute on function public.bootstrap_owner(uuid) to wil_owner_bootstrap;
grant execute on function public.assign_role(uuid, uuid, text, timestamptz, text), public.revoke_role(uuid, uuid, text),
  public.set_override(uuid, uuid, text, text, timestamptz, text), public.revoke_override(uuid, uuid, uuid),
  public.governance_account(uuid, uuid) to wil_audit_writer;
