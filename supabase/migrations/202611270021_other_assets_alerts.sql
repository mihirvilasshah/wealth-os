create table public.other_asset_positions (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null references public.portfolios(id),
  kind text not null check (kind in ('gold','silver','sgb','fd','rd','govt_security','corporate_bond','banking','cash','insurance','business','art','collectible','vehicle','personal_use','other')),
  name text not null check (length(btrim(name)) between 1 and 160),
  institution text not null check (length(btrim(institution)) between 1 and 160),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  quantity numeric(38,18) not null default 0,
  principal numeric(38,18) not null default 0 check (principal>=0),
  interest_rate numeric(38,18) not null default 0 check (interest_rate>=0),
  maturity_on date,
  source text not null check (length(btrim(source)) between 1 and 160),
  status text not null default 'active' check (status in ('active','closed','matured')),
  created_at timestamptz not null default clock_timestamp(),
  unique (id,portfolio_id),
  unique (portfolio_id,kind,name,institution)
);

create table public.other_asset_observations (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null,
  position_id uuid not null,
  effective_on date not null check (effective_on<=current_date),
  value numeric(38,18) not null check (value>=0),
  source text not null check (length(btrim(source)) between 1 and 160),
  created_at timestamptz not null default clock_timestamp(),
  foreign key (position_id,portfolio_id) references public.other_asset_positions(id,portfolio_id),
  unique (id,portfolio_id)
);

create table public.other_asset_events (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null,
  position_id uuid not null,
  kind text not null check (kind in ('deposit','withdrawal','interest','dividend','purchase','sale','maturity','fee','other')),
  occurred_on date not null check (occurred_on<=current_date),
  external_id text not null check (length(btrim(external_id)) between 1 and 160),
  amount numeric(38,18) not null check (amount>=0),
  fee numeric(38,18) not null default 0 check (fee>=0),
  source text not null check (length(btrim(source)) between 1 and 120),
  created_at timestamptz not null default clock_timestamp(),
  foreign key (position_id,portfolio_id) references public.other_asset_positions(id,portfolio_id),
  unique (id,portfolio_id),
  unique (position_id,external_id)
);

create table public.portfolio_alert_preferences (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null unique references public.portfolios(id),
  maturity_days integer not null default 60 check (maturity_days between 1 and 365),
  valuation_stale_days integer not null default 30 check (valuation_stale_days between 1 and 365),
  sync_stale_hours integer not null default 24 check (sync_stale_hours between 1 and 720),
  enabled boolean not null default true,
  updated_at timestamptz not null default clock_timestamp()
);

create table public.portfolio_alerts (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null references public.portfolios(id),
  kind text not null check (kind in ('maturity','valuation_stale','sync_stale','missing_coverage','concentration')),
  severity text not null check (severity in ('info','warning','critical')),
  title text not null check (length(btrim(title)) between 1 and 160),
  message text not null check (length(btrim(message)) between 1 and 500),
  effective_on date not null check (effective_on<=current_date),
  source_ref text,
  acknowledged_at timestamptz,
  created_at timestamptz not null default clock_timestamp(),
  unique (id,portfolio_id)
);

alter table public.other_asset_positions enable row level security;
alter table public.other_asset_observations enable row level security;
alter table public.other_asset_events enable row level security;
alter table public.portfolio_alert_preferences enable row level security;
alter table public.portfolio_alerts enable row level security;

revoke all on public.other_asset_positions,public.other_asset_observations,public.other_asset_events,
  public.portfolio_alert_preferences,public.portfolio_alerts from anon,authenticated;
grant select on public.other_asset_positions,public.other_asset_observations,public.other_asset_events,
  public.portfolio_alert_preferences,public.portfolio_alerts to authenticated;

do $$ declare t text; begin
  foreach t in array array['other_asset_positions','other_asset_observations','other_asset_events','portfolio_alert_preferences','portfolio_alerts'] loop
    execute format('create policy phase7_member_read_%1$s on public.%1$I for select to authenticated using (private.is_member(portfolio_id))',t);
  end loop;
end $$;

create view public.other_asset_position_entries with (security_invoker=true) as
select id,portfolio_id,kind,name,institution,currency,quantity::text as quantity,
  principal::text as principal,interest_rate::text as interest_rate,maturity_on,source,status,created_at
from public.other_asset_positions;
create view public.other_asset_observation_entries with (security_invoker=true) as
select id,portfolio_id,position_id,effective_on,value::text as value,source,created_at
from public.other_asset_observations;
create view public.other_asset_event_entries with (security_invoker=true) as
select id,portfolio_id,position_id,kind,occurred_on,external_id,amount::text as amount,fee::text as fee,source,created_at
from public.other_asset_events;
revoke all on public.other_asset_position_entries,public.other_asset_observation_entries,public.other_asset_event_entries from anon,authenticated;
grant select on public.other_asset_position_entries,public.other_asset_observation_entries,public.other_asset_event_entries to authenticated;

create function public.create_other_asset_position(target uuid, kind text, name text, institution text, currency text,
  quantity text, principal text, interest_rate text, maturity_on text, source text)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid; maturity date;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if kind not in ('gold','silver','sgb','fd','rd','govt_security','corporate_bond','banking','cash','insurance','business','art','collectible','vehicle','personal_use','other') then raise exception 'Invalid other-asset type'; end if;
  if currency !~ '^[A-Z]{3}$' or quantity !~ '^[-]?[0-9]{1,18}(\.[0-9]{1,18})?$'
    or principal !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$' or interest_rate !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$' then raise exception 'Invalid other-asset decimal'; end if;
  if nullif(maturity_on,'') is not null then maturity:=maturity_on::date; end if;
  select p.id into result from public.other_asset_positions p
    where p.portfolio_id=$1 and p.kind=$2 and p.name=btrim($3) and p.institution=btrim($4) limit 1;
  if result is not null then
    update public.other_asset_positions set currency=$5,quantity=$6::numeric,principal=$7::numeric,
      interest_rate=$8::numeric,maturity_on=maturity,source=btrim($10) where id=result;
  else
    insert into public.other_asset_positions(portfolio_id,kind,name,institution,currency,quantity,principal,interest_rate,maturity_on,source)
    values(target,kind,btrim(name),btrim(institution),currency,quantity::numeric,principal::numeric,interest_rate::numeric,maturity,btrim(source))
    returning id into result;
  end if;
  return result;
end;
$$;

create function public.record_other_asset_observation(target uuid, position_id uuid, effective_on date, value text, source text)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if not exists(select 1 from public.other_asset_positions where id=position and portfolio_id=target) then raise exception 'Other asset not found'; end if;
  if value !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$' or effective_on>current_date then raise exception 'Invalid other-asset observation'; end if;
  insert into public.other_asset_observations(portfolio_id,position_id,effective_on,value,source)
  values(target,position,effective_on,value::numeric,btrim(source)) returning id into result;
  return result;
end;
$$;

create function public.record_other_asset_event(target uuid, position_id uuid, kind text, occurred_on date, external_id text, amount text, fee text, source text)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid; old public.other_asset_events;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if not exists(select 1 from public.other_asset_positions where id=position and portfolio_id=target) then raise exception 'Other asset not found'; end if;
  if kind not in ('deposit','withdrawal','interest','dividend','purchase','sale','maturity','fee','other') then raise exception 'Invalid other-asset event'; end if;
  if amount !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$' or fee !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$' or occurred_on>current_date then raise exception 'Invalid other-asset event'; end if;
  select e.* into old from public.other_asset_events e where e.position_id=$2 and e.external_id=btrim($5);
  if old.id is not null then
    if old.kind is distinct from $3 or old.occurred_on is distinct from $4 or old.amount<>$6::numeric or old.fee<>$7::numeric then raise exception 'Existing other-asset reference has different contents'; end if;
    return old.id;
  end if;
  insert into public.other_asset_events(portfolio_id,position_id,kind,occurred_on,external_id,amount,fee,source)
  values(target,position,kind,occurred_on,btrim(external_id),amount::numeric,fee::numeric,btrim(source)) returning id into result;
  return result;
end;
$$;

create function public.save_alert_preferences(target uuid, maturity_days integer, valuation_stale_days integer, sync_stale_hours integer, enabled boolean)
returns void language plpgsql security definer set search_path='' as $$
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if maturity_days not between 1 and 365 or valuation_stale_days not between 1 and 365 or sync_stale_hours not between 1 and 720 then raise exception 'Invalid alert preference'; end if;
  insert into public.portfolio_alert_preferences(portfolio_id,maturity_days,valuation_stale_days,sync_stale_hours,enabled)
  values(target,maturity_days,valuation_stale_days,sync_stale_hours,enabled)
  on conflict(portfolio_id) do update set maturity_days=excluded.maturity_days,valuation_stale_days=excluded.valuation_stale_days,
    sync_stale_hours=excluded.sync_stale_hours,enabled=excluded.enabled,updated_at=clock_timestamp();
end;
$$;

create function public.record_portfolio_alert(target uuid, kind text, severity text, title text, message text, effective_on date, source_ref text)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if kind not in ('maturity','valuation_stale','sync_stale','missing_coverage','concentration') or severity not in ('info','warning','critical') then raise exception 'Invalid alert'; end if;
  insert into public.portfolio_alerts(portfolio_id,kind,severity,title,message,effective_on,source_ref)
  values(target,kind,severity,btrim(title),btrim(message),effective_on,nullif(source_ref,'')) returning id into result;
  return result;
end;
$$;

revoke all on function public.create_other_asset_position(uuid,text,text,text,text,text,text,text,text,text),
  public.record_other_asset_observation(uuid,uuid,date,text,text),
  public.record_other_asset_event(uuid,uuid,text,date,text,text,text,text),
  public.save_alert_preferences(uuid,integer,integer,integer,boolean),
  public.record_portfolio_alert(uuid,text,text,text,text,date,text) from public,anon;
grant execute on function public.create_other_asset_position(uuid,text,text,text,text,text,text,text,text,text),
  public.record_other_asset_observation(uuid,uuid,date,text,text),
  public.record_other_asset_event(uuid,uuid,text,date,text,text,text,text),
  public.save_alert_preferences(uuid,integer,integer,integer,boolean),
  public.record_portfolio_alert(uuid,text,text,text,text,date,text) to authenticated;
