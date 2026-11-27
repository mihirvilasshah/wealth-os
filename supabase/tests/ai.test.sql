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
select throws_ok($$ select * from public.ai_consent $$,'42501',null,'anonymous consent denied');
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated","aal":"aal1"}',true);
select throws_ok($$ select public.grant_ai_consent('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','gemini') $$,'P0001',null,'cross-portfolio consent denied');
select throws_ok($$ select public.grant_ai_consent('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','openai') $$,'P0001',null,'unsupported provider denied');
select lives_ok($$ select public.grant_ai_consent('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','gemini') $$,'Gemini consent stored');
select is((select provider from public.ai_consent),'gemini','consent provider persisted');
select is((select revoked_at is null from public.ai_consent),true,'consent initially active');
select lives_ok($$ select public.record_ai_usage('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','gemini','fixture-model',100,200,array['known_net_worth','coverage_status'],'succeeded','') $$,'redacted successful usage recorded');
select is((select prompt_chars from public.ai_usage),100,'prompt character count stored');
select is((select response_chars from public.ai_usage),200,'response character count stored');
select is((select tool_names from public.ai_usage),array['known_net_worth','coverage_status'],'allowlisted tool names stored');
select lives_ok($$ select public.record_ai_usage('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','groq','fixture-model',50,0,array[]::text[],'failed','AUTH_FAILED') $$,'redacted failed usage recorded');
select is((select error_code from public.ai_usage where status='failed'),'AUTH_FAILED','safe provider error code stored');
select lives_ok($$ select public.revoke_ai_consent('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa') $$,'consent revoked');
select is((select revoked_at is not null from public.ai_consent),true,'revocation persists');
select is(public.ai_usage_allowed('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',20),true,'usage limit permits normal low usage');
select throws_ok($$ insert into public.ai_usage(portfolio_id,provider,model,prompt_chars,response_chars,status) values('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','gemini','Forged',1,1,'succeeded') $$,'42501',null,'direct AI usage writes denied');
select set_config('request.jwt.claims','{"sub":"33333333-3333-4333-8333-333333333333","role":"authenticated","aal":"aal1"}',true);
select is((select count(*) from public.ai_consent),1::bigint,'viewer can read consent');
select throws_ok($$ select public.grant_ai_consent('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','groq') $$,'P0001',null,'viewer cannot grant consent');
select set_config('request.jwt.claims','{"sub":"22222222-2222-4222-8222-222222222222","role":"authenticated","aal":"aal1"}',true);
select is((select count(*) from public.ai_consent),0::bigint,'other user cannot read consent');
select is((select count(*) from public.ai_usage),0::bigint,'other user cannot read usage');
select * from finish();
rollback;
