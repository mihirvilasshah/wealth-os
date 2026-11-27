# Deployment and operations - Phases 1-9

The application has a production build target for Vercel, but no hosted deployment is implied. Check [current status](../IMPLEMENTATION_PLAN.md) for actual verification/deployment evidence. Full production acceptance, independent security review and recovery drills are Phase 9.

## Supabase

1. Create a dedicated project; review current Free quotas/inactivity pauses.
2. Apply committed migrations to the intended project using a reviewed migration process. Back up existing data first. Never run local reset/test teardown against hosted data.
3. Verify RLS is enabled on all public user-owned tables, valuation/transaction/price/FX views are security-invoker, and the financial document bucket is private. Apply both portfolio-engine and reconciliation-guard migrations after the foundation.
   - Apply integration migrations and verify credential/attempt/observation RLS. The credential table must have no authenticated direct grant/policy. Configure `WEALTHOS_INTEGRATION_KEY` only as a server-only 32-byte secret outside browser/public variables.
   - Apply mutual-fund migrations and text views. Verify private document storage policies, 10 MB limit and MIME allowlist. PDF/OCR extraction is intentionally unavailable and must not be enabled via undocumented writes.
   - Apply alternative/retirement migrations and text views. No passbook/login/OTP/PIN credential fields are supported; official statements remain manual/reviewed sources.
   - Apply real-estate migrations/text views. Only authorised comparable evidence is supported; no scraping service or paid comparable feed is configured.
   - Apply other-asset/alert migrations and text views. Live gold/bond/FD/sync feeds remain disabled; analytics uses only stored observations.
   - Apply AI migrations and configure AI keys/server limits only in server-only environment variables. Default `AI_ENABLED=false`; provider consent and model are never assumed.
4. Disable public signup and anonymous auth. Set minimum password length to 12, confirmation enabled, refresh-token rotation enabled, and secure password change enabled.
5. Enable TOTP enrollment/verification. Set appropriate Auth rate limits and trusted SMTP settings within the budget; default email delivery has limits and is not guaranteed production mail service.
6. Configure exact Site URL, redirect allowlist and invitation/reset token-hash templates from the [README](../README.md).
7. Invite the initial owner through trusted administration, not application code. No service-role key is needed for routine app requests.

RLS ownership/membership and AAL2 requirements are enforced by the migration. Hosted Auth settings are separate from SQL and must be applied explicitly: local `supabase/config.jsonc` is not automatically production Auth configuration.

## Vercel

1. Import the Git repository into your authorised Vercel account; review Hobby personal-use eligibility.
2. Select Next.js and Node 24.x. Install with `npm ci`; build with `npm run build`.
3. Configure these values independently for production and preview environments:
   - `NEXT_PUBLIC_SUPABASE_URL`: intended Supabase project HTTPS URL.
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: project publishable key, not secret/service-role.
   - `NEXT_PUBLIC_SITE_URL`: exact deployed HTTPS origin.
4. Keep preview environments separate from production data. Do not share production Auth cookies or redirect allowlists with arbitrary preview domains.
5. Deploy, then update Supabase's exact Site URL/redirect settings if needed and redeploy after public environment changes.
6. Verify real invitation/sign-in/sign-out/MFA, own-record CRUD/reload, reviewed import/confirmation, exact ledger/snapshot totals, unauthorised isolation, theme/mobile behaviour and absence of secrets from browser assets.

No optional provider or AI key is required. Missing/invalid core configuration routes to an explicit setup screen; it does not display demonstration data.

## Jobs and optional services

Phases 1-2 have no sync, scheduler, OCR worker or AI request path. There is intentionally no dummy cron configuration or falsely connected adapter. Prices/FX are sourced manual observations; snapshots are explicit on-demand captures. Add bounded jobs only in their approved phases.

Vercel Hobby cron supports daily intervals, not guaranteed 5-15 minute unattended refresh. On-demand refresh and local/on-demand document processing are approved fallbacks. Never start fire-and-forget serverless jobs or evade quotas with duplicated schedules.

## Security and operations

- Deploy only with HTTPS. Confirm secure session handling and headers in the target environment.
- API errors exposed to the UI are generic or controlled validation messages; server logs record operation/error codes rather than financial payloads or credentials.
- Avoid logging invitation/reset query strings in any additional monitoring or proxies.
- Database financial mutations are rate-limited per identity using an atomic private counter; Auth has its own server-side limits.
- No broker keys are collected. Reviewed normalised CSV/XLSX files are processed in memory (2 MB upload, 200 rows); raw files are not retained, while normalised drafts/history persist in the database. Next.js action bodies are capped at 3 MB for multipart overhead.
- XLSX parsing has bounded archive expansion and rejects formulas/entities/unsafe references. This is not universal statement extraction or a production malware-scanning service.
- Private storage policies are a baseline; parser scanning, retention and signed-download workflows arrive with document processing.
- Back up database and storage separately through a trusted administrative process. Free hosting does not imply paid automated backups. Encrypt exports and never commit them.
- Before updating a deployed schema, test migrations and restores in a separate environment. Run `npm run security:check` and `npm run db:restore-drill` only against the dedicated local stack. Hosted restore acceptance requires production credentials and an independent reviewed run.
- Free Supabase may pause for inactivity; no always-on uptime promise is made. Surface outages rather than substitute balances.
- On the shared development machine, stop only this repository's Supabase stack using `npm run db:stop`; do not prune unrelated Docker resources or terminate processes by name.
