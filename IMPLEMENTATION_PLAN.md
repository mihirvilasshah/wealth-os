# WEALTHOS implementation plan

## Objective and current status

Build a private, production-ready personal wealth and investment command centre using actual stored data, deterministic decimal calculations, secure integrations and transparent provenance.

The original specification is preserved in [PROMPT.md](PROMPT.md). Development is incremental; each phase requires approval before it starts. Documentation and Phases 1-2 are implemented and locally verified. Phases 3-9 remain unapproved and unimplemented. This is a working foundation and portfolio engine, not a production-complete wealth platform.

## Operating decisions

- Invite-only single owner initially; portfolio membership supports family roles later.
- Next.js App Router, React, strict TypeScript, Tailwind, shadcn/ui, Lucide, Recharts, Zod, Supabase PostgreSQL/Auth/Storage and Decimal.js. Native React action forms replace React Hook Form because the environment's package security control blocked its installation; no bypass was attempted.
- Core operation has no mandatory paid API or AI dependency. Free-tier limits may require on-demand refresh and local/on-demand document processing.
- INR reporting preserves original currencies. Missing prices, costs or FX produce coverage warnings and unavailable affected metrics, never invented zero values.
- FIFO reporting for supported securities/crypto, explicit lots where reliable statements supply them; document asset-specific exceptions. Not a tax-filing service.
- Only verifiably read-only integration credentials are acceptable. Import/manual fallback otherwise.
- Document-only passwords may be processed transiently, never stored/logged. Never collect financial-account passwords, OTPs or PINs.
- No production fixture holdings or fabricated integration/connection status.

## Documentation-first prerequisite

- [x] Inspect repository: only original brief existed; clean worktree.
- [x] Establish nine-phase roadmap and architecture proposal.
- [x] Create, review and commit all four mandatory project documents before feature implementation (documentation-only commit `16c7d78`).
- [x] Keep completed work, test evidence, blockers and deployment status accurate through the Phase 1 checkpoint.

## Phase 1 - Foundation (completed and locally verified)

Dependencies: documentation committed; compatible toolchain; real local Supabase or dedicated test project.

- [x] Configure Next.js, strict TypeScript, Tailwind, shadcn/ui and UI dependencies.
- [x] Configure unit, browser and SQL/RLS tests, lint and production build.
- [x] Add environment validation, secret ignores and placeholder-only environment example.
- [x] Add foundational migrations: profiles, portfolios, members, categories, manual assets/liabilities, dated valuations and audit events.
- [x] Enforce ownership constraints, invite-only auth, SSR session protection and tested RLS.
- [x] Configure private document-storage policy baseline.
- [x] Implement accessible responsive navigation, light/dark/system themes and empty/error/loading states.
- [x] Implement persistent manual assets/liabilities, corrections, archival and provenance.
- [x] Implement decimal net worth and genuine-data dashboard with freshness/coverage.
- [x] Run tests, lint, TypeScript, build and actual local database/browser verification.
- [x] Update documentation with results for the Phase 2 approval checkpoint.

Acceptance:
- Fresh migration reset succeeds; unauthenticated/cross-user access and ownership escalation fail.
- Invited owner can authenticate, log out and persist/reload asset and liability records.
- Decimal fixture: `100000.10 + 25000.20 - 20000.05 = 105000.25`.
- Missing valuations are not zero; known subtotals are labelled incomplete. Unsupported return metrics are unavailable.
- Theme/mobile/keyboard checks pass; production contains no fixture finance values.
- All relevant tests/lint/type/build checks pass. Real DB verification cannot be replaced by mock auth.

## Phase 2 - Portfolio engine (completed and locally verified)

Depends on Phase 1.

Authorised by the user's continuation. Implement the ledger before integrations. Accounts explicitly replace/retire matching manual aggregates when selected; otherwise manual records remain separate. Prices/FX are dated, sourced manual observations in this phase, not fabricated live feeds. Spreadsheet imports use a documented normalised template with column mapping and mandatory review, not assumed broker-specific formats.

- [x] Canonical instruments, platform accounts, immutable ledger legs, derived FIFO lots/disposals and explicit manual-aggregate reconciliation.
- [x] Contributions/withdrawals and SIP funding/purchases, partial redemptions, dividends/interest, fees and signed corporate-action unit adjustments.
- [x] Decimal XIRR/CAGR/absolute/annualised/cost-weighted unrealised and realised/unrealised reporting.
- [x] Historical FX, prices, immutable snapshots and explicit historical coverage.
- [x] Staged normalised CSV/XLSX mapping, editable preview, stable-ID/ambiguous-duplicate review and atomic confirmed imports.
- [x] Explorer search/filter/sort/group, original-currency asset details, lots, transactions and observed-date historical charts.

Acceptance: monetary fixtures agree to minor units; reference XIRR agrees within `1e-8` with scale-aware residual tests; no-root/multiple-root outcomes explicit. Repeated/overlapping imports are idempotent without collapsing legitimate identical trades. Binance/CoinDCX transfers preserve cost basis and consolidated wealth, with explicit fees/unmatched legs. Do not count cash deposits, purchases and snapshot holdings repeatedly.

Verified with 25 unit tests, 96 real database checks and 3 production-build browser tests across Phases 1-2. The browser flow verifies manual replacement, exact combined totals, staging without posting, editable corrections, confirmed persistence, replay deduplication, explicitly retained distinct trades, snapshots, mobile/accessibility and blocked aggregate restoration.

Boundaries: prices/FX remain sourced manual observations; imports are normalised values-only spreadsheets, not broker-specific/CAS/PDF/OCR parsers. Transfers require explicit paired source/destination data; unpaired withdrawal/deposit inference is not implemented. Lots/disposals are deterministic projections, not separately editable records. Account returns need transfer-date market values; period CAGR is withheld when external flows intervene. Charts use actual stored observations only, not a continuous performance index. Later asset-specific actions/statement formats remain in their approved phases.

## Phase 3 - API integrations (approved, infrastructure locally verified; live credential verification pending)

Depends on Phase 2.

Authorised by the user's continuation. Live adapters remain disabled until a verifiably read-only credential passes a real retrieval. No paid provider/API or credential is enabled automatically. Provider status, scopes, cost, permissions, freshness and history completeness are reported explicitly; unverified providers use import/manual fallback.

- [x] Verified official access/pricing pages and separate provider scopes/cost/geography/history gates; live status is never inferred.
- [x] Integration Centre for API/import/manual sources, connection verification state, scopes, timestamps, freshness, errors, counts, sync history and disconnect.
- [x] Binance, CoinDCX and Zerodha bounded read adapters for balance/holdings reads; no trade/order/cancel/transfer/withdrawal endpoint is implemented.
- [x] Groww, Vested, INDmoney, CAMS/KFintech/MF Central and AMFI status researched; paid/unverified providers remain explicit import/manual fallback.
- [x] AES-GCM credential envelopes, redacted fingerprints, rate/timeout/auth/unsafe-key errors, append-only observations/attempts and revocation.

Acceptance: no trading/transfer/withdrawal operations; unsafe keys rejected. Test pagination, expired auth, 429s, duplicates, partial histories and revocation. Real retrieval is required for live-verified status; otherwise label unverified and test fallback.

Locally verified: 33 unit tests, 131 actual PostgreSQL checks and 4 production-build browser tests. Live credential retrieval and provider-side key revocation cannot be verified without user-created read-only credentials and separate network/provider approval. No live provider was marked connected. Groww, Vested and INDmoney remain fallback/unverified; Binance/CoinDCX/Zerodha adapters remain configured until a real read succeeds.

## Phase 4 - Mutual funds and documents (approved, infrastructure locally verified; partner/OCR extraction pending)

Depends on Phases 2-3.

- [x] MF Central official access/consent/partner boundary researched; no public unrestricted API is assumed.
- [x] CAMS/KFintech/CAS/Groww/FundzBazar source labels and canonical scheme/ISIN/folio reconciliation model.
- [x] AMFI-derived/manual NAV observations with sourced effective dates and latest-on/before valuation.
- [ ] Deterministic PDF text/OCR extraction and broker-specific CAS/PDF normalisation (not implemented; PDF/images are staged unsupported).
- [x] Private PDF/CSV/XLSX/JPG/PNG staging, MIME/size/digest checks and manual-preview-only CSV/XLSX.
- [x] Manual correction/confirmation boundary, folio/scheme deduplication, immutable transaction external IDs and document history.
- [x] Bounded 10 MB documents, private storage, transient upload bytes and explicit unsupported/extraction/error statuses.

Acceptance: tested document variants identified; malformed/unsupported files fail explicitly or use manual mapping. No unverified extraction writes. Cross-statement folios do not duplicate holdings. Free-host limits respected with approved local/on-demand path.

Locally verified: 37 unit tests, 159 PostgreSQL checks and 5 production-build browser tests across Phases 1-4. Browser coverage includes private CSV staging, scheme/folio/NAV/transaction persistence and mobile/a11y. PDF and image files are stored private and explicitly marked unsupported; no PDF/OCR text or financial transaction was fabricated. Live MF Central consent/partner access and AMFI automation still require provider verification.

## Phase 5 - Alternatives and retirement (completed and locally verified)

Depends on Phases 2 and 4.

- [x] AIF, private equity, venture debt, asset-backed, unlisted and other alternative records.
- [x] Groww AIF, Precize, Amplio and Grip source boundaries; no unrestricted API or login scraping implemented.
- [x] EPF/NPS/PPF/other retirement records and employee/employer/government/other contributions, interest, withdrawals and maturity/distributions.
- [x] Authorised access remains provider-gated; statement/manual paths and sourced valuation/balance observations are implemented.

Acceptance: contributions/distributions reconcile without duplicating reported balances; valuation freshness and missing history explicit; no login scraping.

Locally verified: 41 unit tests, 186 PostgreSQL checks and 6 production-build browser tests across Phases 1-5. Alternative and retirement values remain manual/sourced; no provider balance or passbook is inferred. Live third-party retirement/alternative providers remain unverified.

## Phase 6 - Real estate (completed and locally verified)

Depends on Phases 1-2 and document infrastructure.

- [x] Property types, address/location, carpet/built-up/land area, acquisition cost and improvements.
- [x] Property loans/EMIs, dated outstanding observations, rent/maintenance/property cash flows and exact gross-equity calculation.
- [x] Sourced comparable records from authorised/manual/broker/actual transaction/government/licensed evidence.
- [x] Deterministic sqft/sqm/acre normalisation, transacted preference, 30% outlier filter and P10/median/P90 ranges with evidence counts/confidence.
- [x] Append-only valuations and manually verified overrides; asking and transacted comparables remain separately disclosed.

Acceptance: test area conversion/basis compatibility, comparable selection/outliers, insufficient data, valuation ranges, overrides and loans. Count property liabilities exactly once. No unauthorised portal scraping or fabricated confidence.

Locally verified: 45 unit tests, 208 PostgreSQL checks and 7 production-build browser tests across Phases 1-6. Comparable methods use only stored evidence; no portal scraping, paid feed or invented confidence exists. Live area licensing and comparable sources remain manual/authorised.

## Phase 7 - Other assets, analytics and alerts (completed and locally verified)

Depends on Phases 2, 5 and 6.

- [x] Gold/silver/SGB/FD/RD/government/corporate bond/banking/cash positions and sourced observations.
- [x] Insurance, business, art, collectible, vehicle and custom categories.
- [x] Investments and depreciating personal-use assets are classified separately.
- [x] Consolidated known allocation, concentration, income and missing coverage analytics.
- [x] Geography/currency/sector/market-cap source detail remains future; current analytics use stored class values.
- [x] FI/retirement target and future returns are explicitly not set/fabricated.
- [x] Configurable maturity, valuation-stale and sync-stale preferences plus recorded alert history.

Acceptance: totals reconcile with selected records/filters; no double counting cash/liquid funds. Unknown classifications visible. Projections are not guarantees. Test deduplicated alerts and responsive/a11y behaviour.

Locally verified: 47 unit tests, 226 PostgreSQL checks and 8 production-build browser tests across Phases 1-7. No yield, FI ratio or price forecast is fabricated. Live gold/FD/bond/sync feeds and actual geography/sector source feeds remain pending or import/manual.

## Phase 8 - Optional AI assistant (completed and locally verified; live provider retrieval not enabled)

Depends on deterministic authorised services from Phases 2 and 7.

- [x] Gemini/Groq OpenAI-compatible adapters; server-only key/base URL/model; no hardcoded assumed model.
- [x] Explicit consent/revoke, scope, redacted usage, timestamps and no prompt/response payload storage.
- [x] Allowlisted tools: known net worth, ledger snapshot and coverage status only; no SQL or mutation tools.
- [x] Daily usage check, prompt/response limits, provider/auth/rate/timeout handling and no fallback provider.
- [x] Missing-key/provider-failure/disabled-AI operation leaves core finance fully usable.

Acceptance: all core functions work without AI keys; tests cover limits/failures/fallback/usage/authorisation. AI never calculates financial totals, executes trades or invents holdings.

Locally verified: 50 unit tests, 246 PostgreSQL checks and 9 production-build browser tests. No AI key/model was enabled, no external prompt was sent, and no provider response was used as financial truth. Live Gemini/Groq credentials and production privacy review remain user/provider-gated.

## Phase 9 - Production readiness (locally verified; hosted deployment pending)

Depends on all prior approved phase gates.

- [x] Full local regression, security configuration review and critical issue resolution.
- [x] Auth/MFA/session/RLS/storage/credential/file/job/header/log/dependency hardening implemented and tested locally.
- [x] Accessibility, keyboard, themes, mobile/tablet/desktop and scrollable navigation/browser tests.
- [x] Vercel app deployment (production READY, `/login` HTTP 200) with public Supabase env and site URL configured.
- [x] Hosted migrations applied (25 of 25; remote dry run reports up to date).
- [ ] Hosted Auth: public signup disabled (verified). Owner invite, token-hash Invite/Reset templates (custom SMTP required) and real Auth/MFA/restore verification remain pending.
- [x] Privacy-preserving redacted AI/provider usage, safe error handling and explicit free-tier/outage limitations.
- [x] Authenticated JSON export, offline guidance, DB/document recovery runbook and guarded local restore drill.
- [x] README/deployment documentation and mandatory project documents accurate.
- [ ] Verify every final acceptance criterion against evidence; hosted deployment remains a user/blocker gate.

Acceptance: all relevant suites/build pass; authorised Vercel deployment verified with actual auth/persistent data and optional keys absent; safe restore drill succeeds; no critical known security/arithmetic/integrity issues. Missing credentials/deployment access remain blockers.

## External limitations and initial research

Revalidate before implementing providers. Research does not grant account access or licensing.

| Provider | Finding / required gate |
| --- | --- |
| Zerodha | [Pricing](https://zerodha.com/products/api/): free Personal portfolio access; live/history Connect INR 500/month. Read-only credential scope not established; import fallback unless verified. |
| Groww | [API](https://groww.in/trade-api): INR 499 + taxes/month. No paid access without approval; verify safe scopes. |
| Binance | [Quick start](https://developers.binance.com/en/docs/products/common/sapi/quick-start): reading permission documented. Verify actual key, geography, hosting/IP restrictions and history. |
| CoinDCX | [Reference](https://docs.coindcx.com/): signed balances/trades documented; strict read-only scopes and complete history still unverified. |
| MF Central | [Official site](https://www.mfcentral.com/) confirms consolidation, not open/free developer entitlement. Obtain official partner/consent/fee details; CAS fallback. |
| AMFI | [NAV downloads](https://www.amfiindia.com/net-asset-value) published; verify permitted automation and mapping. |
| US/alternatives/retirement | No unrestricted portfolio APIs verified; research individually, provide import/manual paths. |
| Property | No licensed public comparable feeds verified; manual/broker/authorised government records first. |
| FX | [Frankfurter](https://frankfurter.dev/) candidate for historical FX; verify API/source/licensing and decimals. |
| Vercel | [Hobby cron](https://vercel.com/docs/schedules/cron-jobs/usage-and-pricing) daily only; cannot promise unattended 5-15 minute refresh. |
| Supabase | [Free tier](https://supabase.com/pricing) has quotas/inactivity pauses; paid backups/uptime not assumed. |
| AI | Verify model availability, free limits and privacy terms in Phase 8; no hardcoded assumed-free model. |

## Testing and deployment status

Verified locally on Node `v24.22.2` with actual Supabase/PostgreSQL and installed Microsoft Edge:

| Command | Actual result |
| --- | --- |
| `npm run db:reset` | Phase 1 foundation migrations apply from scratch; later migrations apply incrementally; reset was guarded by confirmed-empty dedicated local portfolio tables. |
| `npm run test` | 50 tests pass in 12 files: foundation/finance, integrations, mutual funds, alternatives/retirement, real estate, other-assets/analytics and AI adapters. |
| `npm run test:db` | 246 pgTAP checks pass across foundation, ledger, integrations, mutual-fund, alternatives/retirement, real-estate, other-asset and AI policies/RPCs. |
| `npm run lint` | Pass, no warnings. |
| `npm run typecheck` | Pass. |
| `npm run build` | Production build passes, including strict TypeScript. |
| `npm run test:e2e` | 9 browser tests pass against final production build/schema: foundation, ledger/imports, integrations, mutual funds, alternatives/retirement, real estate, other-assets/analytics and AI-off fallback. |
| `npm run security:check` | Pass: placeholder-only env, server-only key names and required security headers. |
| `npm run db:restore-drill` | Pass: synthetic dump, dedicated local reset, RLS-RPC recreation, verification and cleanup. |
| `npm audit --omit=dev` | 0 reported runtime dependency vulnerabilities. Not a substitute for a security review. |

Database types are generated from the migrated local schema. Test identities/data are removed; SQL fixtures roll back. No demonstration portfolio is seeded.

Initial Chromium installation and a cache-heavy build hit local disk exhaustion. The failed task-created download/cache were removed, installed Edge was used, production webpack persistence was disabled, and the task-started Docker runtime was recovered. Final build, database and browser checks pass; no unrelated files/resources were pruned.

Deployment configuration and instructions exist in [README.md](README.md) and [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). No Vercel or hosted Supabase deployment has been performed; production acceptance remains Phase 9.

## Blockers / decisions

- Local Supabase verification is complete; production provisioning/deployment is still pending.
- Production provisioning, invitations, environment configuration and Vercel access need authorised user accounts; never request secrets in chat.
- Live integration verification needs user-created strictly read-only credentials through secure configuration.
- Document format coverage needs synthetic/sanitised fixtures; do not claim universal statement support.
- Provider access/cost/licensing and free-tier quotas must be rechecked at their phase gates.
- React Hook Form installation was blocked by the package security control. Native React forms plus Zod are the documented Phase 1 alternative.
- No live integrations, broker-specific/CAS/PDF/OCR parsing, comparable valuation, AI or production recovery workflow is implemented yet.
- MFA lost-device recovery currently requires independently verified project administration; no self-service removal/recovery is available.

## Credit management

Envelopes: P1 300, P2 500, P3 450, P4 350, P5 200, P6 250, P7 250, P8 200, P9 500; total 3,000.

Actual billed usage/remaining credits are unknown, not zero. User supplies billing checkpoints if telemetry is unavailable. Review at 2,100; prioritise essentials at 2,400; stop optional work for approval at 2,700; stop AI implementation at 3,000 for explicit approval before any extension toward 3,500. Never purchase credits or enable paid services automatically.

Fusion/Auto selection depends on client availability; never claim an unobserved model/orchestrator or invent credit costs. Prefer direct bounded tasks; independent review is for meaningful financial/security changes.

## Maintenance and reporting

After each task: update checkboxes, actual architecture, chronological changes, tests and blockers. After each phase report completed/pending work, exact test results, deployment status, usage visibility and next recommendation; obtain approval before the next phase. Never mark an unverified task complete.
