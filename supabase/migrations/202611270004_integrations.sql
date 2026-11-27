create table public.integration_connections (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null references public.portfolios(id),
  provider text not null check (provider in (
    'binance','coindcx','zerodha','groww','vested','indmoney','cams','kfintech','mf_central','amfi','manual'
  )),
  mode text not null check (mode in ('api','import','manual')),
  status text not null check (status in ('configured','verifying','connected','error','disconnected','import_ready','manual_ready','unverified')),
  label text not null check (length(btrim(label)) between 1 and 100),
  scopes text[] not null default '{}',
  key_fingerprint text,
  last_attempt_at timestamptz,
  last_success_at timestamptz,
  last_error_code text,
  record_count integer not null default 0 check (record_count >= 0),
  is_live_adapter boolean not null default false,
  created_at timestamptz not null default clock_timestamp(),
  updated_at timestamptz not null default clock_timestamp(),
  unique (portfolio_id,provider,label),
  unique (id,portfolio_id)
);

create table public.integration_credentials (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null,
  connection_id uuid not null,
  encrypted_payload bytea not null check (octet_length(encrypted_payload) between 1 and 8192),
  nonce bytea not null check (octet_length(nonce)=12),
  key_version integer not null check (key_version between 1 and 65535),
  fingerprint text not null check (length(fingerprint)=64),
  created_at timestamptz not null default clock_timestamp(),
  updated_at timestamptz not null default clock_timestamp(),
  unique (connection_id),
  foreign key (connection_id,portfolio_id) references public.integration_connections(id,portfolio_id)
);

create table public.integration_sync_attempts (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null,
  connection_id uuid not null,
  status text not null check (status in ('started','succeeded','failed','partial','disconnected')),
  started_at timestamptz not null default clock_timestamp(),
  completed_at timestamptz,
  error_code text,
  cursor_value text,
  record_count integer not null default 0 check (record_count >= 0),
  payload jsonb not null default '{}'::jsonb,
  foreign key (connection_id,portfolio_id) references public.integration_connections(id,portfolio_id)
);

create table public.integration_observations (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null,
  connection_id uuid not null,
  provider text not null,
  external_id text not null check (length(btrim(external_id)) between 1 and 200),
  kind text not null check (kind in ('balance','holding','trade','income','withdrawal','deposit','fee')),
  observed_on date not null check (observed_on <= current_date),
  source_ref text not null check (length(btrim(source_ref)) between 1 and 200),
  payload jsonb not null,
  recorded_at timestamptz not null default clock_timestamp(),
  foreign key (connection_id,portfolio_id) references public.integration_connections(id,portfolio_id),
  unique (portfolio_id,provider,kind,external_id),
  unique (id,portfolio_id)
);

create index integration_connections_portfolio on public.integration_connections(portfolio_id,provider);
create index integration_attempts_connection on public.integration_sync_attempts(connection_id,started_at desc);
create index integration_observations_lookup on public.integration_observations(portfolio_id,provider,kind,observed_on desc);

alter table public.integration_connections enable row level security;
alter table public.integration_sync_attempts enable row level security;
alter table public.integration_observations enable row level security;
alter table public.integration_credentials enable row level security;

revoke all on public.integration_connections,public.integration_credentials,public.integration_sync_attempts,public.integration_observations
  from anon,authenticated;
grant select on public.integration_connections,public.integration_sync_attempts,public.integration_observations to authenticated;

create policy integration_member_read on public.integration_connections for select to authenticated
  using (private.is_member(portfolio_id));
create policy integration_attempt_member_read on public.integration_sync_attempts for select to authenticated
  using (private.is_member(portfolio_id));
create policy integration_observation_member_read on public.integration_observations for select to authenticated
  using (private.is_member(portfolio_id));
-- Credentials intentionally have no client SELECT/INSERT/UPDATE/DELETE grant or policy.

create trigger audit_integration_connection after insert or update on public.integration_connections
  for each row execute function private.record_change();

create function public.create_integration_connection(target uuid, provider text, mode text, label text, scopes text[])
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid; clean_scopes text[];
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if provider not in ('binance','coindcx','zerodha','groww','vested','indmoney','cams','kfintech','mf_central','amfi','manual') then
    raise exception 'Unsupported provider';
  end if;
  if mode not in ('api','import','manual') then raise exception 'Unsupported integration mode'; end if;
  if provider='manual' and mode<>'manual' then raise exception 'Manual provider must use manual mode'; end if;
  if mode='api' and provider in ('vested','indmoney','cams','kfintech','mf_central','amfi','manual') then
    raise exception 'Live adapter not verified for this provider';
  end if;
  if mode='api' and provider='groww' then
    raise exception 'Live adapter not verified for this provider';
  end if;
  clean_scopes := coalesce(scopes,'{}'::text[]);
  insert into public.integration_connections(portfolio_id,provider,mode,status,label,scopes,is_live_adapter)
  values(target,provider,mode,
    case when mode='api' then 'configured' when mode='import' then 'import_ready' else 'manual_ready' end,
    btrim(label),clean_scopes,mode='api' and provider in ('binance','coindcx','zerodha','groww'))
  returning id into result;
  return result;
end;
$$;

create function public.store_integration_secret(target uuid, connection uuid, ciphertext bytea, nonce bytea, key_version integer, fingerprint text)
returns void language plpgsql security definer set search_path='' as $$
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if not exists(select 1 from public.integration_connections where id=connection and portfolio_id=target and mode='api') then
    raise exception 'API connection not found';
  end if;
  if octet_length(ciphertext) not between 1 and 8192 or octet_length(nonce)<>12 or key_version not between 1 and 65535 or length(fingerprint)<>64 then
    raise exception 'Invalid encrypted credential envelope';
  end if;
  insert into public.integration_credentials(portfolio_id,connection_id,encrypted_payload,nonce,key_version,fingerprint)
  values(target,connection,ciphertext,nonce,key_version,fingerprint)
  on conflict(connection_id) do update set encrypted_payload=excluded.encrypted_payload,nonce=excluded.nonce,
    key_version=excluded.key_version,fingerprint=excluded.fingerprint,updated_at=clock_timestamp();
  update public.integration_connections set status='configured',key_fingerprint=fingerprint,last_error_code=null,updated_at=clock_timestamp()
    where id=connection and portfolio_id=target;
end;
$$;

create function public.get_integration_secret(target uuid, connection uuid)
returns table(ciphertext bytea, nonce bytea, key_version integer, fingerprint text)
language plpgsql security definer set search_path='' as $$
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  return query select c.encrypted_payload,c.nonce,c.key_version,c.fingerprint
    from public.integration_credentials c
    join public.integration_connections x on x.id=c.connection_id and x.portfolio_id=c.portfolio_id
    where c.portfolio_id=target and c.connection_id=connection;
end;
$$;

create function public.record_integration_attempt(target uuid, connection uuid, attempt_status text, error_code text,
  record_count integer, cursor_value text, observation_payload jsonb)
returns uuid language plpgsql security definer set search_path='' as $$
declare attempt_id uuid; source public.integration_connections;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  select * into source from public.integration_connections where id=connection and portfolio_id=target;
  if source.id is null then raise exception 'Integration not found'; end if;
  if attempt_status not in ('started','succeeded','failed','partial','disconnected') then raise exception 'Invalid attempt status'; end if;
  if record_count<0 or record_count>10000 then raise exception 'Invalid record count'; end if;
  insert into public.integration_sync_attempts(portfolio_id,connection_id,status,error_code,cursor_value,record_count,payload,
    completed_at,started_at)
  values(target,connection,attempt_status,nullif(error_code,''),nullif(cursor_value,''),record_count,
    coalesce(observation_payload,'{}'::jsonb),
    case when attempt_status='started' then null else clock_timestamp() end,clock_timestamp())
  returning id into attempt_id;
  if attempt_status='started' then
    update public.integration_connections set status='verifying',last_attempt_at=clock_timestamp(),updated_at=clock_timestamp()
      where id=connection;
  elsif attempt_status='succeeded' then
    update public.integration_connections set status='connected',last_attempt_at=clock_timestamp(),last_success_at=clock_timestamp(),
      last_error_code=null,record_count=record_count,updated_at=clock_timestamp() where id=connection;
  elsif attempt_status='partial' then
    update public.integration_connections set status='error',last_attempt_at=clock_timestamp(),last_error_code='PARTIAL_HISTORY',
      record_count=record_count,updated_at=clock_timestamp() where id=connection;
  elsif attempt_status='failed' then
    update public.integration_connections set status='error',last_attempt_at=clock_timestamp(),last_error_code=nullif(error_code,''),
      updated_at=clock_timestamp() where id=connection;
  end if;
  return attempt_id;
end;
$$;

create function public.disconnect_integration(target uuid, connection uuid) returns void
language plpgsql security definer set search_path='' as $$
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if not exists(select 1 from public.integration_connections where id=connection and portfolio_id=target) then
    raise exception 'Integration not found';
  end if;
  delete from public.integration_credentials where portfolio_id=target and connection_id=connection;
  update public.integration_connections set status='disconnected',key_fingerprint=null,last_error_code=null,updated_at=clock_timestamp()
    where id=connection and portfolio_id=target;
  insert into public.integration_sync_attempts(portfolio_id,connection_id,status,completed_at)
    values(target,connection,'disconnected',clock_timestamp());
end;
$$;

create function public.record_integration_observations(target uuid, connection uuid, observed_on date, observations jsonb)
returns integer language plpgsql security definer set search_path='' as $$
declare source public.integration_connections; item jsonb; added integer:=0;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  select * into source from public.integration_connections where id=connection and portfolio_id=target;
  if source.id is null then raise exception 'Integration not found'; end if;
  if jsonb_typeof(observations)<>'array' or jsonb_array_length(observations)>10000 then raise exception 'Invalid observation batch'; end if;
  for item in select value from jsonb_array_elements(observations) loop
    if item->>'externalId' is null or item->>'kind' is null or item->>'sourceRef' is null or jsonb_typeof(item->'payload')<>'object' then
      raise exception 'Invalid observation';
    end if;
    insert into public.integration_observations(portfolio_id,connection_id,provider,external_id,kind,observed_on,source_ref,payload)
    values(target,connection,source.provider,item->>'externalId',item->>'kind',observed_on,item->>'sourceRef',item->'payload')
    on conflict(portfolio_id,provider,kind,external_id) do nothing;
    if found then added:=added+1; end if;
  end loop;
  return added;
end;
$$;

revoke all on function public.create_integration_connection(uuid,text,text,text,text[]) ,
  public.store_integration_secret(uuid,uuid,bytea,bytea,integer,text),
  public.get_integration_secret(uuid,uuid),
  public.record_integration_attempt(uuid,uuid,text,text,integer,text,jsonb),
  public.disconnect_integration(uuid,uuid),
  public.record_integration_observations(uuid,uuid,date,jsonb) from public,anon;
grant execute on function public.create_integration_connection(uuid,text,text,text,text[]),
  public.store_integration_secret(uuid,uuid,bytea,bytea,integer,text),
  public.get_integration_secret(uuid,uuid),
  public.record_integration_attempt(uuid,uuid,text,text,integer,text,jsonb),
  public.disconnect_integration(uuid,uuid),
  public.record_integration_observations(uuid,uuid,date,jsonb) to authenticated;
