-- M1-SEQ-05 exit verification, second pass (register §27).

-- A profile that was ever activated is anonymised, never deleted. Otherwise deleting and recreating
-- it would reset a restriction or ban without any audit record.
create function public.keep_profile() returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'DELETE' then
    if old.account_status <> 'PENDING_VERIFICATION' then
      raise exception 'an activated profile cannot be deleted' using errcode = 'insufficient_privilege';
    end if;
    return old;
  end if;
  if new.id is distinct from old.id then
    raise exception 'a profile ID cannot change' using errcode = 'check_violation';
  end if;
  return new;
end $$;

create trigger profiles_keep before delete or update on public.profiles
  for each row execute function public.keep_profile();

-- In access history only the revocation may be written, once. Who granted what, when and why is fixed.
create or replace function public.keep_history_identity() returns trigger
language plpgsql set search_path = '' as $$
begin
  if (to_jsonb(old) - 'revoked_at' - 'revoked_by') is distinct from
     (to_jsonb(new) - 'revoked_at' - 'revoked_by') then
    raise exception 'only the revocation of an access history row can change' using errcode = 'check_violation';
  end if;
  if old.revoked_at is not null and to_jsonb(old) is distinct from to_jsonb(new) then
    raise exception 'a revocation cannot be undone or rewritten' using errcode = 'check_violation';
  end if;
  if new.revoked_at is null and to_jsonb(new) ->> 'revoked_by' is not null then
    raise exception 'only the revocation of an access history row can change' using errcode = 'check_violation';
  end if;
  return new;
end $$;

-- One live override of each kind, so that one record cannot cover two identical rows.
create function public.single_live_override() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.revoked_at is null and exists (
    select 1 from public.user_permission_overrides o
    where o.user_id = new.user_id and o.permission_id = new.permission_id
      and o.effect = new.effect and o.revoked_at is null and o.id <> new.id
  ) then
    raise exception 'there is already a live override of this kind' using errcode = 'unique_violation';
  end if;
  return null;
end $$;

create constraint trigger overrides_single_live after insert on public.user_permission_overrides
  deferrable initially deferred for each row execute function public.single_live_override();

revoke all on all functions in schema public from public, anon, authenticated, service_role;
