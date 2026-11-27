create function private.guard_replaced_asset() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  if new.archived_at is null and exists(select 1 from public.ledger_accounts where replaces_asset_id=new.id) then
    raise exception 'This manual aggregate was replaced by a ledger account and cannot be restored';
  end if;
  return new;
end;
$$;
revoke all on function private.guard_replaced_asset() from public,anon,authenticated;
create trigger guard_replaced_asset before update on public.assets
for each row execute function private.guard_replaced_asset();
