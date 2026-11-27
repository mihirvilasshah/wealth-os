create or replace function public.record_mutual_fund_transaction(target uuid, folio uuid, kind text, occurred_on date,
  external_id text, units text, amount text, nav text, fee text, source text)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid; q numeric; m numeric; n numeric; f numeric; old public.mutual_fund_transactions;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if not exists(select 1 from public.mutual_fund_folios f where f.id=$2 and f.portfolio_id=$1 and f.status='active') then
    raise exception 'Active folio not found';
  end if;
  if $3 not in ('purchase','sip','redemption','dividend','switch_in','switch_out','corporate_action') then raise exception 'Invalid MF transaction kind'; end if;
  if $6 !~ '^[-]?[0-9]{1,18}(\.[0-9]{1,18})?$' or $7 !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$'
    or $8 !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$' or $9 !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$' then
    raise exception 'MF values must be bounded decimal strings';
  end if;
  q:=$6::numeric; m:=$7::numeric; n:=$8::numeric; f:=$9::numeric;
  if m<0 or n<=0 or f<0 then raise exception 'Invalid MF value'; end if;
  if $3 in ('purchase','sip','switch_in') and q<=0 then raise exception 'Purchase units must be positive'; end if;
  if $3 in ('redemption','switch_out') and q>=0 then raise exception 'Redemption units must be negative'; end if;
  if $3 in ('dividend','corporate_action') and q=0 and m=0 then raise exception 'Corporate event has no units or amount'; end if;
  if $4>current_date then raise exception 'Future MF transactions are unsupported'; end if;
  select t.* into old from public.mutual_fund_transactions t where t.folio_id=$2 and t.external_id=btrim($5);
  if old.id is not null then
    if old.kind is distinct from $3 or old.occurred_on is distinct from $4 or old.units<>q
      or old.amount<>m or old.nav<>n or old.fee<>f or old.source is distinct from btrim($10) then
      raise exception 'Existing MF external ID has different contents';
    end if;
    return old.id;
  end if;
  insert into public.mutual_fund_transactions(portfolio_id,folio_id,kind,occurred_on,external_id,units,amount,nav,fee,source)
  values($1,$2,$3,$4,btrim($5),q,m,n,f,btrim($10)) returning id into result;
  if exists (
    with chronological as (
      select t.occurred_on,t.external_id,t.units,sum(t.units) over(order by t.occurred_on,t.created_at,t.id) as balance
      from public.mutual_fund_transactions t
      where t.folio_id=$2
    ) select 1 from chronological where balance<0
  ) then raise exception 'MF units cannot become negative'; end if;
  return result;
end;
$$;

revoke all on function public.record_mutual_fund_transaction(uuid,uuid,text,date,text,text,text,text,text,text) from public,anon;
grant execute on function public.record_mutual_fund_transaction(uuid,uuid,text,date,text,text,text,text,text,text) to authenticated;
