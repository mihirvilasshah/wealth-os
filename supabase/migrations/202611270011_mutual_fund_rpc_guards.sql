create or replace function public.create_mutual_fund_scheme(target uuid, source text, amfi_code text, isin text, name text, fund_house text, category text, plan text)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if $2 not in ('manual','cams','kfintech','mf_central','amfi','groww','fundzbazar') then raise exception 'Unsupported MF source'; end if;
  if $8 not in ('Regular','Direct') then raise exception 'Invalid mutual fund plan'; end if;
  if $3 is null and $4 is null then raise exception 'AMFI code or ISIN is required'; end if;
  if nullif($3,'') is not null then
    select m.id into result from public.mutual_fund_schemes m where m.portfolio_id=$1 and m.amfi_code=nullif($3,'') limit 1;
  end if;
  if result is null and nullif($4,'') is not null then
    select m.id into result from public.mutual_fund_schemes m where m.portfolio_id=$1 and m.isin=nullif($4,'') limit 1;
  end if;
  if result is null then
    insert into public.mutual_fund_schemes(portfolio_id,source,amfi_code,isin,name,fund_house,category,plan)
    values($1,$2,nullif($3,''),nullif($4,''),btrim($5),btrim($6),btrim($7),$8)
    returning id into result;
  end if;
  return result;
end;
$$;

create or replace function public.add_mutual_fund_nav(target uuid, scheme uuid, effective_on date, nav text, source text)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid; value numeric;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if $4 !~ '^[0-9]{1,18}(\.[0-9]{1,18})?$' then raise exception 'NAV must be a bounded decimal string'; end if;
  value:=$4::numeric;
  if $3>current_date or value<=0 then raise exception 'Invalid NAV observation'; end if;
  insert into public.mutual_fund_nav(portfolio_id,scheme_id,effective_on,nav,source)
  values($1,$2,$3,value,btrim($5)) returning id into result;
  return result;
end;
$$;

create or replace function public.create_mutual_fund_folio(target uuid, scheme uuid, folio_number text, account_label text, source text)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  select f.id into result from public.mutual_fund_folios f
    where f.portfolio_id=$1 and f.scheme_id=$2 and f.folio_number=btrim($3) limit 1;
  if result is not null then
    update public.mutual_fund_folios set account_label=btrim($4),source=btrim($5) where id=result;
  else
    insert into public.mutual_fund_folios(portfolio_id,scheme_id,folio_number,account_label,source)
    values($1,$2,btrim($3),btrim($4),btrim($5)) returning id into result;
  end if;
  return result;
end;
$$;

create or replace function public.record_mutual_fund_document(target uuid, storage_path text, original_name text, mime_type text,
  byte_size integer, sha256 text, source text, status text, extraction_method text, extraction_error_code text, payload jsonb)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if $5<1 or $5>10485760 then raise exception 'Document size limit exceeded'; end if;
  if $6 !~ '^[a-f0-9]{64}$' then raise exception 'Invalid document digest'; end if;
  if $4 not in ('application/pdf','text/csv','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','image/jpeg','image/png') then
    raise exception 'Unsupported document MIME';
  end if;
  if $8 not in ('review','unsupported','confirmed','rejected') then raise exception 'Invalid document status'; end if;
  select d.id into result from public.mutual_fund_documents d where d.portfolio_id=$1 and d.sha256=$6 limit 1;
  if result is not null then
    update public.mutual_fund_documents set status=$8,payload=coalesce($11,'{}'::jsonb),updated_at=clock_timestamp() where id=result;
  else
    insert into public.mutual_fund_documents(portfolio_id,storage_path,original_name,mime_type,byte_size,sha256,source,status,extraction_method,extraction_error_code,payload)
    values($1,btrim($2),btrim($3),$4,$5,$6,btrim($7),$8,$9,nullif($10,''),coalesce($11,'{}'::jsonb))
    returning id into result;
  end if;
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
