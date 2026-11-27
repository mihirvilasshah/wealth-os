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
select set_config('request.jwt.claims','{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated","aal":"aal1"}',true);
insert into public.assets(id,portfolio_id,name,kind,category_id,source_label)
 values('dddddddd-dddd-4ddd-8ddd-dddddddddddd','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','Replaced total','asset','indian-equity','Fixture');
insert into public.ledger_accounts(id,portfolio_id,name,platform,currency) values
 ('a1111111-1111-4111-8111-111111111111','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','Account A','Manual','INR'),
 ('a2222222-2222-4222-8222-222222222222','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','Account B','Manual','INR'),
 ('a3333333-3333-4333-8333-333333333333','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','USD account','Manual','USD');
insert into public.instruments(id,portfolio_id,identifier,name,category_id,currency) values
 ('c1111111-1111-4111-8111-111111111111','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','TEST:ONE','Synthetic security','indian-equity','INR');
select set_config('request.jwt.claims','{"sub":"22222222-2222-4222-8222-222222222222","role":"authenticated","aal":"aal1"}',true);
insert into public.instruments(id,portfolio_id,identifier,name,category_id,currency) values
 ('c2222222-2222-4222-8222-222222222222','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','TEST:OTHER','Other security','indian-equity','INR');

create function pg_temp.e(kind text,extra jsonb default '{}') returns jsonb language sql as $$
 select jsonb_build_object('accountId','a1111111-1111-4111-8111-111111111111','kind',kind,'date','2021-01-01','externalId',kind,
   'quantity','0','amount','0','fee','0','receiveAmount','0','feeQuantity','0','source','Synthetic fixture',
   'instrumentId','','toAccountId','','reversesId','') || extra
$$;
create function pg_temp.post(e jsonb) returns integer language sql as $$
 select public.post_ledger_events('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',jsonb_build_array(e))
$$;
create temp table review(id uuid, draft jsonb);
grant select,insert,update on review to authenticated;

set local role anon;
select throws_ok($$ select * from public.transactions $$,'42501',null,'anonymous ledger reads denied');
select throws_ok($$ select public.post_ledger_events('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','[]') $$,'42501',null,'anonymous RPC denied');
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated","aal":"aal1"}',true);
select is((select count(*) from public.instruments),1::bigint,'instrument RLS filters other portfolio');
select throws_ok($$ insert into public.transactions(portfolio_id) values('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa') $$,'42501',null,'direct event writes denied');
select throws_ok($$ insert into public.ledger_postings(portfolio_id) values('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa') $$,'42501',null,'direct posting writes denied');
select throws_ok($$ select pg_temp.post(pg_temp.e('buy','{"quantity":"1","amount":"100","instrumentId":"c1111111-1111-4111-8111-111111111111"}')) $$,'P0001',null,'unfunded buy rejected');
select is((select count(*) from public.transactions),0::bigint,'failed event leaves no event');
select is((select count(*) from public.import_jobs),0::bigint,'failed event leaves no job');
select is(pg_temp.post(pg_temp.e('deposit','{"amount":"1000.10"}')),1,'deposit posts');
select is(pg_temp.post(pg_temp.e('deposit','{"amount":"1000.10"}')),0,'identical external ID is idempotent');
select throws_ok($$ select pg_temp.post(pg_temp.e('deposit','{"amount":"1001"}')) $$,'P0001',null,'conflicting ID rejected');
select throws_ok($$ select pg_temp.post(pg_temp.e('buy','{"quantity":"1","amount":100,"instrumentId":"c1111111-1111-4111-8111-111111111111"}')) $$,'P0001',null,'JSON financial number rejected');
select throws_ok($$ select pg_temp.post(pg_temp.e('buy','{"quantity":"1","amount":"100","instrumentId":"c2222222-2222-4222-8222-222222222222"}')) $$,'23503',null,'cross-portfolio instrument rejected by composite FK');
select is(pg_temp.post(pg_temp.e('buy','{"quantity":"10","amount":"500","fee":"1","instrumentId":"c1111111-1111-4111-8111-111111111111"}')),1,'funded purchase posts');
select is((select sum(units) from public.ledger_postings where bucket='cash'),499.10::numeric,'purchase debits gross plus fee exactly');
select is((select count(*) from (select transaction_id,commodity from public.ledger_postings group by transaction_id,commodity having sum(units)<>0) x),0::bigint,'every commodity posting balances');
select throws_ok($$ update public.transactions set amount=1 $$,'42501',null,'posted history immutable');
select throws_ok($$ delete from public.ledger_postings $$,'42501',null,'postings cannot be deleted');
select throws_ok($$ select pg_temp.post(pg_temp.e('sell','{"quantity":"11","amount":"600","instrumentId":"c1111111-1111-4111-8111-111111111111"}')) $$,'P0001',null,'oversell rejected');
select throws_ok($$ select pg_temp.post(pg_temp.e('buy','{"date":"2020-12-31","externalId":"backdated","quantity":"1","amount":"1","instrumentId":"c1111111-1111-4111-8111-111111111111"}')) $$,'P0001',null,'backdated unfunded purchase rejected');
select throws_ok($$ select pg_temp.post(pg_temp.e('void',jsonb_build_object('reversesId',(select id from public.transactions where kind='deposit')))) $$,'P0001',null,'void cannot invalidate dependent cash');
select throws_ok($$ select pg_temp.post(pg_temp.e('split','{"quantity":"-10","instrumentId":"c1111111-1111-4111-8111-111111111111"}')) $$,'P0001',null,'split cannot remove all existing units');
select is(pg_temp.post(pg_temp.e('split','{"quantity":"10","instrumentId":"c1111111-1111-4111-8111-111111111111"}')),1,'signed split adjustment posts');
select is(pg_temp.post(pg_temp.e('transfer','{"quantity":"5","feeQuantity":"0.1","toAccountId":"a2222222-2222-4222-8222-222222222222","instrumentId":"c1111111-1111-4111-8111-111111111111"}')),1,'internal unit transfer with network fee posts');
select is((select sum(units) from public.ledger_postings where bucket='position'),19.9::numeric,'internal transfer conserves units except declared network fee');
select throws_ok($$ select pg_temp.post(pg_temp.e('cash_transfer','{"amount":"10","toAccountId":"a3333333-3333-4333-8333-333333333333"}')) $$,'P0001',null,'same-currency cash transfer required');
select is(pg_temp.post(pg_temp.e('fx','{"amount":"80","receiveAmount":"1","toAccountId":"a3333333-3333-4333-8333-333333333333"}')),1,'explicit actual FX receipt posts');

insert into review(draft) values(jsonb_build_array(pg_temp.e('interest','{"amount":"10","externalId":"import-interest"}')));
update review set id=public.stage_ledger_import('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','Reviewed fixture',draft);
select is((select count(*) from public.transactions where external_id='import-interest'),0::bigint,'staging does not post financial records');
select throws_ok($$ select public.post_ledger_events('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',jsonb_build_array(pg_temp.e('interest','{"amount":"11","externalId":"import-interest"}')),(select id from review)) $$,'P0001',null,'confirmation cannot change reviewed draft');
select is(public.post_ledger_events('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select draft from review),(select id from review)),1,'explicit reviewed batch posts');
select throws_ok($$ select public.post_ledger_events('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select draft from review),(select id from review)) $$,'P0001',null,'confirmed job cannot be replayed');
select throws_ok($$ select public.post_ledger_events('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',jsonb_build_array(pg_temp.e('interest','{"amount":"5","externalId":"rollback-first"}'),pg_temp.e('withdrawal','{"amount":"999999","externalId":"rollback-second"}'))) $$,'P0001',null,'batch failure rolls back every row');
select is((select count(*) from public.transactions where external_id like 'rollback-%'),0::bigint,'no partial batch transactions');
select lives_ok($$ select public.create_ledger_entity('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','account','{"name":"Reconciled","platform":"Manual","currency":"INR","replacesAssetId":"dddddddd-dddd-4ddd-8ddd-dddddddddddd"}') $$,'manual aggregate explicitly replaced');
select ok((select archived_at is not null from public.assets where id='dddddddd-dddd-4ddd-8ddd-dddddddddddd'),'replacement archives original');
select throws_ok($$ update public.assets set archived_at=null where id='dddddddd-dddd-4ddd-8ddd-dddddddddddd' $$,'P0001',null,'replaced manual aggregate cannot be restored');
select lives_ok($$ select public.save_observation('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','price','{"date":"2021-01-01","instrumentId":"c1111111-1111-4111-8111-111111111111","value":"60","source":"Fixture"}') $$,'sourced price saved');
select lives_ok($$ select public.capture_portfolio_snapshot('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','2021-01-01') $$,'partial snapshot captured');
select is((select (payload->>'missing')::integer from public.portfolio_snapshots limit 1),1,'snapshot flags missing nonzero USD FX');
select lives_ok($$ select public.save_observation('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','fx','{"date":"2021-01-01","currency":"USD","value":"80","source":"Fixture"}') $$,'historical FX saved');
select lives_ok($$ select public.capture_portfolio_snapshot('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','2021-01-01') $$,'covered snapshot captured');
select is((select (payload->>'missing')::integer from public.portfolio_snapshots order by created_at desc limit 1),0,'FX completes snapshot coverage');
select is((select (payload->>'netWorth')::numeric from public.portfolio_snapshots order by created_at desc limit 1),1703.10::numeric,'snapshot equals 19.9*60 + 429.10 cash + 80 FX, excluding replaced total');
select throws_ok($$ update public.portfolio_snapshots set payload='{}' $$,'42501',null,'snapshots immutable');

select set_config('request.jwt.claims','{"sub":"22222222-2222-4222-8222-222222222222","role":"authenticated","aal":"aal1"}',true);
select is((select count(*) from public.transaction_entries),0::bigint,'security-invoker transaction view enforces RLS');
select is((select count(*) from public.import_jobs),0::bigint,'reviews isolated by portfolio');
select is((select count(*) from public.portfolio_snapshots),0::bigint,'snapshots isolated by portfolio');
select throws_ok($$ select pg_temp.post(pg_temp.e('deposit','{"amount":"1"}')) $$,'P0001',null,'cross-portfolio RPC denied');
select set_config('request.jwt.claims','{"sub":"33333333-3333-4333-8333-333333333333","role":"authenticated","aal":"aal1"}',true);
select ok((select count(*)>0 from public.transactions),'member viewer reads ledger');
select throws_ok($$ select pg_temp.post(pg_temp.e('deposit','{"amount":"1"}')) $$,'P0001',null,'viewer cannot post events');
select throws_ok($$ select public.save_observation('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','fx','{"date":"2021-01-01","currency":"USD","value":"1","source":"Viewer"}') $$,'P0001',null,'viewer cannot write observations');
select * from finish();
rollback;
