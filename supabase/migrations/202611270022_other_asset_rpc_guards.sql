create or replace function public.record_other_asset_observation(target uuid, position_id uuid, effective_on date, value text, source text)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if not exists(select 1 from public.other_asset_positions p where p.id=$2 and p.portfolio_id=$1) then raise exception 'Other asset not found'; end if;
  if $4 !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$' or $3>current_date then raise exception 'Invalid other-asset observation'; end if;
  insert into public.other_asset_observations(portfolio_id,position_id,effective_on,value,source)
  values($1,$2,$3,$4::numeric,btrim($5)) returning id into result;
  return result;
end;
$$;

create or replace function public.record_other_asset_event(target uuid, position_id uuid, kind text, occurred_on date, external_id text, amount text, fee text, source text)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid; old public.other_asset_events;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if not exists(select 1 from public.other_asset_positions p where p.id=$2 and p.portfolio_id=$1) then raise exception 'Other asset not found'; end if;
  if $3 not in ('deposit','withdrawal','interest','dividend','purchase','sale','maturity','fee','other') then raise exception 'Invalid other-asset event'; end if;
  if $6 !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$' or $7 !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$' or $4>current_date then raise exception 'Invalid other-asset event'; end if;
  select e.* into old from public.other_asset_events e where e.position_id=$2 and e.external_id=btrim($5);
  if old.id is not null then
    if old.kind is distinct from $3 or old.occurred_on is distinct from $4 or old.amount<>$6::numeric or old.fee<>$7::numeric then raise exception 'Existing other-asset reference has different contents'; end if;
    return old.id;
  end if;
  insert into public.other_asset_events(portfolio_id,position_id,kind,occurred_on,external_id,amount,fee,source)
  values($1,$2,$3,$4,btrim($5),$6::numeric,$7::numeric,btrim($8)) returning id into result;
  return result;
end;
$$;

revoke all on function public.record_other_asset_observation(uuid,uuid,date,text,text),
  public.record_other_asset_event(uuid,uuid,text,date,text,text,text,text) from public,anon;
grant execute on function public.record_other_asset_observation(uuid,uuid,date,text,text),
  public.record_other_asset_event(uuid,uuid,text,date,text,text,text,text) to authenticated;
