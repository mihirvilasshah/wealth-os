create or replace function public.create_integration_connection(target uuid, provider text, mode text, label text, scopes text[])
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid; clean_scopes text[];
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if provider not in ('binance','coindcx','zerodha','groww','vested','indmoney','cams','kfintech','mf_central','amfi','manual') then
    raise exception 'Unsupported provider';
  end if;
  if mode not in ('api','import','manual') then raise exception 'Unsupported integration mode'; end if;
  if provider='manual' and mode<>'manual' then raise exception 'Manual provider must use manual mode'; end if;
  if mode='api' and provider not in ('binance','coindcx','zerodha') then
    raise exception 'Live adapter not verified for this provider';
  end if;
  clean_scopes := coalesce(scopes,'{}'::text[]);
  insert into public.integration_connections(portfolio_id,provider,mode,status,label,scopes,is_live_adapter)
  values(target,provider,mode,
    case when mode='api' then 'configured' when mode='import' then 'import_ready' else 'manual_ready' end,
    btrim(label),clean_scopes,mode='api' and provider in ('binance','coindcx','zerodha'))
  returning id into result;
  return result;
end;
$$;

create or replace function public.store_integration_secret(target uuid, connection uuid, ciphertext bytea, nonce bytea, key_version integer, fingerprint text)
returns void language plpgsql security definer set search_path='' as $$
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if not exists(select 1 from public.integration_connections where id=connection and portfolio_id=target and mode='api'
    and provider in ('binance','coindcx','zerodha')) then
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

revoke all on function public.create_integration_connection(uuid,text,text,text,text[]),
  public.store_integration_secret(uuid,uuid,bytea,bytea,integer,text) from public,anon;
grant execute on function public.create_integration_connection(uuid,text,text,text,text[]),
  public.store_integration_secret(uuid,uuid,bytea,bytea,integer,text) to authenticated;
