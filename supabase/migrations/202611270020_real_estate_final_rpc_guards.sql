create or replace function public.create_property(target uuid, kind text, name text, address text, city text, state text,
  area text, area_unit text, acquisition_cost text, acquired_on text, source text)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid; acquired date;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if $2 not in ('apartment','villa','plot','land','commercial','other') then raise exception 'Invalid property type'; end if;
  if $8 not in ('sqft','sqm','acre') or $7 !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$'
    or $9 !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$' then raise exception 'Invalid area, unit or cost'; end if;
  if nullif($10,'') is not null then
    acquired:=($10)::date;
    if acquired>current_date then raise exception 'Future acquisition date unsupported'; end if;
  end if;
  select p.id into result from public.properties p
    where p.portfolio_id=$1 and p.name=btrim($3) and p.address=btrim($4) limit 1;
  if result is not null then
    update public.properties set kind=$2,city=btrim($5),state=btrim($6),area=$7::numeric,area_unit=$8,
      acquisition_cost=$9::numeric,acquired_on=acquired,source=btrim($11) where id=result;
  else
    insert into public.properties(portfolio_id,kind,name,address,city,state,area,area_unit,acquisition_cost,acquired_on,source)
    values($1,$2,btrim($3),btrim($4),btrim($5),btrim($6),$7::numeric,$8,$9::numeric,acquired,btrim($11)) returning id into result;
  end if;
  return result;
end;
$$;

create or replace function public.create_property_loan(target uuid, property uuid, lender text, account_identifier text,
  principal text, current_outstanding text, interest_rate text, emi text, source text)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if not exists(select 1 from public.properties p where p.id=$2 and p.portfolio_id=$1) then raise exception 'Property not found'; end if;
  if $5 !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$' or $6 !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$'
    or $7 !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$' or $8 !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$' then raise exception 'Invalid loan decimal'; end if;
  select l.id into result from public.property_loans l
    where l.portfolio_id=$1 and l.property_id=$2 and l.account_identifier=btrim($4) limit 1;
  if result is not null then
    update public.property_loans set lender=btrim($3),principal=$5::numeric,current_outstanding=$6::numeric,
      interest_rate=$7::numeric,emi=$8::numeric,source=btrim($9) where id=result;
  else
    insert into public.property_loans(portfolio_id,property_id,lender,account_identifier,principal,current_outstanding,interest_rate,emi,source)
    values($1,$2,btrim($3),btrim($4),$5::numeric,$6::numeric,$7::numeric,$8::numeric,btrim($9)) returning id into result;
  end if;
  return result;
end;
$$;

revoke all on function public.create_property(uuid,text,text,text,text,text,text,text,text,text,text),
  public.create_property_loan(uuid,uuid,text,text,text,text,text,text,text) from public,anon;
grant execute on function public.create_property(uuid,text,text,text,text,text,text,text,text,text,text),
  public.create_property_loan(uuid,uuid,text,text,text,text,text,text,text) to authenticated;
