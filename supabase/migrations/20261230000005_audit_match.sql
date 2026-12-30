-- M1-SEQ-05 (register §24 S4-07). The audit record must describe the change it accompanies:
-- same transaction, successful, about the same account, and of a matching kind.
create or replace function public.require_audit_record() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_target uuid; v_actions text[];
begin
  if tg_table_name = 'profiles' then
    v_target := new.id;
  else
    v_target := new.user_id;
    v_actions := case tg_table_name
      when 'user_roles' then array['role.assigned', 'role.revoked', 'account.activated', 'owner.bootstrapped']
      when 'user_permission_overrides' then array['permission.override_set', 'permission.override_revoked']
      else array['mfa.factor_approved', 'owner.mfa_approved', 'owner.bootstrapped', 'role.assigned', 'role.revoked']
    end;
  end if;
  if not exists (
    select 1 from public.audit_logs
    where db_txid = pg_current_xact_id() and outcome = 'SUCCESS' and target_type = 'profile'
      and target_id = v_target::text and (v_actions is null or action = any (v_actions))
  ) then
    raise exception 'this change requires a matching audit record in the same transaction'
      using errcode = 'check_violation';
  end if;
  return null;
end $$;
