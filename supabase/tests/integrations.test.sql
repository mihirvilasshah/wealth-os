begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;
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
select throws_ok($$ select * from public.integration_connections $$,'42501',null,'anonymous connections denied');
select throws_ok($$ select public.create_integration_connection('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','binance','api','Anonymity','{"balances:read"}') $$,'42501',null,'anonymous create denied');
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated","aal":"aal1"}',true);
select throws_ok($$ insert into public.integration_connections(portfolio_id,provider,mode,status,label) values('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','binance','api','configured','Other') $$,'42501',null,'cross-portfolio connection insert denied');
select throws_ok($$ select public.create_integration_connection('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','binance','api','Other','{"balances:read"}') $$,'P0001',null,'cross-portfolio RPC denied');
select throws_ok($$ select public.create_integration_connection('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','groww','api','Paid','{"balances:read"}') $$,'P0001',null,'unverified live provider rejected');
select throws_ok($$ select public.create_integration_connection('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','vested','api','Unsupported','{"balances:read"}') $$,'P0001',null,'unsupported live provider rejected');
select lives_ok($$ select public.create_integration_connection('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','vested','import','Vested export','{}') $$,'import source accepted');
select lives_ok($$ select public.create_integration_connection('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','manual','manual','Manual','{}') $$,'manual source accepted');
select is((select count(*) from public.integration_connections),2::bigint,'only owner portfolio sources visible');
select lives_ok($$ select public.create_integration_connection('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','binance','api','Binance read only','{"balances:read"}') $$,'verified-live-adapter record accepted');
select is((select status from public.integration_connections where provider='binance'),'configured','live record starts configured, not falsely connected');
select is((select is_live_adapter from public.integration_connections where provider='binance'),true,'live adapter flag explicit');
select throws_ok($$ insert into public.integration_credentials(portfolio_id,connection_id,encrypted_payload,nonce,key_version,fingerprint)
 values('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.integration_connections where provider='binance'),decode('00','hex'),decode('000000000000000000000000','hex'),1,repeat('0',64)) $$,'42501',null,'direct credential writes denied');
select lives_ok($$ select public.store_integration_secret('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
 (select id from public.integration_connections where provider='binance'),
 decode('010203','hex'),decode('000000000000000000000000','hex'),1,repeat('a',64)) $$,'encrypted envelope RPC accepts redacted fixture');
select is((select octet_length(ciphertext) from public.get_integration_secret('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.integration_connections where provider='binance'))),3,'ciphertext stored encrypted as opaque envelope');
select throws_ok($$ select * from public.integration_credentials $$,'42501',null,'credential table has no authenticated select grant');
select lives_ok($$ select public.record_integration_attempt('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
 (select id from public.integration_connections where provider='binance'),'started',null,0,null,'{}') $$,'started attempt recorded');
select is((select status from public.integration_connections where provider='binance'),'verifying','real read has not succeeded');
select lives_ok($$ select public.record_integration_attempt('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
 (select id from public.integration_connections where provider='binance'),'failed','AUTH_FAILED',0,null,'{}') $$,'failed attempt recorded');
select is((select status from public.integration_connections where provider='binance'),'error','failed attempt stays not live');
select is((select last_error_code from public.integration_connections where provider='binance'),'AUTH_FAILED','safe redacted error code retained');
select lives_ok($$ select public.record_integration_attempt('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
 (select id from public.integration_connections where provider='binance'),'succeeded',null,1,null,'{"provider":"binance","count":1}') $$,'successful real-read attempt recorded');
select is((select status from public.integration_connections where provider='binance'),'connected','real success marks live');
select is(public.record_integration_observations('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
 (select id from public.integration_connections where provider='binance'),'2021-01-01',
 '[{"externalId":"binance:BTC:2021-01-01","kind":"balance","sourceRef":"Synthetic read","payload":{"asset":"BTC","free":"1","locked":"0"}}]'),1,'balance observation stored');
select is(public.record_integration_observations('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
 (select id from public.integration_connections where provider='binance'),'2021-01-02',
 '[{"externalId":"binance:BTC:2021-01-01","kind":"balance","sourceRef":"Replay","payload":{"asset":"BTC","free":"2","locked":"0"}}]'),0,'duplicate provider observation not changed');
select throws_ok($$ insert into public.integration_observations(portfolio_id,connection_id,provider,external_id,kind,observed_on,source_ref,payload)
 values('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.integration_connections where provider='binance'),'binance','forged','balance','2021-01-01','Forged','{}') $$,'42501',null,'direct observations denied');
select lives_ok($$ select public.disconnect_integration('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.integration_connections where provider='binance')) $$,'disconnect revokes local envelope');
select is((select count(*) from public.get_integration_secret('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.integration_connections where provider='binance'))),0::bigint,'disconnect erases credential envelope');
select is((select status from public.integration_connections where provider='binance'),'disconnected','disconnect status explicit');
select set_config('request.jwt.claims','{"sub":"33333333-3333-4333-8333-333333333333","role":"authenticated","aal":"aal1"}',true);
select is((select count(*) from public.integration_connections),3::bigint,'viewer can read member integration sources');
select throws_ok($$ select public.disconnect_integration('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.integration_connections where provider='binance')) $$,'P0001',null,'viewer cannot disconnect');
select throws_ok($$ select public.store_integration_secret('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.integration_connections where provider='binance'),decode('00','hex'),decode('000000000000000000000000','hex'),1,repeat('0',64)) $$,'P0001',null,'viewer cannot store credentials');
select set_config('request.jwt.claims','{"sub":"22222222-2222-4222-8222-222222222222","role":"authenticated","aal":"aal1"}',true);
select is((select count(*) from public.integration_connections),0::bigint,'other user cannot read connections');
select is((select count(*) from public.integration_observations),0::bigint,'other user cannot read observations');
select is((select count(*) from public.integration_sync_attempts),0::bigint,'other user cannot read attempts');
select * from finish();
rollback;
