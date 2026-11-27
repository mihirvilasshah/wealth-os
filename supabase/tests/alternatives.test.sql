begin;
create extension if not exists pgtap with schema extensions;
set search_path=public,extensions;
select no_plan();
insert into auth.users(id,email) values
 ('11111111-1111-4111-8111-111111111111','owner@example.test'),
 ('22222222-2222-4222-8222-222222222222','other@example.test'),
 ('33333333-3333-4333-8333-333333333333','viewer@example.test');
insert into public.portfolios(id,owner_id,name) values
 ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','11111111-1111-4111-8111-111111111111','Owner'),
 ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','22222222-2222-4222-8222-222222222222','Other');
insert into public.portfolio_members(portfolio_id,user_id,role) values
 ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','11111111-1111-4111-8111-111111111111','owner'),
 ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','22222222-2222-4222-8222-222222222222','owner'),
 ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','33333333-3333-4333-8333-333333333333','viewer');
set local role anon;
select throws_ok($$ select * from public.alternative_investments $$,'42501',null,'anonymous alternatives denied');
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated","aal":"aal1"}',true);
select throws_ok($$ select public.create_alternative_investment('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','aif','Other','Manager','INR','100','Manual') $$,'P0001',null,'cross-portfolio alternative denied');
select lives_ok($$ select public.create_alternative_investment('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','aif','Synthetic AIF','Fixture Manager','INR','1000','Synthetic statement') $$,'alternative created');
select lives_ok($$ select public.create_alternative_investment('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','aif','Synthetic AIF','Fixture Manager','INR','1000','Synthetic statement') $$,'alternative replay reconciled');
select is((select count(*) from public.alternative_investments),1::bigint,'duplicate alternative not inserted');
select lives_ok($$ select public.record_alternative_event('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.alternative_investments limit 1),'capital_call','2024-01-01','call-1','100','2','Synthetic statement') $$,'capital call posted');
select lives_ok($$ select public.record_alternative_event('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.alternative_investments limit 1),'capital_call','2024-01-01','call-1','100','2','Synthetic statement') $$,'identical alternative reference replayed');
select throws_ok($$ select public.record_alternative_event('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.alternative_investments limit 1),'capital_call','2024-01-01','call-1','101','2','Changed') $$,'P0001',null,'conflicting alternative reference rejected');
select throws_ok($$ insert into public.alternative_events(portfolio_id,investment_id,kind,occurred_on,external_id,amount,fee,source) values('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.alternative_investments limit 1),'contribution',current_date,'forged',1,0,'Forged') $$,'42501',null,'direct alternative events denied');
select lives_ok($$ select public.record_alternative_valuation('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.alternative_investments limit 1),'2024-04-01','950','Valuation report') $$,'alternative valuation saved');
select is((select amount::text from public.alternative_valuation_entries limit 1),'950.000000000000000000','alternative text view preserves decimal scale');
select lives_ok($$ select public.create_retirement_account('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','epf','EPF account','UAN-1','EPFO','Passbook','2020-01-01') $$,'EPF account created');
select lives_ok($$ select public.create_retirement_account('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','epf','EPF account','UAN-1','EPFO','Passbook','') $$,'EPF replay with no new date reconciles');
select is((select count(*) from public.retirement_accounts),1::bigint,'duplicate retirement account not inserted');
select lives_ok($$ select public.record_retirement_event('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.retirement_accounts limit 1),'employee_contribution','2024-01-01','epf-1','100','0','Passbook') $$,'employee contribution saved');
select lives_ok($$ select public.record_retirement_event('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.retirement_accounts limit 1),'employer_contribution','2024-01-01','epf-2','100','0','Passbook') $$,'employer contribution saved');
select lives_ok($$ select public.record_retirement_event('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.retirement_accounts limit 1),'interest','2024-02-01','epf-3','10','0','Passbook') $$,'interest saved');
select lives_ok($$ select public.record_retirement_event('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.retirement_accounts limit 1),'withdrawal','2024-03-01','epf-4','20','1','Passbook') $$,'withdrawal saved');
select throws_ok($$ select public.record_retirement_event('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.retirement_accounts limit 1),'withdrawal','2024-03-01','epf-4','21','1','Conflict') $$,'P0001',null,'conflicting retirement reference rejected');
select lives_ok($$ select public.record_retirement_balance('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.retirement_accounts limit 1),'2024-04-01','190','Passbook') $$,'retirement balance saved');
select throws_ok($$ insert into public.retirement_balance_observations(portfolio_id,account_id,effective_on,amount,source) values('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.retirement_accounts limit 1),current_date,-1,'Forged') $$,'42501',null,'direct retirement balance writes denied');
select lives_ok($$ select public.record_retirement_event('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.retirement_accounts limit 1),'other_contribution','2024-04-02','nps-1','50','0','Manual statement') $$,'NPS-style other component can be used on retirement account');
select is((select amount::text from public.retirement_balance_entries limit 1),'190.000000000000000000','retirement text view preserves decimal scale');
select set_config('request.jwt.claims','{"sub":"33333333-3333-4333-8333-333333333333","role":"authenticated","aal":"aal1"}',true);
select is((select count(*) from public.alternative_investments),1::bigint,'viewer can read alternatives');
select throws_ok($$ select public.create_alternative_investment('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','aif','Viewer','Manager','INR','1','Viewer') $$,'P0001',null,'viewer cannot write alternative');
select set_config('request.jwt.claims','{"sub":"22222222-2222-4222-8222-222222222222","role":"authenticated","aal":"aal1"}',true);
select is((select count(*) from public.alternative_investments),0::bigint,'other user cannot read alternatives');
select is((select count(*) from public.retirement_accounts),0::bigint,'other user cannot read retirement');
select * from finish();
rollback;
