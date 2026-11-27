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
select throws_ok($$ select * from public.mutual_fund_schemes $$,'42501',null,'anonymous MF denied');
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated","aal":"aal1"}',true);
select throws_ok($$ select public.create_mutual_fund_scheme('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','manual','12345','INF000000001','Other','AMC','Equity','Direct') $$,'P0001',null,'cross-portfolio scheme denied');
select lives_ok($$ select public.create_mutual_fund_scheme('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','manual','12345','INF000000001','Synthetic fund','Fixture AMC','Equity','Direct') $$,'scheme created');
select lives_ok($$ select public.create_mutual_fund_scheme('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','cams','12345','INF000000001','Synthetic fund','Fixture AMC','Equity','Direct') $$,'scheme reconciled by AMFI code');
select is((select count(*) from public.mutual_fund_schemes),1::bigint,'duplicate scheme not inserted');
select lives_ok($$ select public.create_mutual_fund_folio('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.mutual_fund_schemes limit 1),'F-1','CAMS','Synthetic statement') $$,'folio created');
select lives_ok($$ select public.create_mutual_fund_folio('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.mutual_fund_schemes limit 1),'F-1','CAMS','Synthetic statement') $$,'folio replay reused');
select is((select count(*) from public.mutual_fund_folios),1::bigint,'duplicate folio not inserted');
select lives_ok($$ select public.add_mutual_fund_nav('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.mutual_fund_schemes limit 1),'2024-01-01','10.123456789012345678','AMFI fixture') $$,'decimal NAV saved');
select throws_ok($$ select public.add_mutual_fund_nav('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.mutual_fund_schemes limit 1),current_date+1,'10','Future') $$,'P0001',null,'future NAV denied');
select throws_ok($$ insert into public.mutual_fund_nav(portfolio_id,scheme_id,effective_on,nav,source) values('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.mutual_fund_schemes limit 1),current_date,0,'Forged') $$,'42501',null,'direct NAV writes denied');
select lives_ok($$ select public.record_mutual_fund_transaction('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.mutual_fund_folios limit 1),'purchase','2024-01-01','tx-p1','10','100','10','0','CAS fixture') $$,'purchase posted');
select lives_ok($$ select public.record_mutual_fund_transaction('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.mutual_fund_folios limit 1),'purchase','2024-01-01','tx-p1','10','100','10','0','CAS fixture') $$,'identical MF external ID idempotent');
select throws_ok($$ select public.record_mutual_fund_transaction('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.mutual_fund_folios limit 1),'purchase','2024-01-01','tx-p1','11','110','10','0','Changed') $$,'P0001',null,'conflicting MF external ID rejected');
select throws_ok($$ select public.record_mutual_fund_transaction('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.mutual_fund_folios limit 1),'redemption','2024-01-02','tx-r1','-11','110','10','0','CAS fixture') $$,'P0001',null,'redemption cannot negative units');
select lives_ok($$ select public.record_mutual_fund_transaction('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.mutual_fund_folios limit 1),'redemption','2024-01-02','tx-r1','-5','50','10','0','CAS fixture') $$,'partial redemption posted');
select throws_ok($$ select public.record_mutual_fund_transaction('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.mutual_fund_folios limit 1),'redemption','2024-01-03','tx-r2','-6','60','10','0','CAS fixture') $$,'P0001',null,'unit oversell denied');
select throws_ok($$ insert into public.mutual_fund_transactions(portfolio_id,folio_id,kind,occurred_on,external_id,units,amount,nav,fee,source) values('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',(select id from public.mutual_fund_folios limit 1),'purchase',current_date,'forged',10,100,10,0,'Forged') $$,'42501',null,'direct MF transaction writes denied');
select lives_ok($$ select public.record_mutual_fund_document('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/file.pdf','statement.pdf','application/pdf',1024,repeat('a',64),'CAMS','unsupported','pdf_text','PDF_TEXT_EXTRACTION_NOT_IMPLEMENTED','{}') $$,'PDF staged unsupported, not extracted');
select is((select status from public.mutual_fund_documents),'unsupported','unsupported document status explicit');
select throws_ok($$ select public.record_mutual_fund_document('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','a','bad.exe','application/exe',1,repeat('x',64),'Manual','rejected','none','MIME','{}') $$,'P0001',null,'unsupported MIME denied');
select lives_ok($$ select public.record_mutual_fund_document('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/file.csv','statement.csv','text/csv',512,repeat('b',64),'CAMS','review','csv','',jsonb_build_object('preview',jsonb_build_object('headers',jsonb_build_array('folio'),'rowCount',1))) $$,'CSV preview staged without transaction writes');
select is((select count(*) from public.mutual_fund_transactions),2::bigint,'staged document does not write transactions');
select is((select nav::text from public.mf_nav_entries limit 1),'10.123456789012345678','NAV text view preserves decimal');
select set_config('request.jwt.claims','{"sub":"33333333-3333-4333-8333-333333333333","role":"authenticated","aal":"aal1"}',true);
select is((select count(*) from public.mutual_fund_schemes),1::bigint,'viewer can read MF source');
select throws_ok($$ select public.create_mutual_fund_scheme('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','manual','999','INF999999999','Viewer','AMC','Equity','Direct') $$,'P0001',null,'viewer cannot create scheme');
select set_config('request.jwt.claims','{"sub":"22222222-2222-4222-8222-222222222222","role":"authenticated","aal":"aal1"}',true);
select is((select count(*) from public.mutual_fund_schemes),0::bigint,'other user cannot read schemes');
select is((select count(*) from public.mutual_fund_documents),0::bigint,'other user cannot read documents');
select * from finish();
rollback;
