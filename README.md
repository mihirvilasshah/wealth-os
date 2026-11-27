# WEALTHOS

A private personal wealth workspace. **Phases 1-3 infrastructure** implements invite-only authentication, optional authenticator MFA, manual INR assets/liabilities, an immutable transaction/FIFO/returns/FX engine, reviewed normalised spreadsheet imports, combined recorded net worth and a read-only provider Integration Centre.

This is not yet the complete investment platform. Live provider credential retrieval is not claimed without a real successful read. Broker-specific/CAS/PDF/OCR extraction, property comparables, advanced analytics and optional AI belong to later approval-gated phases. No sample holdings or live market data are substituted.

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

For an existing local portfolio, do **not** reset to upgrade: back up first and apply pending migrations with `npx supabase migration up --local`.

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
- Manual records are aggregate balances, not trading quantities/cost lots. When replacing one with ledger history, select it explicitly during account creation; it is archived and cannot be restored while linked.

Net worth uses Decimal.js and PostgreSQL `numeric`: non-overlapping manual assets plus ledger holdings/cash minus liabilities. Financial amounts are read using text views, never JSON floating-point amounts. Missing values are excluded only from clearly labelled known subtotals.

## Using alternatives and retirement

- Open **Alternatives** to add AIF/private-equity/venture-debt/asset-backed/unlisted holdings and append dated valuations.
- Record capital calls/contributions, distributions, income, fees and transfers with stable references. Distributions and income are not purchases.
- Add EPF/NPS/PPF/other retirement accounts and record employee/employer/government/other contributions, interest, withdrawals and maturity/distributions.
- Add sourced dated retirement balances. Missing passbook/statement values remain unavailable; no login, OTP, PIN or password is collected or inferred.

## Using optional AI

- AI is off unless `AI_ENABLED=true`, `AI_PROVIDER`, `AI_API_KEY`, `AI_MODEL` and allowed server limits are configured.
- Open **AI assistant** and grant explicit consent for only the known portfolio-summary/coverage/allocation scope.
- The assistant receives deterministic local context, never SQL or mutation tools, and cannot execute trades or invent missing values.
- WEALTHOS records provider/model/request/response character counts and tool/status/error codes, not prompt or response contents.
- Missing keys, provider failures and revoked consent keep the app usable and show explicit safe errors.

## Using other assets and analytics

- Open **Other assets** for gold/silver/SGB, fixed/RD/bond/government/banking/cash and personal-use/business/art/collectible/vehicle records.
- Add dated values, principal/interest/maturity and income/movement events with stable references. Personal-use assets remain separate from investments.
- Configure maturity, stale valuation and sync warning windows. Alerts are in-app deterministic records, not push guarantees.
- Open **Analytics** for known allocation/concentration, stored passive income, known liabilities and missing coverage. FI/retirement targets remain unset and forward returns are not fabricated.

## Using real estate

- Open **Real estate** to add property details, acquisition cost, area unit and sourced evidence.
- Add outstanding loans separately. Append dated loan balances as statements arrive; property equity equals gross property value minus the latest known liability.
- Record rent, maintenance, improvements, acquisition/sale, principal/interest and other property cash flows with stable references.
- Append gross-property valuations. Mark only a user-verified estimate as an override; older estimates are retained and never erased.
- Add actual-transacted or asking comparables with area, evidence date and authorised source. The engine reports P10/median/P90 only from stored evidence and never scrapes portals or fabricates confidence.

## Using mutual-fund records

- Open **Mutual funds** to add/reconcile a scheme by AMFI code or ISIN, then add a folio with its source/statement reference.
- Record dated purchases/SIPs, redemptions, switches, dividends and corporate actions with a stable external/reference ID. Redemptions use negative units; purchases use positive units.
- Add sourced NAV observations. Values use the latest stored NAV on/before the report date; missing NAV is incomplete, not zero.
- Duplicate scheme/folio/identical transaction IDs are reconciled; changed transaction contents under the same ID are rejected.
- Upload PDF/CSV/XLSX/JPG/PNG documents up to 10 MB to private storage. CSV/XLSX create a bounded preview; PDF/image files are recorded unsupported until deterministic extraction/OCR exists.
- No CAS/PDF text, OCR result or mutual-fund transaction is written automatically. Manual review and explicit confirmation remain required.

## Using the portfolio engine

1. In **Ledger**, create accounts with their actual cash currencies and canonical instruments with quote currencies/asset classes. Reuse an instrument across accounts.
2. Record complete dated history: external deposit, purchase, sale, dividend/interest, fee and withdrawal events. A purchase is not another contribution. For SIPs/reinvestment, record the corresponding cash and purchase events separately.
3. Use explicit source/destination transfers for internal cash/securities. Security transfers preserve original FIFO lots/currencies/INR basis. Network-fee units are additional source units consumed. FX requires actual destination receipt; no transfer is executed by this app.
4. Enter sourced dated prices and historical FX (INR per one foreign unit). Current quotes do not replace historical cost FX; only prior rates within seven calendar days are eligible.
5. In **Portfolio**, inspect holdings, original costs, remaining FIFO basis, income, realised/unrealised P&L, account/asset/portfolio XIRR and dated periods. Period CAGR requires no intervening external funding/withdrawals. Account returns need transfer-date market values.
6. Capture immutable net-worth snapshots and inspect their coverage. Historical charts require actual stored observations; they do not fabricate daily prices or represent a return index.

Correct a transaction by voiding it and adding its replacement with a new reference. Voids restate effective history, including earlier as-of reports, but preserve original events and previously captured snapshots. Invalid dependent corrections/backdated funding are rejected atomically.

Values/metrics with missing prices or FX are unavailable or explicitly partial. Manual aggregate balances do not establish investment returns. Cost-weighted unrealised return is not a time-weighted portfolio return. Reporting is not a tax calculation.

## Using the Integration Centre

- Open **Integrations** to add a manual source, import source or one of the bounded live-adapter candidates.
- Binance, CoinDCX and Zerodha have read-only balance/holding adapters. Groww is not live-enabled until strict read-only scope and access are independently verified. Vested/INDmoney and mutual-fund sources use import/manual fallback.
- Create provider keys without trading, withdrawal or transfer rights. WEALTHOS encrypts credentials with `WEALTHOS_INTEGRATION_KEY`, stores no plaintext credential, and uses no trade/cancel/transfer/withdrawal endpoints.
- Verify a live candidate only with **Verify & read balances**. A successful provider read creates observed evidence; it does not post buys/sells/deposits or alter net worth.
- Disconnect deletes the local encrypted envelope. Revoke the provider-side key separately.
- No provider connection is marked live merely by configuration. Authentication failures, 429 responses, unsafe account modes, missing credentials and empty/partial results remain explicit.

### Reviewed CSV/XLSX imports

- Create accounts/instruments first, then download the empty header template from **Imports**.
- This phase accepts normalised UTF-8 CSV or values-only XLSX, not native broker/CAS/PDF/OCR statements. Maximum: 2 MB, 200 data rows, 50 columns, 1,024 characters/cell. XLSX uses its first worksheet; formulas/encrypted files are rejected.
- Provide stable external references, ISO dates (or Excel serial dates), account names/IDs and canonical instrument identifiers/IDs. Monetary strings must have no grouping separators, currency symbols or scientific notation.
- Keep funding/purchases in chronological order, including correct same-day row order. Map headers, correct source cells and inspect every row.
- Matching account/reference IDs are skipped safely; changed contents under the same ID are conflicts. Same-valued events with different IDs require an explicit distinct-event/skip decision. Never change a real reference just to bypass conflict detection.
- Store the review, inspect the normalised saved rows and separately check the confirmation box. Staging does not change financial balances; confirmation posts the whole batch atomically.
- Raw files are processed in memory and not retained. Normalised reviewed rows/import history remain stored. Incorrect drafts should remain unconfirmed; stage a corrected review instead.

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

SQL tests run in rolled-back transactions. Current verification: 50 unit tests, 246 real PostgreSQL checks and 9 production-build browser tests, plus clean lint/type/build. Coverage includes reference/edge-case XIRR, FIFO/transfers/FX, parser bounds, RLS, balanced/immutable postings, atomic imports, integrations, mutual funds, alternatives/retirement, real estate, other-assets/alerts/analytics and AI-off/consent/adapter boundaries.

Regenerate database types after schema changes using `npm run db:types`. The generated numeric `amount` type is not an invitation to read money as a JavaScript number: read `amount_text` and use string-valued RPC inputs.

## Stack notes

- Next.js App Router, React, strict TypeScript, Tailwind, shadcn/ui button, Lucide, Recharts, Supabase SSR/Auth/Storage, Zod and Decimal.js.
- Native React action forms replace the requested React Hook Form **because the environment's package security control blocked its installation**. No bypass or substitute download was attempted.
- Production builds use webpack with persistent production cache disabled to reduce local disk pressure; development retains normal caching.
- No remote web fonts are required.
- Basic security headers are present; full production hardening/review remains Phase 9.

See [deployment documentation](docs/DEPLOYMENT.md) for the Vercel/Supabase setup and limitations.
