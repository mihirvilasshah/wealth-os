create or replace function public.record_mutual_fund_transaction(target uuid, folio uuid, kind text, occurred_on date,
  external_id text, units text, amount text, nav text, fee text, source text)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid; q numeric; m numeric; n numeric; f numeric; old public.mutual_fund_transactions;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if not exists(select 1 from public.mutual_fund_folios where id=folio and portfolio_id=target and status='active') then
    raise exception 'Active folio not found';
  end if;
  if kind not in ('purchase','sip','redemption','dividend','switch_in','switch_out','corporate_action') then raise exception 'Invalid MF transaction kind'; end if;
  if units !~ '^[-]?[0-9]{1,18}(\.[0-9]{1,18})?$' or amount !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$'
    or nav !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$' or fee !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$' then
    raise exception 'MF values must be bounded decimal strings';
  end if;
  q:=units::numeric; m:=amount::numeric; n:=nav::numeric; f:=fee::numeric;
  if m<0 or n<=0 or f<0 then raise exception 'Invalid MF value'; end if;
  if kind in ('purchase','sip','switch_in') and q<=0 then raise exception 'Purchase units must be positive'; end if;
  if kind in ('redemption','switch_out') and q>=0 then raise exception 'Redemption units must be negative'; end if;
  if kind in ('dividend','corporate_action') and q=0 and m=0 then raise exception 'Corporate event has no units or amount'; end if;
  if occurred_on>current_date then raise exception 'Future MF transactions are unsupported'; end if;
  select * into old from public.mutual_fund_transactions where folio_id=folio and external_id=btrim(external_id);
  if old.id is not null then
    if old.kind is distinct from kind or old.occurred_on is distinct from occurred_on or old.units<>q
      or old.amount<>m or old.nav<>n or old.fee<>f or old.source is distinct from btrim(source) then
      raise exception 'Existing MF external ID has different contents';
    end if;
    return old.id;
  end if;
  insert into public.mutual_fund_transactions(portfolio_id,folio_id,kind,occurred_on,external_id,units,amount,nav,fee,source)
  values(target,folio,kind,occurred_on,btrim(external_id),q,m,n,f,btrim(source)) returning id into result;
  if exists (
    with chronological as (
      select occurred_on,external_id,units,sum(units) over(order by occurred_on,created_at,id) as balance
      from public.mutual_fund_transactions
      where folio_id=folio
    ) select 1 from chronological where balance<0
  ) then raise exception 'MF units cannot become negative'; end if;
  return result;
end;
$$;
