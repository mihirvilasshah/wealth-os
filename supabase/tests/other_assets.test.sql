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
select throws_ok($$ select * from public.other_asset_positions $$,'42501',null,'anonymous other assets denied');
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated","aal":"aal1"}',true);
select throws_ok($$ select public.create_other_asset_position('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','fd','Other','Bank','INR','0','100','7','','Other') $$,'P0001',null,'cross-portfolio position denied');
select lives_ok($$ select public.create_other_asset_position('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','fd','Synthetic FD','Bank A','INR','0','100000','7','2025-01-01','Statement') $$,'FD created');
select lives_ok($$ select public.create_other_asset_position('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','fd','Synthetic FD','Bank A','INR','0','100000','7','2025-01-01','Statement') $$,'FD replay reconciled');
select is((select count(*) from public.other_asset_positions),1::bigint,'duplicate position not inserted');
select lives_ok($$ select public.record_other_asset_observation('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.other_asset_positions limit 1),'2024-01-01','105000','Statement') $$,'position observation saved');
select lives_ok($$ select public.record_other_asset_event('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.other_asset_positions limit 1),'interest','2024-02-01','int-1','700','0','Statement') $$,'interest event saved');
select lives_ok($$ select public.record_other_asset_event('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.other_asset_positions limit 1),'interest','2024-02-01','int-1','700','0','Statement') $$,'interest replay idempotent');
select throws_ok($$ select public.record_other_asset_event('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.other_asset_positions limit 1),'interest','2024-02-01','int-1','701','0','Changed') $$,'P0001',null,'conflicting position reference rejected');
select throws_ok($$ insert into public.other_asset_observations(portfolio_id,position_id,effective_on,value,source) values('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.other_asset_positions limit 1),current_date,-1,'Forged') $$,'42501',null,'direct position observation denied');
select lives_ok($$ select public.save_alert_preferences('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',60,30,24,true) $$,'alert preferences saved');
select is((select maturity_days from public.portfolio_alert_preferences),'60'::integer,'maturity preference persists');
select lives_ok($$ select public.record_portfolio_alert('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','maturity','warning','Maturity','FD is near maturity',current_date,'Fixture') $$,'portfolio alert recorded');
select throws_ok($$ select public.save_alert_preferences('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',0,30,24,true) $$,'P0001',null,'invalid alert preference denied');
select set_config('request.jwt.claims','{"sub":"33333333-3333-4333-8333-333333333333","role":"authenticated","aal":"aal1"}',true);
select is((select count(*) from public.other_asset_positions),1::bigint,'viewer can read positions');
select throws_ok($$ select public.create_other_asset_position('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','fd','Viewer','Bank','INR','0','1','1','','Viewer') $$,'P0001',null,'viewer cannot write position');
select set_config('request.jwt.claims','{"sub":"22222222-2222-4222-8222-222222222222","role":"authenticated","aal":"aal1"}',true);
select is((select count(*) from public.other_asset_positions),0::bigint,'other user cannot read positions');
select is((select count(*) from public.portfolio_alerts),0::bigint,'other user cannot read alerts');
select * from finish();
rollback;
