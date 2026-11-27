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
select throws_ok($$ select * from public.properties $$,'42501',null,'anonymous real estate denied');
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated","aal":"aal1"}',true);
select throws_ok($$ select public.create_property('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','apartment','Other','Address','City','State','1000','sqft','5000000','','Manual') $$,'P0001',null,'cross-portfolio property denied');
select lives_ok($$ select public.create_property('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','apartment','Synthetic Home','1 Test Road','Pune','MH','1000','sqft','5000000','2020-01-01','Synthetic deed') $$,'property created');
select lives_ok($$ select public.create_property('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','apartment','Synthetic Home','1 Test Road','Pune','MH','1000','sqft','5000000','2020-01-01','Synthetic deed') $$,'property replay reconciled');
select is((select count(*) from public.properties),1::bigint,'duplicate property not inserted');
select lives_ok($$ select public.create_property_loan('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.properties limit 1),'Synthetic Bank','L-1','5000000','4000000','8.5','40000','Synthetic statement') $$,'property loan created');
select lives_ok($$ select public.record_property_loan_observation('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.property_loans limit 1),'2024-01-01','3900000','Synthetic statement') $$,'loan balance observation saved');
select throws_ok($$ insert into public.property_loans(portfolio_id,property_id,lender,account_identifier,principal,current_outstanding,interest_rate,emi,source) values('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.properties limit 1),'Forged','X',1,1,1,0,'Forged') $$,'42501',null,'direct loan writes denied');
select lives_ok($$ select public.record_property_valuation('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.properties limit 1),'2024-01-01','10000000','manual','Synthetic valuation',false) $$,'property valuation saved');
select lives_ok($$ select public.record_property_valuation('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.properties limit 1),'2023-01-01','12000000','override','Manually verified',true) $$,'override valuation saved');
select is((select amount::text from public.property_valuation_entries order by effective_on desc limit 1),'10000000.000000000000000000','valuation text view preserves decimal');
select lives_ok($$ select public.record_property_event('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.properties limit 1),'rent','2024-02-01','rent-1','30000','0','Synthetic rent receipt') $$,'rent event saved');
select lives_ok($$ select public.record_property_event('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.properties limit 1),'rent','2024-02-01','rent-1','30000','0','Synthetic rent receipt') $$,'rent replay idempotent');
select throws_ok($$ select public.record_property_event('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.properties limit 1),'rent','2024-02-01','rent-1','31000','0','Changed') $$,'P0001',null,'conflicting property reference rejected');
select lives_ok($$ select public.record_property_comparable('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.properties limit 1),'Comparable A','Nearby road','1000','sqft','transacted','10000000','2024-01-01','Licensed fixture') $$,'comparable saved');
select lives_ok($$ select public.record_property_comparable('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.properties limit 1),'Comparable B','Other road','1000','sqm','asking','12000000','2024-01-02','Asking fixture') $$,'sqm asking comparable saved');
select throws_ok($$ select public.record_property_comparable('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.properties limit 1),'Bad','Address','0','bigha','asking','100','2024-01-01','Unsupported') $$,'P0001',null,'unsupported ambiguous area unit rejected');
select throws_ok($$ insert into public.property_valuations(portfolio_id,property_id,effective_on,amount,valuation_type,source,is_override) values('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.properties limit 1),current_date,-1,'manual','Forged',false) $$,'42501',null,'direct valuation writes denied');
select set_config('request.jwt.claims','{"sub":"33333333-3333-4333-8333-333333333333","role":"authenticated","aal":"aal1"}',true);
select is((select count(*) from public.properties),1::bigint,'viewer can read property');
select throws_ok($$ select public.create_property_loan('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.properties limit 1),'Viewer','L-X','1','1','1','0','Viewer') $$,'P0001',null,'viewer cannot write loan');
select set_config('request.jwt.claims','{"sub":"22222222-2222-4222-8222-222222222222","role":"authenticated","aal":"aal1"}',true);
select is((select count(*) from public.properties),0::bigint,'other user cannot read properties');
select is((select count(*) from public.property_comparables),0::bigint,'other user cannot read comparables');
select * from finish();
rollback;
