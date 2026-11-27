create or replace function public.record_ai_usage(target uuid, provider text, model text, prompt_chars integer,
  response_chars integer, tool_names text[], status text, error_code text)
returns boolean language plpgsql security definer set search_path='' as $$
declare count_today integer;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if $2 not in ('gemini','groq','none') or $7 not in ('succeeded','failed','blocked') then raise exception 'Invalid AI usage'; end if;
  if $4<0 or $4>10000 or $5<0 or $5>10000 then raise exception 'Invalid AI usage size'; end if;
  select count(*) into count_today from public.ai_usage u
    where u.portfolio_id=$1 and u.created_at>=date_trunc('day',clock_timestamp()) and u.status='succeeded';
  if $7='succeeded' and count_today>=20 then return false; end if;
  insert into public.ai_usage(portfolio_id,provider,model,prompt_chars,response_chars,tool_names,status,error_code)
  values($1,$2,btrim($3),$4,$5,coalesce($6,'{}'::text[]),$7,nullif($8,''));
  return true;
end;
$$;
