# WEALTHOS

A private personal wealth workspace. **Phase 1 foundation** implements invite-only authentication, optional authenticator MFA, manual INR assets/liabilities, dated valuation corrections, archival and exact recorded net worth.

This is not yet the complete investment platform. Transactions, XIRR/CAGR, FX, imports/OCR, live integrations, property comparables, advanced analytics and optional AI belong to later approval-gated phases. No sample holdings or live market data are substituted.

## Project context

Read [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md), [ARCHITECTURE.md](ARCHITECTURE.md) and [CHANGELOG.md](CHANGELOG.md) before making changes. The original specification is [PROMPT.md](PROMPT.md). Phase approvals and current verification evidence are tracked in the plan.

## Requirements

- Node.js 24 LTS and npm.
- Docker Desktop running Linux containers for the local Supabase test stack.
- Git.
- Edge for the default browser tests. Another installed Playwright-supported browser may be selected in `playwright.config.ts`.
- Sufficient disk space for dependencies, Docker images and build output. Do not prune shared Docker resources or unrelated files to make space.

Core functionality does not require broker credentials, AI keys or a paid service.

## Local setup (PowerShell)

```powershell
npm ci
npm run db:start
npm run db:reset
npm run setup:local-env
npm run dev
```

`db:reset` destroys data **only in this repository's dedicated local Supabase stack**. Never use reset/test commands against a production project. Generated `.env.local` contains local public configuration only, is ignored by Git and is created without overwriting an existing file.

Open `http://127.0.0.1:3000`. Supabase Studio is normally `http://127.0.0.1:54323`; local test mail is `http://127.0.0.1:54324`. Keep local development ports private and stop the stack when unused:

```powershell
npm run db:stop
```

If configuring a hosted test project instead, copy `.env.example` to `.env.local` and set your project URL, publishable key and exact site URL. HTTPS is required outside localhost. Never put a secret/service-role key in a `NEXT_PUBLIC_` variable. Restart/rebuild after changing public environment values.

### Invite the initial owner

Public signup is disabled in local configuration and must also be disabled in hosted Supabase Auth. There is intentionally no signup screen or self-invitation API.

1. In Supabase Studio/Dashboard, configure Auth Site URL as the exact application origin.
2. The local configuration already includes invitation and recovery templates. In a hosted project, set the **Invite user** email template link to:
   ```html
   <a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&amp;type=invite">Accept WEALTHOS invitation</a>
   ```
3. Set the **Reset password** email template link to:
   ```html
   <a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&amp;type=recovery">Reset WEALTHOS password</a>
   ```
4. Allow the exact `/auth/confirm` URL in redirect settings; do not allow arbitrary origins/wildcards in production.
5. Invite the owner through Supabase's trusted admin dashboard. Open the delivered email (local mail catcher for local development), set a unique password of at least 12 characters, then create the portfolio.

Default Supabase email templates may use fragment-based redirects that this server callback deliberately does not accept. Configure the token-hash templates above. Do not paste invitation/reset links or credentials into logs, issues or chat.

### MFA

Open **Security** to enrol a WEALTHOS TOTP authenticator. The setup key is shown only during enrollment; keep it private. After verifying it, database portfolio policies also require an AAL2 session. Subsequent sign-ins prompt for a fresh authenticator code.

No self-service MFA removal/recovery is implemented yet. Lost authenticators require a verified project-admin recovery process; never disable a factor without independently confirming account ownership. Abandoned unverified factors can be removed through trusted Supabase administration. These are WEALTHOS authentication codes, never broker/bank OTPs.

## Using the foundation

- Create one owned portfolio, then add manual assets or liabilities by category.
- Enter INR amounts as plain decimal strings with at most two fractional digits, not commas or scientific notation.
- Leave an unknown opening amount blank. It appears as unavailable and makes totals explicitly partial.
- Record a valuation date and evidence/source. Future dates are rejected.
- Use **Manage record** to append a dated valuation/correction, edit descriptive metadata, archive or restore.
- Latest effective date wins; later corrections on that date supersede earlier entries without deleting history. Older dated entries do not replace newer valuations.
- Archive excludes a record from current totals but preserves its history.
- Values older than 30 days are flagged. Values from different dates are not represented as a synchronised live valuation.
- Enter gross property value and its outstanding loan separately. Do not add a combined statement balance alongside its underlying assets.
- Phase 1 stores aggregate manual balances, not trading quantities/cost lots. Future ledger migration must reconcile these opening records rather than count both.

Net worth uses Decimal.js and PostgreSQL `numeric`: assets minus liabilities. Financial amounts are read using generated text columns, never JSON floating-point amounts. Missing values are excluded only from clearly labelled known subtotals. P&L, invested capital, returns and historical growth are intentionally unavailable.

## Validation

```powershell
npm run test
npm run test:db
npm run lint
npm run typecheck
npm run build
npm run test:e2e
```

Start local Supabase first. Browser tests use the **production build**, start/stop their own Next.js server, create synthetic identities through the local Auth admin API and clean up only those exact identities. They are hard-guarded to `127.0.0.1:54321` and `supabase_db_WealthOS`; never repoint these tests at hosted data. Traces/screenshots are disabled because tests exercise invitation/password/MFA secrets.

SQL tests run in a rolled-back transaction. They cover ownership, viewer access, immutable valuations, audit, composite foreign keys, storage folders, MFA assurance and persistent mutation limits. Unit tests cover exact arithmetic, coverage/staleness, formatting and financial validation.

Regenerate database types after schema changes using `npm run db:types`. The generated numeric `amount` type is not an invitation to read money as a JavaScript number: read `amount_text` and use string-valued RPC inputs.

## Stack notes

- Next.js App Router, React, strict TypeScript, Tailwind, shadcn/ui button, Lucide, Recharts, Supabase SSR/Auth/Storage, Zod and Decimal.js.
- Native React action forms replace the requested React Hook Form **because the environment's package security control blocked its installation**. No bypass or substitute download was attempted.
- Production builds use webpack with persistent production cache disabled to reduce local disk pressure; development retains normal caching.
- No remote web fonts are required.
- Basic security headers are present; full production hardening/review remains Phase 9.

See [deployment documentation](docs/DEPLOYMENT.md) for the Vercel/Supabase setup and limitations.
