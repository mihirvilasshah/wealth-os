# Deployment and operations - Phase 1

The application has a production build target for Vercel, but no hosted deployment is implied. Check [current status](../IMPLEMENTATION_PLAN.md) for actual verification/deployment evidence. Full production acceptance, independent security review and recovery drills are Phase 9.

## Supabase

1. Create a dedicated project; review current Free quotas/inactivity pauses.
2. Apply committed migrations to the intended project using a reviewed migration process. Back up existing data first. Never run local reset/test teardown against hosted data.
3. Verify RLS is enabled on all public user-owned tables, the current-valuation view is security-invoker, and the financial document bucket is private.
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
6. Verify real invitation/sign-in/sign-out/MFA, own-record CRUD/reload, unauthorised isolation, theme/mobile behaviour and absence of secrets from browser assets.

No optional provider or AI key is required. Missing/invalid core configuration routes to an explicit setup screen; it does not display demonstration data.

## Jobs and optional services

Phase 1 has no sync, scheduler, extraction worker or AI request path. There is intentionally no dummy cron configuration or falsely connected adapter. Add bounded jobs only in their approved phases.

Vercel Hobby cron supports daily intervals, not guaranteed 5-15 minute unattended refresh. On-demand refresh and local/on-demand document processing are approved fallbacks. Never start fire-and-forget serverless jobs or evade quotas with duplicated schedules.

## Security and operations

- Deploy only with HTTPS. Confirm secure session handling and headers in the target environment.
- API errors exposed to the UI are safe generic messages; server logs record operation/error codes rather than financial payloads or credentials.
- Avoid logging invitation/reset query strings in any additional monitoring or proxies.
- Database financial mutations are rate-limited per identity using an atomic private counter; Auth has its own server-side limits.
- No broker keys or documents are collected by the Phase 1 UI. Do not add them through unreviewed fields/scripts.
- Private storage policies are a baseline; parser scanning, retention and signed-download workflows arrive with document processing.
- Back up database and storage separately through a trusted administrative process. Free hosting does not imply paid automated backups. Encrypt exports and never commit them.
- Before updating a deployed schema, test migrations and restores in a separate environment. A full export/restore runbook and demonstrated restore remain pending Phase 9.
- Free Supabase may pause for inactivity; no always-on uptime promise is made. Surface outages rather than substitute balances.
- On the shared development machine, stop only this repository's Supabase stack using `npm run db:stop`; do not prune unrelated Docker resources or terminate processes by name.
