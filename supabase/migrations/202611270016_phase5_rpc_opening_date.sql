create or replace function public.create_retirement_account(target uuid, kind text, name text, account_identifier text, institution text, source text, opened_on text)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid; opening date;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if $2 not in ('epf','nps','ppf','other') then raise exception 'Invalid retirement account type'; end if;
  if nullif($7,'') is not null then
    opening:=($7)::date;
    if opening>current_date then raise exception 'Future retirement opening date unsupported'; end if;
  end if;
  insert into public.retirement_accounts(portfolio_id,kind,name,account_identifier,institution,source,opened_on)
  values($1,$2,btrim($3),btrim($4),btrim($5),btrim($6),opening)
  on conflict(portfolio_id,kind,account_identifier) do update set name=excluded.name,institution=excluded.institution,source=excluded.source,opened_on=excluded.opened_on
  returning id into result;
  return result;
end;
$$;

revoke all on function public.create_retirement_account(uuid,text,text,text,text,text,text) from public,anon;
grant execute on function public.create_retirement_account(uuid,text,text,text,text,text,text) to authenticated;
