create table public.ledger_accounts (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null references public.portfolios(id),
  name text not null check (length(btrim(name)) between 1 and 80),
  platform text not null check (length(btrim(platform)) between 1 and 80),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  replaces_asset_id uuid unique,
  created_at timestamptz not null default now(),
  foreign key (replaces_asset_id, portfolio_id) references public.assets(id, portfolio_id),
  unique (portfolio_id, name), unique (id, portfolio_id)
);
create table public.instruments (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null references public.portfolios(id),
  identifier text not null check (length(btrim(identifier)) between 1 and 100),
  name text not null check (length(btrim(name)) between 1 and 100),
  category_id text not null references public.asset_categories(id),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  created_at timestamptz not null default now(),
  unique (portfolio_id, identifier), unique (id, portfolio_id)
);
create table public.import_jobs (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null references public.portfolios(id),
  source text not null check (length(source) between 1 and 120),
  status text not null check (status in ('review', 'confirmed')),
  draft jsonb not null check (jsonb_typeof(draft) = 'array' and jsonb_array_length(draft) between 1 and 200),
  imported_count integer not null default 0,
  created_at timestamptz not null default clock_timestamp()
);
create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  seq bigint generated always as identity unique,
  portfolio_id uuid not null references public.portfolios(id),
  account_id uuid not null,
  instrument_id uuid,
  to_account_id uuid,
  kind text not null check (kind in ('deposit','withdrawal','buy','sell','dividend','interest','fee','transfer','cash_transfer','fx','split','void')),
  occurred_on date not null check (occurred_on <= current_date),
  external_id text not null check (length(btrim(external_id)) between 1 and 160),
  quantity numeric(38,18) not null default 0,
  amount numeric(38,18) not null default 0 check (amount >= 0),
  fee numeric(38,18) not null default 0 check (fee >= 0),
  receive_amount numeric(38,18) not null default 0 check (receive_amount >= 0),
  fee_quantity numeric(38,18) not null default 0 check (fee_quantity >= 0),
  reverses_id uuid unique,
  import_job_id uuid not null references public.import_jobs(id),
  source text not null check (length(btrim(source)) between 1 and 120),
  actor_id uuid not null default auth.uid() references public.profiles(id),
  created_at timestamptz not null default clock_timestamp(),
  foreign key (account_id,portfolio_id) references public.ledger_accounts(id,portfolio_id),
  foreign key (to_account_id,portfolio_id) references public.ledger_accounts(id,portfolio_id),
  foreign key (instrument_id,portfolio_id) references public.instruments(id,portfolio_id),
  unique (id,portfolio_id),
  foreign key (reverses_id,portfolio_id) references public.transactions(id,portfolio_id),
  unique (account_id,external_id)
);
create index transactions_history on public.transactions(portfolio_id,occurred_on,seq);
create table public.ledger_postings (
  id bigint generated always as identity primary key,
  portfolio_id uuid not null references public.portfolios(id),
  transaction_id uuid not null,
  account_id uuid,
  commodity text not null,
  bucket text not null check (bucket in ('cash','position','control')),
  units numeric(38,18) not null,
  foreign key (transaction_id,portfolio_id) references public.transactions(id,portfolio_id),
  foreign key (account_id,portfolio_id) references public.ledger_accounts(id,portfolio_id)
);
create index postings_account on public.ledger_postings(portfolio_id,account_id,commodity);
create table public.market_prices (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null references public.portfolios(id),
  instrument_id uuid not null,
  effective_on date not null check (effective_on <= current_date),
  price numeric(38,18) not null check (price >= 0),
  source text not null check (length(btrim(source)) between 1 and 120),
  created_at timestamptz not null default clock_timestamp(),
  foreign key (instrument_id,portfolio_id) references public.instruments(id,portfolio_id)
);
create index prices_history on public.market_prices(portfolio_id,instrument_id,effective_on desc,created_at desc);
create table public.exchange_rates (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null references public.portfolios(id),
  currency text not null check (currency ~ '^[A-Z]{3}$' and currency <> 'INR'),
  effective_on date not null check (effective_on <= current_date),
  rate numeric(38,18) not null check (rate > 0),
  source text not null check (length(btrim(source)) between 1 and 120),
  created_at timestamptz not null default clock_timestamp()
);
create index fx_history on public.exchange_rates(portfolio_id,currency,effective_on desc,created_at desc);
create table public.portfolio_snapshots (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null references public.portfolios(id),
  effective_on date not null check (effective_on <= current_date),
  payload jsonb not null,
  created_at timestamptz not null default clock_timestamp()
);

do $$
declare t text;
begin
  foreach t in array array['ledger_accounts','instruments','import_jobs','transactions','ledger_postings','market_prices','exchange_rates','portfolio_snapshots'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all on public.%I from anon, authenticated',t);
    execute format('grant select on public.%I to authenticated',t);
    execute format('create policy member_read on public.%I for select to authenticated using (private.is_member(portfolio_id))',t);
  end loop;
  foreach t in array array['ledger_accounts','instruments','import_jobs','market_prices','exchange_rates','portfolio_snapshots'] loop
    execute format('create trigger audit_change after insert on public.%I for each row execute function private.record_change()',t);
  end loop;
end;
$$;

create view public.transaction_entries with (security_invoker=true) as
select id,seq,portfolio_id,account_id,instrument_id,to_account_id,kind,occurred_on,external_id,
  quantity::text as quantity,amount::text as amount,fee::text as fee,
  receive_amount::text as receive_amount,fee_quantity::text as fee_quantity,
  reverses_id,source,created_at from public.transactions;
create view public.price_entries with (security_invoker=true) as
select id,portfolio_id,instrument_id,effective_on,price::text as price,source,created_at from public.market_prices;
create view public.fx_entries with (security_invoker=true) as
select id,portfolio_id,currency,effective_on,rate::text as rate,source,created_at from public.exchange_rates;
revoke all on public.transaction_entries,public.price_entries,public.fx_entries from anon,authenticated;
grant select on public.transaction_entries,public.price_entries,public.fx_entries to authenticated;

create function public.create_ledger_entity(target uuid, entity_kind text, data jsonb) returns uuid
language plpgsql security definer set search_path='' as $$
declare result uuid; manual_id uuid;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  perform pg_advisory_xact_lock(hashtextextended(target::text,0));
  if entity_kind = 'account' then
    manual_id := nullif(data->>'replacesAssetId','')::uuid;
    if manual_id is not null then
      if not exists(select 1 from public.assets where id=manual_id and portfolio_id=target and kind='asset' and archived_at is null) then
        raise exception 'Select an active manual asset to replace';
      end if;
      update public.assets set archived_at=clock_timestamp() where id=manual_id;
    end if;
    insert into public.ledger_accounts(portfolio_id,name,platform,currency,replaces_asset_id)
    values(target,btrim(data->>'name'),btrim(data->>'platform'),data->>'currency',manual_id) returning id into result;
  elsif entity_kind = 'instrument' then
    if not exists(select 1 from public.asset_categories where id=data->>'categoryId' and kind='asset' and is_investment) then
      raise exception 'Select an investment category';
    end if;
    insert into public.instruments(portfolio_id,identifier,name,category_id,currency)
    values(target,upper(btrim(data->>'identifier')),btrim(data->>'name'),data->>'categoryId',data->>'currency') returning id into result;
  else raise exception 'Unknown ledger entity';
  end if;
  return result;
end;
$$;

create function public.save_observation(target uuid, observation_kind text, data jsonb) returns uuid
language plpgsql security definer set search_path='' as $$
declare result uuid; value numeric;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if jsonb_typeof(data->'value') <> 'string' or (data->>'value') !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$' then raise exception 'Use a plain decimal string'; end if;
  value := (data->>'value')::numeric;
  if observation_kind='price' then
    insert into public.market_prices(portfolio_id,instrument_id,effective_on,price,source)
    values(target,(data->>'instrumentId')::uuid,(data->>'date')::date,value,data->>'source') returning id into result;
  elsif observation_kind='fx' then
    insert into public.exchange_rates(portfolio_id,currency,effective_on,rate,source)
    values(target,data->>'currency',(data->>'date')::date,value,data->>'source') returning id into result;
  else raise exception 'Unknown observation type';
  end if;
  return result;
end;
$$;

create function private.post_pair(p uuid,t uuid,a uuid,c text,b text,v numeric) returns void
language sql security definer set search_path='' as $$
  insert into public.ledger_postings(portfolio_id,transaction_id,account_id,commodity,bucket,units)
  values(p,t,a,c,b,v),(p,t,null,c,'control',-v);
$$;
create function public.stage_ledger_import(target uuid, source_name text, rows jsonb) returns uuid
language plpgsql security definer set search_path='' as $$
declare result uuid;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if pg_column_size(rows)>1048576 then raise exception 'Import exceeds review limit'; end if;
  insert into public.import_jobs(portfolio_id,source,status,draft) values(target,source_name,'review',rows) returning id into result;
  return result;
end;
$$;

create function public.post_ledger_events(target uuid, rows jsonb, review_job uuid default null) returns integer
language plpgsql security definer set search_path='' as $$
declare
  e jsonb; k text; a public.ledger_accounts; dest public.ledger_accounts;
  q numeric; m numeric; f numeric; received numeric; fq numeric;
  i uuid; to_id uuid; rev uuid; tid uuid; job uuid; count_added integer:=0; field text;
  old public.transactions; event_date date; existing_draft jsonb;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if jsonb_typeof(rows)<>'array' or jsonb_array_length(rows) not between 1 and 200 or pg_column_size(rows)>1048576 then raise exception 'Review between 1 and 200 events'; end if;
  perform pg_advisory_xact_lock(hashtextextended(target::text,0));
  if review_job is not null then
    select draft into existing_draft from public.import_jobs where id=review_job and portfolio_id=target and status='review' for update;
    if existing_draft is null or existing_draft<>rows then raise exception 'Import review is missing, changed or already confirmed'; end if;
    job:=review_job;
  else
    insert into public.import_jobs(portfolio_id,source,status,draft) values(target,'Manual ledger entry','confirmed',rows) returning id into job;
  end if;
  for e in select value from jsonb_array_elements(rows) loop
    foreach field in array array['quantity','amount','fee','receiveAmount','feeQuantity'] loop
      if e ? field and (jsonb_typeof(e->field)<>'string' or (e->>field) !~ '^-?[0-9]{1,18}(\.[0-9]{1,18})?$') then raise exception 'Financial inputs must be bounded decimal strings'; end if;
    end loop;
    k:=e->>'kind'; q:=coalesce((e->>'quantity')::numeric,0); m:=coalesce((e->>'amount')::numeric,0);
    f:=coalesce((e->>'fee')::numeric,0); received:=coalesce((e->>'receiveAmount')::numeric,0); fq:=coalesce((e->>'feeQuantity')::numeric,0);
    i:=nullif(e->>'instrumentId','')::uuid; to_id:=nullif(e->>'toAccountId','')::uuid; rev:=nullif(e->>'reversesId','')::uuid;
    event_date:=(e->>'date')::date;
    select * into a from public.ledger_accounts where id=(e->>'accountId')::uuid and portfolio_id=target;
    if a.id is null then raise exception 'Account access denied'; end if;
    if m<0 or f<0 or received<0 or fq<0 then raise exception 'Amounts and fees must be non-negative'; end if;
    if (k in ('buy','sell','transfer','split')) <> (i is not null) and not (k='dividend') then raise exception 'Instrument does not match event type'; end if;
    if (k in ('transfer','cash_transfer','fx')) <> (to_id is not null) or to_id=a.id then raise exception 'Destination does not match event type'; end if;
    if to_id is not null then
      select * into dest from public.ledger_accounts where id=to_id and portfolio_id=target;
      if dest.id is null then raise exception 'Destination access denied'; end if;
      if k='cash_transfer' and dest.currency<>a.currency then raise exception 'Use FX for different cash currencies'; end if;
      if k='fx' and dest.currency=a.currency then raise exception 'FX requires different currencies'; end if;
    end if;
    if k in ('buy','sell','transfer') and q<=0 then raise exception 'Quantity must be positive'; end if;
    if k='split' and q=0 then raise exception 'Enter a signed unit adjustment'; end if;
    if k not in ('buy','sell','transfer','split') and q<>0 then raise exception 'Unexpected quantity'; end if;
    if k in ('deposit','withdrawal','buy','sell','dividend','interest','fee','cash_transfer','fx') and m<=0 then raise exception 'Amount must be positive'; end if;
    if k in ('transfer','split','void') and m<>0 then raise exception 'Unexpected amount'; end if;
    if k in ('deposit','withdrawal','fee','split','void') and f<>0 then raise exception 'Record this fee separately'; end if;
    if k in ('sell','dividend','interest') and f>m then raise exception 'Fee exceeds proceeds'; end if;
    if (k='fx' and received<=0) or (k<>'fx' and received<>0) then raise exception 'Unexpected FX receipt'; end if;
    if k<>'transfer' and fq<>0 then raise exception 'Network fee quantity only applies to transfers'; end if;
    if (k='void') <> (rev is not null) then raise exception 'Correction must reference an event'; end if;
    if rev is not null and not exists(select 1 from public.transactions where id=rev and portfolio_id=target and account_id=a.id and kind<>'void') then raise exception 'Correction target not found'; end if;
    select * into old from public.transactions where account_id=a.id and external_id=e->>'externalId';
    if old.id is not null then
      if old.kind is distinct from k or old.occurred_on is distinct from event_date or old.instrument_id is distinct from i or old.to_account_id is distinct from to_id or old.quantity<>q or old.amount<>m or old.fee<>f or old.receive_amount<>received or old.fee_quantity<>fq or old.reverses_id is distinct from rev then
        raise exception 'Existing external ID has different contents; review the conflict';
      end if;
      continue;
    end if;
    insert into public.transactions(portfolio_id,account_id,instrument_id,to_account_id,kind,occurred_on,external_id,quantity,amount,fee,receive_amount,fee_quantity,reverses_id,import_job_id,source)
    values(target,a.id,i,to_id,k,event_date,e->>'externalId',q,m,f,received,fq,rev,job,e->>'source') returning id into tid;
    count_added:=count_added+1;
    if k in ('deposit','dividend','interest','sell') then perform private.post_pair(target,tid,a.id,'cash:'||a.currency,'cash',m-f); end if;
    if k in ('withdrawal','fee','buy','cash_transfer','fx') then perform private.post_pair(target,tid,a.id,'cash:'||a.currency,'cash',-m-f); end if;
    if k='transfer' and f>0 then perform private.post_pair(target,tid,a.id,'cash:'||a.currency,'cash',-f); end if;
    if k in ('buy','split') then perform private.post_pair(target,tid,a.id,'unit:'||i::text,'position',q); end if;
    if k='sell' then perform private.post_pair(target,tid,a.id,'unit:'||i::text,'position',-q); end if;
    if k='transfer' then
      perform private.post_pair(target,tid,a.id,'unit:'||i::text,'position',-q-fq);
      perform private.post_pair(target,tid,to_id,'unit:'||i::text,'position',q);
    end if;
    if k in ('cash_transfer','fx') then perform private.post_pair(target,tid,to_id,'cash:'||dest.currency,'cash',case when k='fx' then received else m end); end if;
  end loop;
  if exists (
    with event_units as (
      select t.id,t.occurred_on,t.seq,t.kind,p.account_id,p.commodity,sum(p.units) as units
      from public.ledger_postings p join public.transactions t on t.id=p.transaction_id
      where t.portfolio_id=target and p.bucket in ('cash','position')
        and not exists(select 1 from public.transactions v where v.reverses_id=t.id)
      group by t.id,p.account_id,p.commodity
    ), balances as (
      select *,sum(units) over(partition by account_id,commodity order by occurred_on,seq) as balance from event_units
    ) select 1 from balances where balance<0 or (kind='split' and (balance<=0 or balance-units<=0))
  ) then raise exception 'Insufficient cash or units in chronological history; record funding first and review corrections'; end if;
  update public.import_jobs set status='confirmed',imported_count=count_added where id=job;
  return count_added;
end;
$$;

create function public.capture_portfolio_snapshot(target uuid, snapshot_date date) returns uuid
language plpgsql security definer set search_path='' as $$
declare result uuid; a numeric:=0; l numeric:=0; missing integer:=0; r record; v numeric; fx numeric;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if snapshot_date is null or snapshot_date>current_date then raise exception 'Invalid snapshot date'; end if;
  perform pg_advisory_xact_lock(hashtextextended(target::text,0));
  for r in
    select x.kind,y.amount from public.assets x left join lateral (
      select amount from public.asset_valuations where asset_id=x.id and effective_on<=snapshot_date order by effective_on desc,created_at desc,id desc limit 1
    ) y on true where x.portfolio_id=target and (x.archived_at is null or x.archived_at::date>snapshot_date)
      and not exists(select 1 from public.ledger_accounts z where z.replaces_asset_id=x.id)
  loop
    if r.amount is null then missing:=missing+1;
    elsif r.kind='liability' then l:=l+r.amount; else a:=a+r.amount; end if;
  end loop;
  for r in
    select p.account_id,p.commodity,p.bucket,sum(p.units) as quantity
    from public.ledger_postings p join public.transactions t on t.id=p.transaction_id
    where t.portfolio_id=target and t.occurred_on<=snapshot_date and p.bucket in ('cash','position')
      and not exists(select 1 from public.transactions z where z.reverses_id=t.id)
    group by p.account_id,p.commodity,p.bucket having sum(p.units)<>0
  loop
    v:=null; fx:=null;
    if r.bucket='cash' then
      select case when c.currency='INR' then 1 else (
        select rate from public.exchange_rates where portfolio_id=target and currency=c.currency
          and effective_on between snapshot_date-7 and snapshot_date order by effective_on desc,created_at desc,id desc limit 1
      ) end into fx from public.ledger_accounts c where id=r.account_id;
      v:=r.quantity*fx;
    else
      select r.quantity*p.price*(case when i.currency='INR' then 1 else (
        select rate from public.exchange_rates where portfolio_id=target and currency=i.currency
          and effective_on between snapshot_date-7 and snapshot_date order by effective_on desc,created_at desc,id desc limit 1
      ) end) into v from public.instruments i join lateral (
        select price from public.market_prices where instrument_id=i.id and effective_on<=snapshot_date order by effective_on desc,created_at desc,id desc limit 1
      ) p on true where i.id=substring(r.commodity from 6)::uuid;
    end if;
    if v is null then missing:=missing+1; else a:=a+v; end if;
  end loop;
  insert into public.portfolio_snapshots(portfolio_id,effective_on,payload)
  values(target,snapshot_date,jsonb_build_object('assets',a::text,'liabilities',l::text,'netWorth',(a-l)::text,'missing',missing,'method','Stored manual valuations plus ledger positions/cash; FX prior 7 days'))
  returning id into result;
  return result;
end;
$$;

revoke all on function private.post_pair(uuid,uuid,uuid,text,text,numeric) from public,anon,authenticated;
revoke all on function public.create_ledger_entity(uuid,text,jsonb),public.save_observation(uuid,text,jsonb),
  public.stage_ledger_import(uuid,text,jsonb),public.post_ledger_events(uuid,jsonb,uuid),public.capture_portfolio_snapshot(uuid,date) from public,anon;
grant execute on function public.create_ledger_entity(uuid,text,jsonb),public.save_observation(uuid,text,jsonb),
  public.stage_ledger_import(uuid,text,jsonb),public.post_ledger_events(uuid,jsonb,uuid),public.capture_portfolio_snapshot(uuid,date) to authenticated;
