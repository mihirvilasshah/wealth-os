create or replace function public.record_integration_attempt(target uuid, connection uuid, attempt_status text, error_code text,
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
  values(target,connection,attempt_status,nullif(error_code,''),nullif(cursor_value,''),$5,
    coalesce(observation_payload,'{}'::jsonb),
    case when attempt_status='started' then null else clock_timestamp() end,clock_timestamp())
  returning id into attempt_id;
  if attempt_status='started' then
    update public.integration_connections set status='verifying',last_attempt_at=clock_timestamp(),updated_at=clock_timestamp()
      where id=connection;
  elsif attempt_status='succeeded' then
    update public.integration_connections set status='connected',last_attempt_at=clock_timestamp(),last_success_at=clock_timestamp(),
      last_error_code=null,record_count=$5,updated_at=clock_timestamp() where id=connection;
  elsif attempt_status='partial' then
    update public.integration_connections set status='error',last_attempt_at=clock_timestamp(),last_error_code='PARTIAL_HISTORY',
      record_count=$5,updated_at=clock_timestamp() where id=connection;
  elsif attempt_status='failed' then
    update public.integration_connections set status='error',last_attempt_at=clock_timestamp(),last_error_code=nullif(error_code,''),
      updated_at=clock_timestamp() where id=connection;
  end if;
  return attempt_id;
end;
$$;

revoke all on function public.record_integration_attempt(uuid,uuid,text,text,integer,text,jsonb) from public,anon;
grant execute on function public.record_integration_attempt(uuid,uuid,text,text,integer,text,jsonb) to authenticated;
