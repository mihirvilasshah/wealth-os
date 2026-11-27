create function public.ai_usage_allowed(target uuid, request_limit integer)
returns boolean language plpgsql security definer set search_path='' as $$
declare count_today integer;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if request_limit<1 or request_limit>1000 then raise exception 'Invalid AI limit'; end if;
  select count(*) into count_today from public.ai_usage
    where portfolio_id=target and created_at>=date_trunc('day',clock_timestamp()) and status='succeeded';
  return count_today<request_limit;
end;
$$;

revoke all on function public.ai_usage_allowed(uuid,integer) from public,anon;
grant execute on function public.ai_usage_allowed(uuid,integer) to authenticated;
