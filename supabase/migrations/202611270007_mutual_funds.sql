create table public.mutual_fund_schemes (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null references public.portfolios(id),
  source text not null check (source in ('manual','cams','kfintech','mf_central','amfi','groww','fundzbazar')),
  amfi_code text check (amfi_code is null or length(btrim(amfi_code)) between 1 and 30),
  isin text check (isin is null or isin ~ '^[A-Z0-Z0-9]{12}$'),
  name text not null check (length(btrim(name)) between 1 and 160),
  fund_house text not null check (length(btrim(fund_house)) between 1 and 160),
  category text not null check (length(btrim(category)) between 1 and 80),
  plan text not null default 'Regular' check (plan in ('Regular','Direct')),
  created_at timestamptz not null default clock_timestamp(),
  unique (id,portfolio_id)
);
create unique index mf_scheme_amfi_unique on public.mutual_fund_schemes(portfolio_id,amfi_code) where amfi_code is not null;
create unique index mf_scheme_isin_unique on public.mutual_fund_schemes(portfolio_id,isin) where isin is not null;

create table public.mutual_fund_folios (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null,
  scheme_id uuid not null,
  folio_number text not null check (length(btrim(folio_number)) between 1 and 80),
  account_label text not null check (length(btrim(account_label)) between 1 and 100),
  source text not null check (length(btrim(source)) between 1 and 120),
  status text not null default 'active' check (status in ('active','closed')),
  created_at timestamptz not null default clock_timestamp(),
  foreign key (scheme_id,portfolio_id) references public.mutual_fund_schemes(id,portfolio_id),
  unique (id,portfolio_id),
  unique (portfolio_id,scheme_id,folio_number)
);

create table public.mutual_fund_nav (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null,
  scheme_id uuid not null,
  effective_on date not null check (effective_on<=current_date),
  nav numeric(38,18) not null check (nav>0),
  source text not null check (length(btrim(source)) between 1 and 120),
  source_ref text not null default 'Manual' check (length(btrim(source_ref)) between 1 and 200),
  created_at timestamptz not null default clock_timestamp(),
  foreign key (scheme_id,portfolio_id) references public.mutual_fund_schemes(id,portfolio_id),
  unique (id,portfolio_id)
);
create index mf_nav_history on public.mutual_fund_nav(portfolio_id,scheme_id,effective_on desc,created_at desc,id desc);

create table public.mutual_fund_transactions (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null,
  folio_id uuid not null,
  kind text not null check (kind in ('purchase','sip','redemption','dividend','switch_in','switch_out','corporate_action')),
  occurred_on date not null check (occurred_on<=current_date),
  external_id text not null check (length(btrim(external_id)) between 1 and 160),
  units numeric(38,18) not null,
  amount numeric(38,18) not null check (amount>=0),
  nav numeric(38,18) not null check (nav>0),
  fee numeric(38,18) not null default 0 check (fee>=0),
  source text not null check (length(btrim(source)) between 1 and 120),
  import_job_id uuid,
  created_at timestamptz not null default clock_timestamp(),
  foreign key (folio_id,portfolio_id) references public.mutual_fund_folios(id,portfolio_id),
  unique (id,portfolio_id),
  unique (folio_id,external_id)
);
create index mf_transaction_history on public.mutual_fund_transactions(portfolio_id,folio_id,occurred_on);

create table public.mutual_fund_documents (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null references public.portfolios(id),
  storage_path text not null check (length(btrim(storage_path)) between 1 and 500),
  original_name text not null check (length(btrim(original_name)) between 1 and 255),
  mime_type text not null,
  byte_size integer not null check (byte_size between 1 and 10485760),
  sha256 text not null check (length(sha256)=64),
  source text not null check (length(btrim(source)) between 1 and 120),
  status text not null check (status in ('review','unsupported','confirmed','rejected')),
  extraction_method text not null check (extraction_method in ('none','csv','xlsx','pdf_text','ocr')),
  extraction_error_code text,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default clock_timestamp(),
  updated_at timestamptz not null default clock_timestamp(),
  unique (portfolio_id,sha256)
);

alter table public.mutual_fund_schemes enable row level security;
alter table public.mutual_fund_folios enable row level security;
alter table public.mutual_fund_nav enable row level security;
alter table public.mutual_fund_transactions enable row level security;
alter table public.mutual_fund_documents enable row level security;

revoke all on public.mutual_fund_schemes,public.mutual_fund_folios,public.mutual_fund_nav,
  public.mutual_fund_transactions,public.mutual_fund_documents from anon,authenticated;
grant select on public.mutual_fund_schemes,public.mutual_fund_folios,public.mutual_fund_nav,
  public.mutual_fund_transactions,public.mutual_fund_documents to authenticated;

do $$ declare t text; begin
  foreach t in array array['mutual_fund_schemes','mutual_fund_folios','mutual_fund_nav','mutual_fund_transactions','mutual_fund_documents'] loop
    execute format('create policy mf_member_read_%1$s on public.%1$I for select to authenticated using (private.is_member(portfolio_id))',t);
  end loop;
end $$;

create trigger audit_mf_scheme after insert or update on public.mutual_fund_schemes
  for each row execute function private.record_change();
create trigger audit_mf_document after insert or update on public.mutual_fund_documents
  for each row execute function private.record_change();

create function public.create_mutual_fund_scheme(target uuid, source text, amfi_code text, isin text, name text, fund_house text, category text, plan text)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if source not in ('manual','cams','kfintech','mf_central','amfi','groww','fundzbazar') then raise exception 'Unsupported MF source'; end if;
  if plan not in ('Regular','Direct') then raise exception 'Invalid mutual fund plan'; end if;
  if amfi_code is null and isin is null then raise exception 'AMFI code or ISIN is required'; end if;
  if nullif(amfi_code,'') is not null then
    select id into result from public.mutual_fund_schemes where portfolio_id=target and mutual_fund_schemes.amfi_code=nullif(amfi_code,'') limit 1;
  end if;
  if result is null and nullif(isin,'') is not null then
    select id into result from public.mutual_fund_schemes where portfolio_id=target and mutual_fund_schemes.isin=nullif(isin,'') limit 1;
  end if;
  if result is null then
    insert into public.mutual_fund_schemes(portfolio_id,source,amfi_code,isin,name,fund_house,category,plan)
    values(target,source,nullif(amfi_code,''),nullif(isin,''),btrim(name),btrim(fund_house),btrim(category),plan)
    returning id into result;
  end if;
  return result;
end;
$$;

create function public.create_mutual_fund_folio(target uuid, scheme uuid, folio_number text, account_label text, source text)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  insert into public.mutual_fund_folios(portfolio_id,scheme_id,folio_number,account_label,source)
  values(target,scheme,btrim(folio_number),btrim(account_label),btrim(source))
  on conflict(portfolio_id,scheme_id,folio_number) do update set account_label=excluded.account_label,source=excluded.source
  returning id into result;
  return result;
end;
$$;

create function public.add_mutual_fund_nav(target uuid, scheme uuid, effective_on date, nav text, source text)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid; value numeric;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if nav !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$' then raise exception 'NAV must be a bounded decimal string'; end if;
  value:=nav::numeric;
  if effective_on>current_date or value<=0 then raise exception 'Invalid NAV observation'; end if;
  insert into public.mutual_fund_nav(portfolio_id,scheme_id,effective_on,nav,source)
  values(target,scheme,effective_on,value,btrim(source)) returning id into result;
  return result;
end;
$$;

create function public.record_mutual_fund_document(target uuid, storage_path text, original_name text, mime_type text,
  byte_size integer, sha256 text, source text, status text, extraction_method text, extraction_error_code text, payload jsonb)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if byte_size<1 or byte_size>10485760 then raise exception 'Document size limit exceeded'; end if;
  if sha256 !~ '^[a-f0-9]{64}$' then raise exception 'Invalid document digest'; end if;
  if mime_type not in ('application/pdf','text/csv','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','image/jpeg','image/png') then
    raise exception 'Unsupported document MIME';
  end if;
  if status not in ('review','unsupported','confirmed','rejected') then raise exception 'Invalid document status'; end if;
  insert into public.mutual_fund_documents(portfolio_id,storage_path,original_name,mime_type,byte_size,sha256,source,status,extraction_method,extraction_error_code,payload)
  values(target,btrim(storage_path),btrim(original_name),mime_type,byte_size,sha256,btrim(source),status,extraction_method,nullif(extraction_error_code,''),coalesce(payload,'{}'::jsonb))
  on conflict(portfolio_id,sha256) do update set status=excluded.status,payload=excluded.payload,updated_at=clock_timestamp()
  returning id into result;
  return result;
end;
$$;

revoke all on function public.create_mutual_fund_scheme(uuid,text,text,text,text,text,text,text),
  public.create_mutual_fund_folio(uuid,uuid,text,text,text),
  public.add_mutual_fund_nav(uuid,uuid,date,text,text),
  public.record_mutual_fund_document(uuid,text,text,text,integer,text,text,text,text,text,jsonb) from public,anon;
grant execute on function public.create_mutual_fund_scheme(uuid,text,text,text,text,text,text,text),
  public.create_mutual_fund_folio(uuid,uuid,text,text,text),
  public.add_mutual_fund_nav(uuid,uuid,date,text,text),
  public.record_mutual_fund_document(uuid,text,text,text,integer,text,text,text,text,text,jsonb) to authenticated;
