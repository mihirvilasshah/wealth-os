create table public.alternative_investments (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null references public.portfolios(id),
  kind text not null check (kind in ('aif','private_equity','venture_debt','asset_backed','unlisted','other')),
  name text not null check (length(btrim(name)) between 1 and 160),
  issuer text not null check (length(btrim(issuer)) between 1 and 160),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  commitment numeric(38,18) not null default 0 check (commitment>=0),
  source text not null check (length(btrim(source)) between 1 and 120),
  status text not null default 'active' check (status in ('active','closed')),
  created_at timestamptz not null default clock_timestamp(),
  unique (id,portfolio_id),
  unique (portfolio_id,name,issuer)
);

create table public.alternative_events (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null,
  investment_id uuid not null,
  kind text not null check (kind in ('contribution','capital_call','distribution','income','fee','transfer')),
  occurred_on date not null check (occurred_on<=current_date),
  external_id text not null check (length(btrim(external_id)) between 1 and 160),
  amount numeric(38,18) not null check (amount>=0),
  fee numeric(38,18) not null default 0 check (fee>=0),
  source text not null check (length(btrim(source)) between 1 and 120),
  created_at timestamptz not null default clock_timestamp(),
  foreign key (investment_id,portfolio_id) references public.alternative_investments(id,portfolio_id),
  unique (id,portfolio_id),
  unique (investment_id,external_id)
);

create table public.alternative_valuations (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null,
  investment_id uuid not null,
  effective_on date not null check (effective_on<=current_date),
  amount numeric(38,18) not null check (amount>=0),
  source text not null check (length(btrim(source)) between 1 and 160),
  created_at timestamptz not null default clock_timestamp(),
  foreign key (investment_id,portfolio_id) references public.alternative_investments(id,portfolio_id),
  unique (id,portfolio_id)
);

create table public.retirement_accounts (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null references public.portfolios(id),
  kind text not null check (kind in ('epf','nps','ppf','other')),
  name text not null check (length(btrim(name)) between 1 and 160),
  account_identifier text not null check (length(btrim(account_identifier)) between 1 and 160),
  institution text not null check (length(btrim(institution)) between 1 and 160),
  source text not null check (length(btrim(source)) between 1 and 120),
  opened_on date,
  status text not null default 'active' check (status in ('active','closed')),
  created_at timestamptz not null default clock_timestamp(),
  unique (id,portfolio_id),
  unique (portfolio_id,kind,account_identifier)
);

create table public.retirement_events (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null,
  account_id uuid not null,
  kind text not null check (kind in ('employee_contribution','employer_contribution','government_contribution','interest','withdrawal','maturity','other_contribution','other_distribution')),
  occurred_on date not null check (occurred_on<=current_date),
  external_id text not null check (length(btrim(external_id)) between 1 and 160),
  amount numeric(38,18) not null check (amount>=0),
  fee numeric(38,18) not null default 0 check (fee>=0),
  source text not null check (length(btrim(source)) between 1 and 120),
  created_at timestamptz not null default clock_timestamp(),
  foreign key (account_id,portfolio_id) references public.retirement_accounts(id,portfolio_id),
  unique (id,portfolio_id),
  unique (account_id,external_id)
);

create table public.retirement_balance_observations (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null,
  account_id uuid not null,
  effective_on date not null check (effective_on<=current_date),
  amount numeric(38,18) not null check (amount>=0),
  source text not null check (length(btrim(source)) between 1 and 160),
  created_at timestamptz not null default clock_timestamp(),
  foreign key (account_id,portfolio_id) references public.retirement_accounts(id,portfolio_id),
  unique (id,portfolio_id)
);

alter table public.alternative_investments enable row level security;
alter table public.alternative_events enable row level security;
alter table public.alternative_valuations enable row level security;
alter table public.retirement_accounts enable row level security;
alter table public.retirement_events enable row level security;
alter table public.retirement_balance_observations enable row level security;

revoke all on public.alternative_investments,public.alternative_events,public.alternative_valuations,
  public.retirement_accounts,public.retirement_events,public.retirement_balance_observations from anon,authenticated;
grant select on public.alternative_investments,public.alternative_events,public.alternative_valuations,
  public.retirement_accounts,public.retirement_events,public.retirement_balance_observations to authenticated;

do $$ declare t text; begin
  foreach t in array array['alternative_investments','alternative_events','alternative_valuations','retirement_accounts','retirement_events','retirement_balance_observations'] loop
    execute format('create policy phase5_member_read_%1$s on public.%1$I for select to authenticated using (private.is_member(portfolio_id))',t);
  end loop;
end $$;

create view public.alternative_event_entries with (security_invoker=true) as
select id,portfolio_id,investment_id,kind,occurred_on,external_id,amount::text as amount,fee::text as fee,source,created_at
from public.alternative_events;
create view public.alternative_valuation_entries with (security_invoker=true) as
select id,portfolio_id,investment_id,effective_on,amount::text as amount,source,created_at
from public.alternative_valuations;
create view public.retirement_event_entries with (security_invoker=true) as
select id,portfolio_id,account_id,kind,occurred_on,external_id,amount::text as amount,fee::text as fee,source,created_at
from public.retirement_events;
create view public.retirement_balance_entries with (security_invoker=true) as
select id,portfolio_id,account_id,effective_on,amount::text as amount,source,created_at
from public.retirement_balance_observations;
revoke all on public.alternative_event_entries,public.alternative_valuation_entries,
  public.retirement_event_entries,public.retirement_balance_entries from anon,authenticated;
grant select on public.alternative_event_entries,public.alternative_valuation_entries,
  public.retirement_event_entries,public.retirement_balance_entries to authenticated;

create function public.create_alternative_investment(target uuid, kind text, name text, issuer text, currency text, commitment text, source text)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if kind not in ('aif','private_equity','venture_debt','asset_backed','unlisted','other') then raise exception 'Invalid alternative type'; end if;
  if currency !~ '^[A-Z]{3}$' or commitment !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$' then raise exception 'Invalid currency or commitment'; end if;
  insert into public.alternative_investments(portfolio_id,kind,name,issuer,currency,commitment,source)
  values(target,kind,btrim(name),btrim(issuer),currency,commitment::numeric,btrim(source))
  on conflict(portfolio_id,name,issuer) do update set kind=excluded.kind,currency=excluded.currency,commitment=excluded.commitment,source=excluded.source
  returning id into result;
  return result;
end;
$$;

create function public.record_alternative_event(target uuid, investment uuid, kind text, occurred_on date, external_id text, amount text, fee text, source text)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid; old public.alternative_events;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if not exists(select 1 from public.alternative_investments where id=investment and portfolio_id=target and status='active') then raise exception 'Active alternative not found'; end if;
  if kind not in ('contribution','capital_call','distribution','income','fee','transfer') then raise exception 'Invalid alternative event'; end if;
  if amount !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$' or fee !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$' then raise exception 'Invalid decimal amount'; end if;
  if occurred_on>current_date then raise exception 'Future alternative events unsupported'; end if;
  select e.* into old from public.alternative_events e where e.investment_id=investment and e.external_id=btrim(external_id);
  if old.id is not null then
    if old.kind is distinct from $3 or old.occurred_on is distinct from $4 or old.amount<>$6::numeric or old.fee<>$7::numeric then
      raise exception 'Existing alternative reference has different contents';
    end if;
    return old.id;
  end if;
  insert into public.alternative_events(portfolio_id,investment_id,kind,occurred_on,external_id,amount,fee,source)
  values(target,investment,kind,occurred_on,btrim(external_id),amount::numeric,fee::numeric,btrim(source)) returning id into result;
  return result;
end;
$$;

create function public.record_alternative_valuation(target uuid, investment uuid, effective_on date, amount text, source text)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if not exists(select 1 from public.alternative_investments where id=investment and portfolio_id=target) then raise exception 'Alternative not found'; end if;
  if amount !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$' or effective_on>current_date then raise exception 'Invalid alternative valuation'; end if;
  insert into public.alternative_valuations(portfolio_id,investment_id,effective_on,amount,source)
  values(target,investment,effective_on,amount::numeric,btrim(source)) returning id into result;
  return result;
end;
$$;

create function public.create_retirement_account(target uuid, kind text, name text, account_identifier text, institution text, source text, opened_on date)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if kind not in ('epf','nps','ppf','other') then raise exception 'Invalid retirement account type'; end if;
  insert into public.retirement_accounts(portfolio_id,kind,name,account_identifier,institution,source,opened_on)
  values(target,kind,btrim(name),btrim(account_identifier),btrim(institution),btrim(source),opened_on)
  on conflict(portfolio_id,kind,account_identifier) do update set name=excluded.name,institution=excluded.institution,source=excluded.source,opened_on=excluded.opened_on
  returning id into result;
  return result;
end;
$$;

create function public.record_retirement_event(target uuid, account uuid, kind text, occurred_on date, external_id text, amount text, fee text, source text)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid; old public.retirement_events;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if not exists(select 1 from public.retirement_accounts where id=account and portfolio_id=target and status='active') then raise exception 'Active retirement account not found'; end if;
  if kind not in ('employee_contribution','employer_contribution','government_contribution','interest','withdrawal','maturity','other_contribution','other_distribution') then raise exception 'Invalid retirement event'; end if;
  if amount !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$' or fee !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$' then raise exception 'Invalid decimal amount'; end if;
  if occurred_on>current_date then raise exception 'Future retirement events unsupported'; end if;
  select r.* into old from public.retirement_events r where r.account_id=account and r.external_id=btrim(external_id);
  if old.id is not null then
    if old.kind is distinct from $3 or old.occurred_on is distinct from $4 or old.amount<>$6::numeric or old.fee<>$7::numeric then
      raise exception 'Existing retirement reference has different contents';
    end if;
    return old.id;
  end if;
  insert into public.retirement_events(portfolio_id,account_id,kind,occurred_on,external_id,amount,fee,source)
  values(target,account,kind,occurred_on,btrim(external_id),amount::numeric,fee::numeric,btrim(source)) returning id into result;
  return result;
end;
$$;

create function public.record_retirement_balance(target uuid, account uuid, effective_on date, amount text, source text)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if not exists(select 1 from public.retirement_accounts where id=account and portfolio_id=target) then raise exception 'Retirement account not found'; end if;
  if amount !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$' or effective_on>current_date then raise exception 'Invalid retirement balance'; end if;
  insert into public.retirement_balance_observations(portfolio_id,account_id,effective_on,amount,source)
  values(target,account,effective_on,amount::numeric,btrim(source)) returning id into result;
  return result;
end;
$$;

revoke all on function public.create_alternative_investment(uuid,text,text,text,text,text,text),
  public.record_alternative_event(uuid,uuid,text,date,text,text,text,text),
  public.record_alternative_valuation(uuid,uuid,date,text,text),
  public.create_retirement_account(uuid,text,text,text,text,text,date),
  public.record_retirement_event(uuid,uuid,text,date,text,text,text,text),
  public.record_retirement_balance(uuid,uuid,date,text,text) from public,anon;
grant execute on function public.create_alternative_investment(uuid,text,text,text,text,text,text),
  public.record_alternative_event(uuid,uuid,text,date,text,text,text,text),
  public.record_alternative_valuation(uuid,uuid,date,text,text),
  public.create_retirement_account(uuid,text,text,text,text,text,date),
  public.record_retirement_event(uuid,uuid,text,date,text,text,text,text),
  public.record_retirement_balance(uuid,uuid,date,text,text) to authenticated;
