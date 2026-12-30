-- M1-SEQ-07. Account activation (TDOC-02 §18.6). Only a pending profile whose email Supabase Auth
-- has confirmed becomes ACTIVE, with REGISTERED_USER. The caller appends the audit record before
-- commit; without it the deferred triggers abort the transaction.
create function public.activate_account(target uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles set account_status = 'ACTIVE'
  where id = target and account_status = 'PENDING_VERIFICATION'
    and exists (select 1 from auth.users u where u.id = target and u.email_confirmed_at is not null);
  if not found then
    return false;
  end if;
  insert into public.user_roles (user_id, role_id)
  select target, r.id from public.roles r where r.code = 'REGISTERED_USER';
  return true;
end $$;

revoke all on function public.activate_account(uuid) from public, anon, authenticated, service_role;
grant execute on function public.activate_account(uuid) to wil_audit_writer;
