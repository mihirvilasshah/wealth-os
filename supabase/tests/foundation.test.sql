begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;
select no_plan();

insert into auth.users(id, email) values
  ('11111111-1111-4111-8111-111111111111', 'owner@example.test'),
  ('22222222-2222-4222-8222-222222222222', 'other@example.test'),
  ('33333333-3333-4333-8333-333333333333', 'viewer@example.test');
insert into public.portfolios(id, owner_id, name) values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '11111111-1111-4111-8111-111111111111', 'Owner'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', '22222222-2222-4222-8222-222222222222', 'Other');
insert into public.portfolio_members(portfolio_id, user_id, role) values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '11111111-1111-4111-8111-111111111111', 'owner'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', '22222222-2222-4222-8222-222222222222', 'owner'),
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '33333333-3333-4333-8333-333333333333', 'viewer');

select is((select count(*) from public.profiles), 3::bigint, 'auth user trigger creates profiles');
select is((select public from storage.buckets where id = 'financial-documents'), false, 'document bucket is private');

set local role anon;
select throws_ok($$ select * from public.assets $$, '42501', null, 'unauthenticated table access denied');
select throws_ok($$ select public.create_portfolio('Forged') $$, '42501', null, 'unauthenticated bootstrap denied');

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated","aal":"aal1"}', true);
select is((select count(*) from public.portfolios), 1::bigint, 'owner sees only own portfolio');
select lives_ok($$ insert into public.assets(id, portfolio_id, name, kind, category_id, source_label)
  values ('cccccccc-cccc-4ccc-8ccc-cccccccccccc', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'Bank', 'asset', 'cash', 'Manual') $$, 'owner can create own record');
select lives_ok($$ select public.add_manual_valuation('cccccccc-cccc-4ccc-8ccc-cccccccccccc', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '100000.10', current_date, 'First') $$, 'owner can add decimal valuation');
select lives_ok($$ select public.add_manual_valuation('cccccccc-cccc-4ccc-8ccc-cccccccccccc', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '100000.20', current_date, 'Correction') $$, 'correction appends history');
select is((select count(*) from public.asset_valuations), 2::bigint, 'both historical valuations retained');
select is((select amount_text from public.current_asset_valuations), '100000.20000000', 'same-day correction wins losslessly');
select lives_ok($$ select public.add_manual_valuation('cccccccc-cccc-4ccc-8ccc-cccccccccccc', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '1.00', current_date - 1, 'Older') $$, 'older valuation can be recorded');
select is((select amount_text from public.current_asset_valuations), '100000.20000000', 'older date does not replace newer value');
select throws_ok($$ select public.add_manual_valuation('cccccccc-cccc-4ccc-8ccc-cccccccccccc', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '0.001', current_date, 'Invalid') $$, 'P0001', null, 'RPC rejects overprecise INR');
select throws_ok($$ insert into public.asset_valuations(asset_id,portfolio_id,amount,effective_on,source)
  values ('cccccccc-cccc-4ccc-8ccc-cccccccccccc','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',0.001,current_date,'Invalid') $$, '23514', null, 'direct database writes also reject sub-paisa INR');
select throws_ok($$ insert into public.asset_valuations(asset_id,portfolio_id,amount,effective_on,source,created_at)
  values ('cccccccc-cccc-4ccc-8ccc-cccccccccccc','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',1,current_date,'Forged',now() + interval '1 day') $$, '42501', null, 'clients cannot forge recording timestamps');
select throws_ok($$ select public.add_manual_valuation('cccccccc-cccc-4ccc-8ccc-cccccccccccc', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '-1', current_date, 'Invalid') $$, 'P0001', null, 'RPC rejects negative value');
select throws_ok($$ select public.add_manual_valuation('cccccccc-cccc-4ccc-8ccc-cccccccccccc', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '1', current_date + 1, 'Future') $$, '23514', null, 'database rejects future valuations');
select throws_ok($$ update public.asset_valuations set amount = 0 $$, '42501', null, 'valuations cannot be overwritten');
select throws_ok($$ delete from public.asset_valuations $$, '42501', null, 'valuations cannot be deleted');
select throws_ok($$ update public.assets set portfolio_id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb' $$, '42501', null, 'ownership cannot be moved');
select throws_ok($$ update public.portfolio_members set role = 'owner' $$, '42501', null, 'membership cannot be self-administered');
select throws_ok($$ insert into public.assets(portfolio_id,name,kind,category_id,source_label)
  values ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','Intrusion','asset','cash','Manual') $$, '42501', null, 'cannot insert into another portfolio');
select throws_ok($$ insert into public.assets(portfolio_id,name,kind,category_id,source_label)
  values ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','Wrong category','asset','home-loan','Manual') $$, '23503', null, 'asset and category kinds must match');
select is((select count(*) from public.audit_logs), 4::bigint, 'asset and valuation changes are audited');
select throws_ok($$ delete from public.audit_logs $$, '42501', null, 'user cannot erase audit trail');
select lives_ok($$ insert into storage.objects(bucket_id, name)
  values ('financial-documents', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/test.pdf') $$, 'owner can write private portfolio folder');
select throws_ok($$ insert into storage.objects(bucket_id, name)
  values ('financial-documents', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb/test.pdf') $$, '42501', null, 'cannot write another portfolio document');
select throws_ok($$ insert into storage.objects(bucket_id, name)
  values ('financial-documents', '../test.pdf') $$, '42501', null, 'malformed storage folder denied');

select set_config('request.jwt.claims', '{"sub":"22222222-2222-4222-8222-222222222222","role":"authenticated","aal":"aal1"}', true);
select is((select count(*) from public.assets), 0::bigint, 'other user cannot read assets');
select is((select count(*) from public.current_asset_valuations), 0::bigint, 'security-invoker view preserves RLS');
select is((select count(*) from public.asset_valuations), 0::bigint, 'other user cannot read history');
select is((select count(*) from public.audit_logs), 0::bigint, 'other user cannot read audit');
select is((select count(*) from storage.objects where bucket_id = 'financial-documents'), 0::bigint, 'other user cannot read private documents');
with changed as (update public.assets set name = 'Hacked' where id = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc' returning id)
select is((select count(*) from changed), 0::bigint, 'cross-user updates affect no records');
select throws_ok($$ insert into public.asset_valuations(asset_id,portfolio_id,amount,effective_on,source)
  values ('cccccccc-cccc-4ccc-8ccc-cccccccccccc','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',1,current_date,'Forged') $$, '23503', null, 'composite FK blocks cross-portfolio asset reference');

select set_config('request.jwt.claims', '{"sub":"33333333-3333-4333-8333-333333333333","role":"authenticated","aal":"aal1"}', true);
select is((select count(*) from public.assets), 1::bigint, 'viewer can read member portfolio');
select throws_ok($$ select public.add_manual_valuation('cccccccc-cccc-4ccc-8ccc-cccccccccccc', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '1', current_date, 'Viewer') $$, '42501', null, 'viewer cannot write valuations');
select lives_ok($$ select public.create_portfolio('Own portfolio') $$, 'invited identity can bootstrap own portfolio atomically');
select is((select count(*) from public.portfolio_members where role = 'owner'), 1::bigint, 'bootstrap creates own owner membership');
select throws_ok($$ select public.create_portfolio('Duplicate') $$, '23505', null, 'initial one-owned-portfolio limit enforced');

reset role;
insert into auth.mfa_factors(id, user_id, friendly_name, factor_type, status, secret, created_at, updated_at)
values (gen_random_uuid(), '11111111-1111-4111-8111-111111111111', 'Test TOTP', 'totp', 'verified', 'synthetic-only', now(), now());
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated","aal":"aal1"}', true);
select is((select count(*) from public.assets), 0::bigint, 'enrolled MFA requires AAL2 at database boundary');
select set_config('request.jwt.claims', '{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated","aal":"aal2"}', true);
select is((select count(*) from public.assets), 1::bigint, 'AAL2 restores authorised portfolio reads');
select lives_ok($$ update public.assets set archived_at = now() where id = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc' $$, 'owner can archive without deleting history');
select is((select count(*) from public.asset_valuations), 3::bigint, 'archive retains valuation history');

reset role;
update private.write_limits set hits = 60, window_start = date_trunc('minute', clock_timestamp()) where user_id = '11111111-1111-4111-8111-111111111111';
set local role authenticated;
select throws_ok($$ update public.assets set name = 'Rate limited' where id = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc' $$, 'P0001', 'Write limit reached. Try again next minute.', 'database rate limit rejects excessive mutations');

select * from finish();
rollback;
