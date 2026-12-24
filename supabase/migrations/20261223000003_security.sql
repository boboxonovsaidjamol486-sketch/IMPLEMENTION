-- Deny by default. Supabase grants broad table privileges to API roles, so remove them first.
do $$
declare t text;
begin
  foreach t in array array['profiles','roles','permissions','role_permissions','user_roles','user_permission_overrides',
    'audit_logs','platform_settings','outbox_events','background_jobs','job_attempts','dead_letter_jobs'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on table public.%I from public, anon, authenticated', t);
  end loop;
end $$;

-- The only direct client access in this stage: own profile. Staff policies (TDOC-02 §16.5) are not yet written.
grant select on public.profiles to authenticated;
grant update (username, display_name) on public.profiles to authenticated;
create policy profiles_select_own on public.profiles for select to authenticated
  using (id = (select auth.uid()) and account_status <> 'DELETED_ANONYMIZED');
create policy profiles_update_own on public.profiles for update to authenticated
  using (id = (select auth.uid()) and account_status = 'ACTIVE')
  with check (id = (select auth.uid()) and account_status = 'ACTIVE');

create function public.touch_updated_at() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;
create trigger profiles_touch before update on public.profiles for each row execute function public.touch_updated_at();
create trigger jobs_touch before update on public.background_jobs for each row execute function public.touch_updated_at();

-- Account lifecycle (TDOC-03 §4.3). Unlisted transitions fail, including for privileged connections.
create function public.enforce_account_transition() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.account_status = old.account_status then return new; end if;
  if (old.account_status::text, new.account_status::text) not in (
    ('PENDING_VERIFICATION','ACTIVE'),
    ('ACTIVE','RESTRICTED'), ('RESTRICTED','ACTIVE'),
    ('ACTIVE','SUSPENDED'), ('RESTRICTED','SUSPENDED'), ('SUSPENDED','ACTIVE'),
    ('ACTIVE','BANNED'), ('RESTRICTED','BANNED'), ('SUSPENDED','BANNED'), ('BANNED','ACTIVE'),
    ('ACTIVE','DELETION_REQUESTED'), ('RESTRICTED','DELETION_REQUESTED'),
    ('SUSPENDED','DELETION_REQUESTED'), ('BANNED','DELETION_REQUESTED'),
    ('DELETION_REQUESTED','ACTIVE'), ('DELETION_REQUESTED','RESTRICTED'),
    ('DELETION_REQUESTED','SUSPENDED'), ('DELETION_REQUESTED','BANNED'),
    ('DELETION_REQUESTED','DELETION_SCHEDULED'),
    ('DELETION_SCHEDULED','ACTIVE'), ('DELETION_SCHEDULED','RESTRICTED'),
    ('DELETION_SCHEDULED','SUSPENDED'), ('DELETION_SCHEDULED','BANNED'),
    ('DELETION_SCHEDULED','DELETED_ANONYMIZED')
  ) then
    raise exception 'invalid account transition % -> %', old.account_status, new.account_status;
  end if;
  return new;
end $$;
create trigger profiles_transition before update on public.profiles for each row execute function public.enforce_account_transition();

-- Audit and attempt history cannot be rewritten by any application role.
create function public.reject_change() returns trigger language plpgsql set search_path = '' as $$
begin raise exception '% is append-only', tg_table_name; end $$;
create trigger audit_no_change before update or delete on public.audit_logs for each row execute function public.reject_change();
create trigger audit_no_truncate before truncate on public.audit_logs for each statement execute function public.reject_change();

-- Owner protection (TDOC-03 §13.3): ordinary writes cannot remove, expire or override an Owner.
create function public.protect_owner_role() returns trigger language plpgsql set search_path = '' as $$
begin
  if exists (select 1 from public.roles where id = old.role_id and code = 'OWNER') and old.revoked_at is null then
    raise exception 'the Owner assignment is protected';
  end if;
  if tg_op = 'DELETE' then raise exception 'role history is preserved; revoke instead'; end if;
  return new;
end $$;
create trigger user_roles_protect_owner before update or delete on public.user_roles
  for each row execute function public.protect_owner_role();

create function public.protect_owner_override() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.effect = 'DENY' and exists (
    select 1 from public.user_roles ur join public.roles r on r.id = ur.role_id
    where ur.user_id = new.user_id and r.code = 'OWNER' and ur.revoked_at is null) then
    raise exception 'the Owner cannot be overridden';
  end if;
  return new;
end $$;
create trigger overrides_protect_owner before insert or update on public.user_permission_overrides
  for each row execute function public.protect_owner_override();

-- Identity linkage (TDOC-03 §5.1). Supabase's documented trigger pattern on auth.users.
create function public.activate_profile(target uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles set account_status = 'ACTIVE' where id = target and account_status = 'PENDING_VERIFICATION';
  if found then
    insert into public.user_roles (user_id, role_id, reason)
    select target, id, 'email verified' from public.roles where code = 'REGISTERED_USER'
    on conflict do nothing;
  end if;
end $$;

create function public.handle_auth_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    -- display_name is user-supplied and used only as a label, never for authorization.
    insert into public.profiles (id, display_name)
    values (new.id, coalesce(nullif(btrim(left(btrim(new.raw_user_meta_data ->> 'display_name'), 50)), ''), 'Member'))
    on conflict (id) do nothing;
  end if;
  if new.email_confirmed_at is not null then perform public.activate_profile(new.id); end if;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_auth_user();
create trigger on_auth_user_confirmed after update of email_confirmed_at on auth.users
  for each row when (old.email_confirmed_at is null and new.email_confirmed_at is not null)
  execute function public.handle_auth_user();

-- The actor's own authorization facts. No parameter, so no one can ask about another user.
-- Expiry is evaluated here, at request time (TDOC-03 §13.4).
create function public.my_authorization_context() returns jsonb
language sql stable security definer set search_path = '' as $$
  with me as (select id, account_status, display_name from public.profiles where id = auth.uid()),
  active_roles as (
    select r.id, r.code from public.user_roles ur join public.roles r on r.id = ur.role_id join me on me.id = ur.user_id
    where ur.revoked_at is null and (ur.expires_at is null or ur.expires_at > now()))
  select jsonb_build_object(
    'userId', me.id,
    'displayName', me.display_name,
    'status', me.account_status,
    'roles', coalesce((select jsonb_agg(code order by code) from active_roles), '[]'),
    'roleGrants', coalesce((select jsonb_agg(distinct jsonb_build_object('role', ar.code, 'permission', p.code))
      from active_roles ar join public.role_permissions rp on rp.role_id = ar.id
      join public.permissions p on p.id = rp.permission_id), '[]'),
    'overrides', coalesce((select jsonb_agg(jsonb_build_object('permission', p.code, 'effect', o.effect))
      from public.user_permission_overrides o join public.permissions p on p.id = o.permission_id
      where o.user_id = me.id and o.revoked_at is null and (o.expires_at is null or o.expires_at > now())), '[]'))
  from me
$$;

revoke execute on function public.my_authorization_context(), public.activate_profile(uuid), public.handle_auth_user()
  from public, anon, authenticated;
grant execute on function public.my_authorization_context() to authenticated;
