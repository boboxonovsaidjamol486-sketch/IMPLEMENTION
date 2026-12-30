-- M1-SEQ-04. Row-level security and grants (TDOC-02 §18.4). Deny by default.

do $$
declare r text;
begin
  foreach r in array array['wil_audit_writer', 'wil_audit_verifier', 'wil_owner_bootstrap'] loop
    if not exists (select 1 from pg_roles where rolname = r) then
      execute format('create role %I nologin', r);
    end if;
    execute format('grant usage on schema public to %I', r);
  end loop;
end $$;

-- Supabase grants new public tables to the API roles by default, so revoke first.
do $$
declare t text;
begin
  foreach t in array array[
    'profiles', 'roles', 'permissions', 'role_permissions', 'user_roles',
    'user_permission_overrides', 'audit_logs', 'platform_settings', 'outbox_events',
    'background_jobs', 'job_attempts', 'dead_letter_jobs', 'privileged_factor_approvals'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on table public.%I from public, anon, authenticated, service_role', t);
    if t not in ('audit_logs', 'privileged_factor_approvals') then
      execute format('grant all on table public.%I to service_role', t);
    end if;
  end loop;
end $$;

grant select on public.audit_logs to service_role;
grant select on public.profiles to authenticated;
grant update (username, display_name) on public.profiles to authenticated;

create policy profiles_select_own on public.profiles for select to authenticated
  using (id = (select auth.uid()) and account_status <> 'DELETED_ANONYMIZED');
create policy profiles_update_own on public.profiles for update to authenticated
  using (id = (select auth.uid()) and account_status = 'ACTIVE')
  with check (id = (select auth.uid()) and account_status = 'ACTIVE');

grant select, insert on public.audit_logs to wil_audit_writer, wil_owner_bootstrap;
grant select on public.audit_logs to wil_audit_verifier;

create policy audit_writer_read on public.audit_logs for select to wil_audit_writer using (true);
create policy audit_writer_append on public.audit_logs for insert to wil_audit_writer with check (true);
create policy audit_verifier_read on public.audit_logs for select to wil_audit_verifier using (true);
create policy audit_bootstrap_read on public.audit_logs for select to wil_owner_bootstrap using (true);
create policy audit_bootstrap_append on public.audit_logs for insert to wil_owner_bootstrap with check (true);
