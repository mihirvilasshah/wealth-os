create or replace function public.create_alternative_investment(target uuid, kind text, name text, issuer text, currency text, commitment text, source text)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if $2 not in ('aif','private_equity','venture_debt','asset_backed','unlisted','other') then raise exception 'Invalid alternative type'; end if;
  if $5 !~ '^[A-Z]{3}$' or $6 !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$' then raise exception 'Invalid currency or commitment'; end if;
  select a.id into result from public.alternative_investments a
    where a.portfolio_id=$1 and a.name=btrim($3) and a.issuer=btrim($4) limit 1;
  if result is not null then
    update public.alternative_investments set kind=$2,currency=$5,commitment=$6::numeric,source=btrim($7) where id=result;
  else
    insert into public.alternative_investments(portfolio_id,kind,name,issuer,currency,commitment,source)
    values($1,$2,btrim($3),btrim($4),$5,$6::numeric,btrim($7)) returning id into result;
  end if;
  return result;
end;
$$;

create or replace function public.create_retirement_account(target uuid, kind text, name text, account_identifier text, institution text, source text, opened_on text)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid; opening date;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if $2 not in ('epf','nps','ppf','other') then raise exception 'Invalid retirement account type'; end if;
  if nullif($7,'') is not null then
    opening:=($7)::date;
    if opening>current_date then raise exception 'Future retirement opening date unsupported'; end if;
  end if;
  select r.id into result from public.retirement_accounts r
    where r.portfolio_id=$1 and r.kind=$2 and r.account_identifier=btrim($4) limit 1;
  if result is not null then
    update public.retirement_accounts set name=btrim($3),institution=btrim($5),source=btrim($6),opened_on=opening where id=result;
  else
    insert into public.retirement_accounts(portfolio_id,kind,name,account_identifier,institution,source,opened_on)
    values($1,$2,btrim($3),btrim($4),btrim($5),btrim($6),opening) returning id into result;
  end if;
  return result;
end;
$$;

create or replace function public.record_alternative_event(target uuid, investment uuid, kind text, occurred_on date, external_id text, amount text, fee text, source text)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid; old public.alternative_events;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if not exists(select 1 from public.alternative_investments a where a.id=$2 and a.portfolio_id=$1 and a.status='active') then raise exception 'Active alternative not found'; end if;
  if $3 not in ('contribution','capital_call','distribution','income','fee','transfer') then raise exception 'Invalid alternative event'; end if;
  if $6 !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$' or $7 !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$' then raise exception 'Invalid decimal amount'; end if;
  if $4>current_date then raise exception 'Future alternative events unsupported'; end if;
  select e.* into old from public.alternative_events e where e.investment_id=$2 and e.external_id=btrim($5);
  if old.id is not null then
    if old.kind is distinct from $3 or old.occurred_on is distinct from $4 or old.amount<>$6::numeric or old.fee<>$7::numeric then
      raise exception 'Existing alternative reference has different contents';
    end if;
    return old.id;
  end if;
  insert into public.alternative_events(portfolio_id,investment_id,kind,occurred_on,external_id,amount,fee,source)
  values($1,$2,$3,$4,btrim($5),$6::numeric,$7::numeric,btrim($8)) returning id into result;
  return result;
end;
$$;

create or replace function public.record_retirement_event(target uuid, account uuid, kind text, occurred_on date, external_id text, amount text, fee text, source text)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid; old public.retirement_events;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if not exists(select 1 from public.retirement_accounts r where r.id=$2 and r.portfolio_id=$1 and r.status='active') then raise exception 'Active retirement account not found'; end if;
  if $3 not in ('employee_contribution','employer_contribution','government_contribution','interest','withdrawal','maturity','other_contribution','other_distribution') then raise exception 'Invalid retirement event'; end if;
  if $6 !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$' or $7 !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$' then raise exception 'Invalid decimal amount'; end if;
  if $4>current_date then raise exception 'Future retirement events unsupported'; end if;
  select r.* into old from public.retirement_events r where r.account_id=$2 and r.external_id=btrim($5);
  if old.id is not null then
    if old.kind is distinct from $3 or old.occurred_on is distinct from $4 or old.amount<>$6::numeric or old.fee<>$7::numeric then
      raise exception 'Existing retirement reference has different contents';
    end if;
    return old.id;
  end if;
  insert into public.retirement_events(portfolio_id,account_id,kind,occurred_on,external_id,amount,fee,source)
  values($1,$2,$3,$4,btrim($5),$6::numeric,$7::numeric,btrim($8)) returning id into result;
  return result;
end;
$$;

revoke all on function public.create_alternative_investment(uuid,text,text,text,text,text,text),
  public.create_retirement_account(uuid,text,text,text,text,text,text),
  public.record_alternative_event(uuid,uuid,text,date,text,text,text,text),
  public.record_retirement_event(uuid,uuid,text,date,text,text,text,text) from public,anon;
grant execute on function public.create_alternative_investment(uuid,text,text,text,text,text,text),
  public.create_retirement_account(uuid,text,text,text,text,text,text),
  public.record_alternative_event(uuid,uuid,text,date,text,text,text,text),
  public.record_retirement_event(uuid,uuid,text,date,text,text,text,text) to authenticated;
