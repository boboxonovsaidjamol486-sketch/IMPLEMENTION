-- A cancelled deletion returns to the status held before it (TDOC-03 §4.2, A.9). Without this, the pairwise
-- transition check accepts BANNED -> DELETION_REQUESTED -> ACTIVE.
-- Accounts already in a deletion state have no remembered status and can only proceed to anonymization.
alter table public.profiles add column status_before_deletion public.account_status;

-- The database sets the remembered status itself; a supplied value is discarded.
create function public.enforce_deletion_return() returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    new.status_before_deletion := null;
    return new;
  end if;
  new.status_before_deletion := old.status_before_deletion;
  if new.account_status = old.account_status then return new; end if;

  if old.account_status not in ('DELETION_REQUESTED', 'DELETION_SCHEDULED') then
    new.status_before_deletion :=
      case when new.account_status = 'DELETION_REQUESTED' then old.account_status end;
  elsif new.account_status = 'DELETED_ANONYMIZED' then
    new.status_before_deletion := null;
  elsif new.account_status not in ('DELETION_REQUESTED', 'DELETION_SCHEDULED') then
    if new.account_status is distinct from old.status_before_deletion then
      raise exception 'a cancelled deletion must return to the previous account status';
    end if;
    new.status_before_deletion := null;
  end if;
  return new;
end $$;
create trigger profiles_deletion_return before insert or update on public.profiles
  for each row execute function public.enforce_deletion_return();
