create table public.ai_consent (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null unique references public.portfolios(id),
  provider text not null check (provider in ('gemini','groq')),
  scope text[] not null default '{portfolio_summary,coverage,allocation}'::text[],
  consented_at timestamptz not null default clock_timestamp(),
  revoked_at timestamptz
);

create table public.ai_usage (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null references public.portfolios(id),
  provider text not null check (provider in ('gemini','groq','none')),
  model text not null check (length(btrim(model)) between 1 and 160),
  prompt_chars integer not null check (prompt_chars between 0 and 10000),
  response_chars integer not null default 0 check (response_chars between 0 and 10000),
  tool_names text[] not null default '{}',
  status text not null check (status in ('succeeded','failed','blocked')),
  error_code text,
  created_at timestamptz not null default clock_timestamp()
);

alter table public.ai_consent enable row level security;
alter table public.ai_usage enable row level security;

revoke all on public.ai_consent,public.ai_usage from anon,authenticated;
grant select on public.ai_consent,public.ai_usage to authenticated;

create policy ai_consent_member_read on public.ai_consent for select to authenticated
  using (private.is_member(portfolio_id));
create policy ai_usage_member_read on public.ai_usage for select to authenticated
  using (private.is_member(portfolio_id));

create function public.grant_ai_consent(target uuid, provider text)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if provider not in ('gemini','groq') then raise exception 'Unsupported AI provider'; end if;
  insert into public.ai_consent(portfolio_id,provider,scope,consented_at,revoked_at)
  values(target,provider,array['portfolio_summary','coverage','allocation']::text[],clock_timestamp(),null)
  on conflict(portfolio_id) do update set provider=excluded.provider,scope=excluded.scope,
    consented_at=clock_timestamp(),revoked_at=null
  returning id into result;
  return result;
end;
$$;

create function public.revoke_ai_consent(target uuid) returns void
language plpgsql security definer set search_path='' as $$
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  update public.ai_consent set revoked_at=clock_timestamp() where portfolio_id=target and revoked_at is null;
end;
$$;

create function public.record_ai_usage(target uuid, provider text, model text, prompt_chars integer,
  response_chars integer, tool_names text[], status text, error_code text)
returns boolean language plpgsql security definer set search_path='' as $$
declare count_today integer;
begin
  if not private.is_member(target,true) then raise exception 'Portfolio access denied'; end if;
  if provider not in ('gemini','groq','none') or status not in ('succeeded','failed','blocked') then raise exception 'Invalid AI usage'; end if;
  if prompt_chars<0 or prompt_chars>10000 or response_chars<0 or response_chars>10000 then raise exception 'Invalid AI usage size'; end if;
  select count(*) into count_today from public.ai_usage
    where portfolio_id=target and created_at>=date_trunc('day',clock_timestamp()) and status='succeeded';
  if status='succeeded' and count_today>=20 then return false; end if;
  insert into public.ai_usage(portfolio_id,provider,model,prompt_chars,response_chars,tool_names,status,error_code)
  values(target,provider,btrim(model),prompt_chars,response_chars,coalesce(tool_names,'{}'::text[]),status,nullif(error_code,''));
  return true;
end;
$$;

revoke all on function public.grant_ai_consent(uuid,text),public.revoke_ai_consent(uuid),
  public.record_ai_usage(uuid,text,text,integer,integer,text[],text,text) from public,anon;
grant execute on function public.grant_ai_consent(uuid,text),public.revoke_ai_consent(uuid),
  public.record_ai_usage(uuid,text,text,integer,integer,text[],text,text) to authenticated;
