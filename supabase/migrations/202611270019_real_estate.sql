create table public.properties (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null references public.portfolios(id),
  kind text not null check (kind in ('apartment','villa','plot','land','commercial','other')),
  name text not null check (length(btrim(name)) between 1 and 160),
  address text not null check (length(btrim(address)) between 1 and 240),
  city text not null check (length(btrim(city)) between 1 and 80),
  state text not null check (length(btrim(state)) between 1 and 80),
  area numeric(38,18) not null check (area>0),
  area_unit text not null check (area_unit in ('sqft','sqm','acre')),
  acquisition_cost numeric(38,18) not null default 0 check (acquisition_cost>=0),
  acquired_on date,
  source text not null check (length(btrim(source)) between 1 and 120),
  status text not null default 'active' check (status in ('active','sold')),
  created_at timestamptz not null default clock_timestamp(),
  unique (id,portfolio_id),
  unique (portfolio_id,name,address)
);

create table public.property_loans (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null,
  property_id uuid not null,
  lender text not null check (length(btrim(lender)) between 1 and 160),
  account_identifier text not null check (length(btrim(account_identifier)) between 1 and 160),
  principal numeric(38,18) not null check (principal>=0),
  current_outstanding numeric(38,18) not null check (current_outstanding>=0),
  interest_rate numeric(38,18) not null check (interest_rate>=0),
  emi numeric(38,18) not null default 0 check (emi>=0),
  source text not null check (length(btrim(source)) between 1 and 120),
  status text not null default 'active' check (status in ('active','closed')),
  created_at timestamptz not null default clock_timestamp(),
  foreign key (property_id,portfolio_id) references public.properties(id,portfolio_id),
  unique (id,portfolio_id),
  unique (property_id,account_identifier)
);

create table public.property_loan_observations (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null,
  loan_id uuid not null,
  effective_on date not null check (effective_on<=current_date),
  outstanding numeric(38,18) not null check (outstanding>=0),
  source text not null check (length(btrim(source)) between 1 and 160),
  created_at timestamptz not null default clock_timestamp(),
  foreign key (loan_id,portfolio_id) references public.property_loans(id,portfolio_id),
  unique (id,portfolio_id)
);

create table public.property_valuations (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null,
  property_id uuid not null,
  effective_on date not null check (effective_on<=current_date),
  amount numeric(38,18) not null check (amount>=0),
  valuation_type text not null check (valuation_type in ('manual','comparable','override')),
  source text not null check (length(btrim(source)) between 1 and 160),
  is_override boolean not null default false,
  created_at timestamptz not null default clock_timestamp(),
  foreign key (property_id,portfolio_id) references public.properties(id,portfolio_id),
  unique (id,portfolio_id)
);

create table public.property_events (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null,
  property_id uuid not null,
  kind text not null check (kind in ('rent','maintenance','improvement','acquisition','sale','emi_principal','emi_interest','other_income','other_expense')),
  occurred_on date not null check (occurred_on<=current_date),
  external_id text not null check (length(btrim(external_id)) between 1 and 160),
  amount numeric(38,18) not null check (amount>=0),
  fee numeric(38,18) not null default 0 check (fee>=0),
  source text not null check (length(btrim(source)) between 1 and 120),
  created_at timestamptz not null default clock_timestamp(),
  foreign key (property_id,portfolio_id) references public.properties(id,portfolio_id),
  unique (id,portfolio_id),
  unique (property_id,external_id)
);

create table public.property_comparables (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null,
  property_id uuid not null,
  name text not null check (length(btrim(name)) between 1 and 160),
  address text not null check (length(btrim(address)) between 1 and 240),
  area numeric(38,18) not null check (area>0),
  area_unit text not null check (area_unit in ('sqft','sqm','acre')),
  transaction_type text not null check (transaction_type in ('asking','transacted')),
  price numeric(38,18) not null check (price>=0),
  effective_on date not null check (effective_on<=current_date),
  source text not null check (length(btrim(source)) between 1 and 160),
  created_at timestamptz not null default clock_timestamp(),
  foreign key (property_id,portfolio_id) references public.properties(id,portfolio_id),
  unique (id,portfolio_id)
);

alter table public.properties enable row level security;
alter table public.property_loans enable row level security;
alter table public.property_loan_observations enable row level security;
alter table public.property_valuations enable row level security;
alter table public.property_events enable row level security;
alter table public.property_comparables enable row level security;

revoke all on public.properties,public.property_loans,public.property_loan_observations,
  public.property_valuations,public.property_events,public.property_comparables from anon,authenticated;
grant select on public.properties,public.property_loans,public.property_loan_observations,
  public.property_valuations,public.property_events,public.property_comparables to authenticated;

do $$ declare t text; begin
  foreach t in array array['properties','property_loans','property_loan_observations','property_valuations','property_events','property_comparables'] loop
    execute format('create policy phase6_member_read_%1$s on public.%1$I for select to authenticated using (private.is_member(portfolio_id))',t);
  end loop;
end $$;

create view public.property_entries with (security_invoker=true) as
select id,portfolio_id,kind,name,address,city,state,
  area::text as area,area_unit,acquisition_cost::text as acquisition_cost,acquired_on,source,status,created_at
from public.properties;
create view public.property_loan_entries with (security_invoker=true) as
select id,portfolio_id,property_id,lender,account_identifier,
  principal::text as principal,current_outstanding::text as current_outstanding,
  interest_rate::text as interest_rate,emi::text as emi,source,status,created_at
from public.property_loans;
create view public.property_loan_observation_entries with (security_invoker=true) as
select id,portfolio_id,loan_id,effective_on,outstanding::text as outstanding,source,created_at
from public.property_loan_observations;
create view public.property_valuation_entries with (security_invoker=true) as
select id,portfolio_id,property_id,effective_on,amount::text as amount,valuation_type,source,is_override,created_at
from public.property_valuations;
create view public.property_event_entries with (security_invoker=true) as
select id,portfolio_id,property_id,kind,occurred_on,external_id,amount::text as amount,fee::text as fee,source,created_at
from public.property_events;
create view public.property_comparable_entries with (security_invoker=true) as
select id,portfolio_id,property_id,name,address,area::text as area,area_unit,transaction_type,
  price::text as price,effective_on,source,created_at
from public.property_comparables;
revoke all on public.property_entries,public.property_loan_entries,public.property_loan_observation_entries,
  public.property_valuation_entries,public.property_event_entries,public.property_comparable_entries from anon,authenticated;
grant select on public.property_entries,public.property_loan_entries,public.property_loan_observation_entries,
  public.property_valuation_entries,public.property_event_entries,public.property_comparable_entries to authenticated;

create function public.create_property(target uuid, kind text, name text, address text, city text, state text,
  area text, area_unit text, acquisition_cost text, acquired_on text, source text)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid; acquired date;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if kind not in ('apartment','villa','plot','land','commercial','other') then raise exception 'Invalid property type'; end if;
  if area_unit not in ('sqft','sqm','acre') or area !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$'
    or acquisition_cost !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$' then raise exception 'Invalid area, unit or cost'; end if;
  if nullif(acquired_on,'') is not null then
    acquired:=(acquired_on)::date;
    if acquired>current_date then raise exception 'Future acquisition date unsupported'; end if;
  end if;
  insert into public.properties(portfolio_id,kind,name,address,city,state,area,area_unit,acquisition_cost,acquired_on,source)
  values(target,kind,btrim(name),btrim(address),btrim(city),btrim(state),area::numeric,area_unit,acquisition_cost::numeric,acquired,btrim(source))
  on conflict(portfolio_id,name,address) do update set kind=excluded.kind,city=excluded.city,state=excluded.state,
    area=excluded.area,area_unit=excluded.area_unit,acquisition_cost=excluded.acquisition_cost,acquired_on=excluded.acquired_on,source=excluded.source
  returning id into result;
  return result;
end;
$$;

create function public.create_property_loan(target uuid, property uuid, lender text, account_identifier text,
  principal text, current_outstanding text, interest_rate text, emi text, source text)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if not exists(select 1 from public.properties where id=property and portfolio_id=target) then raise exception 'Property not found'; end if;
  if principal !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$' or current_outstanding !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$'
    or interest_rate !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$' or emi !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$' then raise exception 'Invalid loan decimal'; end if;
  insert into public.property_loans(portfolio_id,property_id,lender,account_identifier,principal,current_outstanding,interest_rate,emi,source)
  values(target,property,btrim(lender),btrim(account_identifier),principal::numeric,current_outstanding::numeric,interest_rate::numeric,emi::numeric,btrim(source))
  on conflict(property_id,account_identifier) do update set lender=excluded.lender,principal=excluded.principal,
    current_outstanding=excluded.current_outstanding,interest_rate=excluded.interest_rate,emi=excluded.emi,source=excluded.source
  returning id into result;
  return result;
end;
$$;

create function public.record_property_loan_observation(target uuid, loan uuid, effective_on date, outstanding text, source text)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if not exists(select 1 from public.property_loans where id=loan and portfolio_id=target) then raise exception 'Property loan not found'; end if;
  if outstanding !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$' or effective_on>current_date then raise exception 'Invalid loan observation'; end if;
  insert into public.property_loan_observations(portfolio_id,loan_id,effective_on,outstanding,source)
  values(target,loan,effective_on,outstanding::numeric,btrim(source)) returning id into result;
  return result;
end;
$$;

create function public.record_property_valuation(target uuid, property uuid, effective_on date, amount text, valuation_type text, source text, is_override boolean)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if not exists(select 1 from public.properties where id=property and portfolio_id=target) then raise exception 'Property not found'; end if;
  if amount !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$' or effective_on>current_date or valuation_type not in ('manual','comparable','override') then
    raise exception 'Invalid property valuation';
  end if;
  insert into public.property_valuations(portfolio_id,property_id,effective_on,amount,valuation_type,source,is_override)
  values(target,property,effective_on,amount::numeric,valuation_type,btrim(source),coalesce(is_override,false)) returning id into result;
  return result;
end;
$$;

create function public.record_property_event(target uuid, property uuid, kind text, occurred_on date, external_id text, amount text, fee text, source text)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid; old public.property_events;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if not exists(select 1 from public.properties where id=property and portfolio_id=target) then raise exception 'Property not found'; end if;
  if kind not in ('rent','maintenance','improvement','acquisition','sale','emi_principal','emi_interest','other_income','other_expense') then raise exception 'Invalid property event'; end if;
  if amount !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$' or fee !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$' or occurred_on>current_date then raise exception 'Invalid property event'; end if;
  select e.* into old from public.property_events e where e.property_id=$2 and e.external_id=btrim($5);
  if old.id is not null then
    if old.kind is distinct from $3 or old.occurred_on is distinct from $4 or old.amount<>$6::numeric or old.fee<>$7::numeric then
      raise exception 'Existing property reference has different contents';
    end if;
    return old.id;
  end if;
  insert into public.property_events(portfolio_id,property_id,kind,occurred_on,external_id,amount,fee,source)
  values(target,property,kind,occurred_on,btrim(external_id),amount::numeric,fee::numeric,btrim(source)) returning id into result;
  return result;
end;
$$;

create function public.record_property_comparable(target uuid, property uuid, name text, address text, area text, area_unit text,
  transaction_type text, price text, effective_on date, source text)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if not exists(select 1 from public.properties where id=property and portfolio_id=target) then raise exception 'Property not found'; end if;
  if area_unit not in ('sqft','sqm','acre') or area !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$'
    or price !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$' or transaction_type not in ('asking','transacted') or effective_on>current_date then
    raise exception 'Invalid comparable record';
  end if;
  insert into public.property_comparables(portfolio_id,property_id,name,address,area,area_unit,transaction_type,price,effective_on,source)
  values(target,property,btrim(name),btrim(address),area::numeric,area_unit,transaction_type,price::numeric,effective_on,btrim(source)) returning id into result;
  return result;
end;
$$;

revoke all on function public.create_property(uuid,text,text,text,text,text,text,text,text,text,text),
  public.create_property_loan(uuid,uuid,text,text,text,text,text,text,text),
  public.record_property_loan_observation(uuid,uuid,date,text,text),
  public.record_property_valuation(uuid,uuid,date,text,text,text,boolean),
  public.record_property_event(uuid,uuid,text,date,text,text,text,text),
  public.record_property_comparable(uuid,uuid,text,text,text,text,text,text,date,text) from public,anon;
grant execute on function public.create_property(uuid,text,text,text,text,text,text,text,text,text,text),
  public.create_property_loan(uuid,uuid,text,text,text,text,text,text,text),
  public.record_property_loan_observation(uuid,uuid,date,text,text),
  public.record_property_valuation(uuid,uuid,date,text,text,text,boolean),
  public.record_property_event(uuid,uuid,text,date,text,text,text,text),
  public.record_property_comparable(uuid,uuid,text,text,text,text,text,text,date,text) to authenticated;
