create view public.mf_nav_entries with (security_invoker=true) as
select id,portfolio_id,scheme_id,effective_on,nav::text as nav,source,source_ref,created_at
from public.mutual_fund_nav;

create view public.mf_transaction_entries with (security_invoker=true) as
select id,portfolio_id,folio_id,kind,occurred_on,external_id,
  units::text as units,amount::text as amount,nav::text as nav,fee::text as fee,
  source,import_job_id,created_at
from public.mutual_fund_transactions;

revoke all on public.mf_nav_entries,public.mf_transaction_entries from anon,authenticated;
grant select on public.mf_nav_entries,public.mf_transaction_entries to authenticated;
