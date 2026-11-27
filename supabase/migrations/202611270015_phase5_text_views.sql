create view public.alternative_investment_entries with (security_invoker=true) as
select id,portfolio_id,kind,name,issuer,currency,commitment::text as commitment,source,status,created_at
from public.alternative_investments;
revoke all on public.alternative_investment_entries from anon,authenticated;
grant select on public.alternative_investment_entries to authenticated;
