create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.portfolios (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references public.profiles(id),
  name text not null check (length(btrim(name)) between 1 and 80),
  reporting_currency text not null default 'INR' check (reporting_currency = 'INR'),
  created_at timestamptz not null default now()
);

create table public.portfolio_members (
  portfolio_id uuid not null references public.portfolios(id),
  user_id uuid not null references public.profiles(id),
  role text not null check (role in ('owner', 'editor', 'viewer')),
  created_at timestamptz not null default now(),
  primary key (portfolio_id, user_id)
);
create index portfolio_members_user on public.portfolio_members(user_id, portfolio_id);

create table public.asset_categories (
  id text primary key,
  label text not null,
  kind text not null check (kind in ('asset', 'liability')),
  is_investment boolean not null default true,
  unique (id, kind)
);
insert into public.asset_categories (id, label, kind, is_investment) values
  ('indian-equity', 'Indian stocks', 'asset', true),
  ('us-equity', 'US stocks', 'asset', true),
  ('mutual-funds', 'Mutual funds', 'asset', true),
  ('crypto', 'Cryptocurrency', 'asset', true),
  ('alternatives', 'AIF and alternatives', 'asset', true),
  ('retirement', 'Retirement', 'asset', true),
  ('real-estate', 'Real estate (gross value)', 'asset', true),
  ('precious-metals', 'Gold and silver', 'asset', true),
  ('fixed-income', 'Fixed income', 'asset', true),
  ('cash', 'Cash and banking', 'asset', false),
  ('personal', 'Personal-use assets', 'asset', false),
  ('other', 'Other assets', 'asset', true),
  ('home-loan', 'Home loan', 'liability', false),
  ('other-debt', 'Other debt', 'liability', false);

create table public.assets (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null references public.portfolios(id),
  name text not null check (length(btrim(name)) between 1 and 100),
  kind text not null,
  category_id text not null,
  source_label text not null check (length(btrim(source_label)) between 1 and 80),
  currency text not null default 'INR' check (currency = 'INR'),
  record_mode text not null default 'manual_valuation' check (record_mode = 'manual_valuation'),
  created_at timestamptz not null default now(),
  archived_at timestamptz,
  foreign key (category_id, kind) references public.asset_categories(id, kind),
  unique (id, portfolio_id)
);
create index assets_portfolio_active on public.assets(portfolio_id, created_at) where archived_at is null;

create table public.asset_valuations (
  id uuid primary key default gen_random_uuid(),
  asset_id uuid not null,
  portfolio_id uuid not null,
  amount numeric(28, 8) not null check (amount >= 0 and amount < 10000000000000000 and amount = round(amount, 2)),
  amount_text text generated always as (amount::text) stored,
  effective_on date not null check (effective_on <= current_date),
  source text not null check (length(btrim(source)) between 1 and 120),
  verified_by uuid not null default auth.uid() references public.profiles(id),
  created_at timestamptz not null default clock_timestamp(),
  foreign key (asset_id, portfolio_id) references public.assets(id, portfolio_id)
);
create index valuations_latest on public.asset_valuations(portfolio_id, asset_id, effective_on desc, created_at desc);

create view public.current_asset_valuations with (security_invoker = true) as
select distinct on (asset_id) asset_id, portfolio_id, amount_text, effective_on, source, created_at
from public.asset_valuations
where effective_on <= current_date
order by asset_id, effective_on desc, created_at desc, id desc;
revoke all on public.current_asset_valuations from anon, authenticated;
grant select on public.current_asset_valuations to authenticated;

create table public.audit_logs (
  id bigint generated always as identity primary key,
  portfolio_id uuid not null references public.portfolios(id),
  actor_id uuid not null references public.profiles(id),
  entity_table text not null,
  entity_id uuid not null,
  operation text not null,
  created_at timestamptz not null default clock_timestamp()
);
create index audit_logs_portfolio on public.audit_logs(portfolio_id, created_at desc);

create table private.write_limits (
  user_id uuid primary key references auth.users(id) on delete cascade,
  window_start timestamptz not null,
  hits integer not null
);

create function private.assured_session() returns boolean
language sql stable security definer set search_path = ''
as $$
  select auth.uid() is not null and (
    coalesce(auth.jwt()->>'aal', '') = 'aal2'
    or not exists (
      select 1 from auth.mfa_factors
      where user_id = auth.uid() and status = 'verified'
    )
  );
$$;

create function private.is_member(target uuid, write_access boolean default false) returns boolean
language sql stable security definer set search_path = ''
as $$
  select private.assured_session() and exists (
    select 1 from public.portfolio_members
    where portfolio_id = target and user_id = auth.uid()
      and (not write_access or role in ('owner', 'editor'))
  );
$$;

create function private.on_user_created() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles(id) values (new.id);
  return new;
end;
$$;
create trigger create_profile after insert on auth.users
for each row execute function private.on_user_created();

create function private.record_change() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare hits integer;
begin
  if auth.uid() is null then raise exception 'Authenticated actor required'; end if;
  insert into private.write_limits(user_id, window_start, hits)
  values (auth.uid(), date_trunc('minute', clock_timestamp()), 1)
  on conflict (user_id) do update set
    window_start = excluded.window_start,
    hits = case when write_limits.window_start = excluded.window_start then write_limits.hits + 1 else 1 end
  returning write_limits.hits into hits;
  if hits > 60 then raise exception 'Write limit reached. Try again next minute.'; end if;
  insert into public.audit_logs(portfolio_id, actor_id, entity_table, entity_id, operation)
  values (new.portfolio_id, auth.uid(), tg_table_name, new.id, tg_op);
  return new;
end;
$$;
create trigger audit_assets after insert or update on public.assets
for each row execute function private.record_change();
create trigger audit_valuations after insert on public.asset_valuations
for each row execute function private.record_change();

alter table public.profiles enable row level security;
alter table public.portfolios enable row level security;
alter table public.portfolio_members enable row level security;
alter table public.asset_categories enable row level security;
alter table public.assets enable row level security;
alter table public.asset_valuations enable row level security;
alter table public.audit_logs enable row level security;
alter table private.write_limits enable row level security;

revoke all on public.profiles, public.portfolios, public.portfolio_members,
  public.asset_categories, public.assets, public.asset_valuations, public.audit_logs
  from anon, authenticated;
grant usage on schema private to authenticated;
revoke all on all functions in schema private from public, anon, authenticated;
grant execute on function private.assured_session(), private.is_member(uuid, boolean) to authenticated;

grant select on public.profiles, public.portfolios, public.portfolio_members,
  public.asset_categories, public.assets, public.asset_valuations, public.audit_logs to authenticated;
grant insert (id, portfolio_id, name, kind, category_id, source_label) on public.assets to authenticated;
grant insert (asset_id, portfolio_id, amount, effective_on, source) on public.asset_valuations to authenticated;
grant update (name, category_id, source_label, archived_at) on public.assets to authenticated;

create policy own_profile on public.profiles for select to authenticated using (id = auth.uid());
create policy member_portfolios on public.portfolios for select to authenticated using (private.is_member(id));
create policy own_memberships on public.portfolio_members for select to authenticated using (user_id = auth.uid());
create policy read_categories on public.asset_categories for select to authenticated using (true);
create policy read_assets on public.assets for select to authenticated using (private.is_member(portfolio_id));
create policy insert_assets on public.assets for insert to authenticated with check (private.is_member(portfolio_id, true));
create policy update_assets on public.assets for update to authenticated
  using (private.is_member(portfolio_id, true)) with check (private.is_member(portfolio_id, true));
create policy read_valuations on public.asset_valuations for select to authenticated using (private.is_member(portfolio_id));
create policy insert_valuations on public.asset_valuations for insert to authenticated
  with check (private.is_member(portfolio_id, true) and verified_by = auth.uid());
create policy read_audit on public.audit_logs for select to authenticated using (private.is_member(portfolio_id));

create function public.create_portfolio(portfolio_name text) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare result uuid;
begin
  if not private.assured_session() then raise exception 'Verified authentication required'; end if;
  insert into public.portfolios(owner_id, name) values (auth.uid(), portfolio_name) returning id into result;
  insert into public.portfolio_members(portfolio_id, user_id, role) values (result, auth.uid(), 'owner');
  insert into public.audit_logs(portfolio_id, actor_id, entity_table, entity_id, operation)
  values (result, auth.uid(), 'portfolios', result, 'INSERT');
  return result;
end;
$$;

create function public.create_manual_asset(
  target_portfolio uuid, asset_name text, asset_kind text, category text,
  platform_label text, valuation_amount text default null,
  valuation_date date default current_date, valuation_source text default 'Manual entry'
) returns uuid
language plpgsql security invoker set search_path = ''
as $$
declare result uuid;
begin
  if valuation_amount is not null and valuation_amount !~ '^[0-9]{1,16}(\.[0-9]{1,2})?$' then
    raise exception 'Enter a non-negative INR amount with at most two decimal places';
  end if;
  insert into public.assets(portfolio_id, name, kind, category_id, source_label)
  values (target_portfolio, asset_name, asset_kind, category, platform_label) returning id into result;
  if valuation_amount is not null then
    insert into public.asset_valuations(asset_id, portfolio_id, amount, effective_on, source)
    values (result, target_portfolio, valuation_amount::numeric, valuation_date, valuation_source);
  end if;
  return result;
end;
$$;

create function public.add_manual_valuation(
  target_asset uuid, target_portfolio uuid, valuation_amount text,
  valuation_date date, valuation_source text
) returns void
language plpgsql security invoker set search_path = ''
as $$
begin
  if valuation_amount is null or valuation_amount !~ '^[0-9]{1,16}(\.[0-9]{1,2})?$' then
    raise exception 'Enter a non-negative INR amount with at most two decimal places';
  end if;
  if not exists (select 1 from public.assets where id = target_asset and portfolio_id = target_portfolio and archived_at is null) then
    raise exception 'Active asset not found or access denied';
  end if;
  insert into public.asset_valuations(asset_id, portfolio_id, amount, effective_on, source)
  values (target_asset, target_portfolio, valuation_amount::numeric, valuation_date, valuation_source);
end;
$$;

revoke all on function public.create_portfolio(text),
  public.create_manual_asset(uuid, text, text, text, text, text, date, text),
  public.add_manual_valuation(uuid, uuid, text, date, text) from public, anon;
grant execute on function public.create_portfolio(text),
  public.create_manual_asset(uuid, text, text, text, text, text, date, text),
  public.add_manual_valuation(uuid, uuid, text, date, text) to authenticated;

insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values ('financial-documents', 'financial-documents', false, 10485760,
  array['application/pdf', 'text/csv', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'image/jpeg', 'image/png']);

create function private.storage_member(object_name text, write_access boolean default false) returns boolean
language plpgsql stable security definer set search_path = ''
as $$
declare folder text;
begin
  folder := split_part(object_name, '/', 1);
  if folder !~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$' then return false; end if;
  return private.is_member(folder::uuid, write_access);
end;
$$;
revoke all on function private.storage_member(text, boolean) from public, anon;
grant execute on function private.storage_member(text, boolean) to authenticated;
create policy private_documents_read on storage.objects for select to authenticated
  using (bucket_id = 'financial-documents' and private.storage_member(name));
create policy private_documents_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'financial-documents' and private.storage_member(name, true));
create policy private_documents_delete on storage.objects for delete to authenticated
  using (bucket_id = 'financial-documents' and private.storage_member(name, true));
