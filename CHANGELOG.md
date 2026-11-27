# Changelog

Only actual changes are recorded. Planned features and unexecuted tests are not completion claims.

## 2026-11-28 - Phase 9 production readiness

### Added
- Authenticated JSON export without provider credentials or private document files.
- `security:check` placeholder/header/key configuration check.
- Guarded `db:restore-drill` synthetic dump/reset/RLS-RPC recreation/verification/cleanup.
- Scrollable navigation and export route with browser regression coverage.

### Verification
- 50 unit tests, 246 PostgreSQL checks and 9 production-build Edge browser tests pass.
- Security placeholder/header check passes.
- Restore drill passes on the dedicated local stack and cleans synthetic rows.
- Lint, strict TypeScript, production build and runtime npm audit pass.

### Remaining blockers
- Vercel production deployment of the Next.js app (project `wealth-os`, `https://wealth-os-liard.vercel.app`) with public Supabase URL, publishable key and site URL. Verified: deployment READY; `/login` HTTP 200.
- Applied all 25 committed migrations (`202611270001`-`202611270025`) to the hosted Supabase project with `supabase db push --remote`; a follow-up dry run reports the remote database is up to date. No pre-push backup was taken (no database password available to the CLI session).
- Hosted Auth configuration: public signup disabled (verified via Auth settings, `disable_signup: true`). Owner invite and token-hash templates remain pending custom SMTP. Real hosted Auth/MFA recovery drill or independent third-party security review remain outstanding.
- Vercel Deployment Protection is enabled; a CLI automation bypass secret was created during verification and still needs manual revocation.
- No live provider, paid API or AI credential was enabled.
## 2026-11-27 - Phase 8 optional AI assistant

### Added
- Opt-in Gemini/Groq OpenAI-compatible server adapter with server-only key/base URL/model configuration.
- Explicit consent/revoke, allowed portfolio-summary/coverage/allocation scope and redacted usage history.
- Daily usage checks, prompt/response limits, timeout/rate/auth/provider errors and no fallback provider.
- Allowlisted deterministic context tools only: known net worth, ledger snapshot and coverage status.

### Safety boundaries
- AI is disabled unless `AI_ENABLED=true`, provider/key/model are configured and portfolio consent is active.
- No prompt or response text is persisted. No SQL, mutation, trade or direct market tool exists.
- Financial totals and missing coverage are computed locally; the model cannot rewrite or invent them.
- No live AI provider/key was configured or called during verification.

### Verification
- 50 unit tests in 12 files, 246 actual PostgreSQL checks and 9 production-build Edge browser tests pass.
- Browser verification confirms the AI page stays off and no prompt button appears without configuration/consent.
- Lint, strict TypeScript, production build and runtime npm audit pass.
## 2026-11-27 - Phase 7 other assets and analytics

### Added
- Gold/silver/SGB/fixed deposit/RD/government/corporate bond/banking/cash/insurance/business/art/collectible/vehicle/personal-use/custom positions.
- Dated values, interest/dividend/maturity/event history and maturity/valuation/sync alert preferences.
- Consolidated allocation, concentration, stored passive-income and missing-coverage analytics.
- Explicit “FI target not set” and no-forecast behavior.

### Verification
- 47 unit tests in 11 files, 226 actual PostgreSQL checks and 8 production-build Edge browser tests pass.
- Browser coverage includes foundation, ledger, integrations, mutual funds, alternatives/retirement, real estate and other-assets/analytics.
- Lint, strict TypeScript, production build and runtime npm audit pass.
## 2026-11-27 - Phase 6 real estate

### Added
- Property records with type/location/area/acquisition evidence, loans and dated outstanding observations.
- Rent, maintenance, improvements, acquisition/sale, principal/interest and other property cash-flow events.
- Append-only property valuations, manual verified overrides and separate gross-value/equity/liability calculations.
- Sourced asking/transacted comparables with sqft/sqm/acre conversion and deterministic P10/median/P90 estimates.

### Boundary
- No portal scraping, broker credential collection or paid comparable feed is implemented.
- Asking evidence is separate from transacted evidence; insufficient evidence produces unavailable estimates.
- Overrides supersede normal valuation history only on/before the as-of date and remain append-only.

### Verification
- 45 unit tests in 10 files, 208 actual PostgreSQL checks and 7 production-build Edge browser tests pass.
- Browser coverage includes foundation, ledger, integrations, mutual funds, alternatives/retirement and real estate.
- Lint, strict TypeScript, production build and runtime npm audit pass.
## 2026-11-27 - Phase 5 alternatives and retirement

### Added
- Alternative investment records for AIF, private equity, venture debt, asset-backed, unlisted and other holdings.
- Capital calls/contributions, distributions, income, fees and append-only alternative valuations with stable references.
- EPF/NPS/PPF/other retirement accounts, contribution components, interest, withdrawals/maturity/distributions and dated balances.
- Deterministic projections and missing valuation/balance coverage.

### Provider boundaries
- Groww AIF, Precize, Amplio and Grip sources remain manual/import-gated; no unverified API or login scraping.
- EPF/NPS/PPF official passbooks/statements require manual sourced entries or later authorised integrations.
- No OTP, PIN, password or account-login field is collected. No return, yield or future balance is inferred.

### Verification
- 41 unit tests in 9 files, 186 actual PostgreSQL checks and 6 production-build Edge browser tests pass.
- Browser coverage includes foundation, ledger/imports, integrations, mutual funds and alternatives/retirement.
- Lint, strict TypeScript and production build pass; runtime npm audit reports 0 vulnerabilities.
## 2026-11-27 - Phase 4 mutual funds and documents

### Added
- Canonical mutual-fund schemes by AMFI code/ISIN, folios by portfolio/scheme/folio number, sourced NAV observations and dated folio transactions.
- Deterministic latest-on/before NAV projection, known units/value/basis/unrealised gain and missing-NAV coverage.
- Private PDF/CSV/XLSX/JPEG/PNG staging in the existing financial-document bucket with 10 MB limit, MIME allowlist and SHA-256 identity.
- CSV/XLSX bounded preview metadata; PDF/image documents remain explicit unsupported extraction records.
- RLS, restricted RPC writes, duplicate scheme/folio reconciliation, stable transaction-ID conflict checks and chronological negative-unit rejection.

### Provider/document boundaries
- MF Central remains partner/consent-gated; no open unrestricted API or live retrieval is claimed.
- CAMS/KFintech/CAS/Groww/FundzBazar source mapping remains manual/review until verified statement formats.
- AMFI NAV updates use manual sourced observations; no unverified live fetch or OCR result is written to financial records.
- PDF text/OCR is not implemented. Unsupported documents cannot produce holdings or transactions.

### Verification
- 37 unit tests in 8 files, 159 actual PostgreSQL checks and 5 production-build Edge browser tests pass.
- Browser verification covers invite/MFA foundation, ledger/imports, integrations and mutual-fund scheme/folio/NAV/transaction/document staging.
- Lint, strict TypeScript and production build pass; runtime npm audit reports 0 vulnerabilities.
## 2026-11-27 - Phase 3 integration infrastructure

### Added
- Integration Centre provider registry and source pages for Binance, CoinDCX, Zerodha, Groww, Vested, INDmoney, CAMS, KFintech, MF Central, AMFI and manual sources.
- Bounded server-side read adapters for Binance Spot account balances, CoinDCX balances and Zerodha holdings. No trade, cancel, transfer or withdrawal endpoint is implemented.
- AES-256-GCM credential envelopes, server-only key configuration, SHA-256 redacted fingerprints, read-only declaration checks and disconnect credential deletion.
- Append-only integration connection, sync-attempt and observed-balance/holding tables with RLS, restricted RPC writes and explicit live/configured/error/disconnected statuses.
- Mobile/keyboard scrollable tables and provider/import/manual status explanations without misleading live claims.

### Provider status
- Binance/CoinDCX/Zerodha are bounded live-adapter candidates; Groww remains unverified because published API access/trading scope and strict read-only verification are not established.
- Vested/INDmoney use import/manual fallback. CAMS/KFintech/MF Central statements and AMFI NAV automation remain later phases.
- No WazirX provider, adapter or seed record exists.

### Verification
- 33 unit tests in 7 files pass, including adapter success/rejection, credential envelope tampering, decimal balances and timeout/rate/auth error classes.
- 131 actual PostgreSQL checks pass across foundation, ledger and integration RLS/RPC/migration tests.
- 4 production-build Edge browser tests pass, including the Integration Centre import/manual/live-adapter gate and accessible mobile table regions.
- Lint, strict TypeScript and production build pass; runtime npm audit reports 0 vulnerabilities.

### Remaining Phase 3 blockers
- No user-created read-only provider credential was available, so Binance/CoinDCX/Zerodha real retrieval and live-verified status were not exercised.
- Provider-side key revocation and account-payload reconciliation to ledger transactions require verified credentials and remain pending.
- Pagination, durable checkpoints, provider quota jobs, and automatic retries are bounded foundations only; no continuous sync or false connected status is enabled.
## 2026-11-27 - Phase 2 portfolio engine

### Added
- Portfolio accounts, canonical instruments, immutable dated transactions and balanced commodity postings through restricted, portfolio-serialised RPCs.
- Decimal FIFO lots/disposals, fees, income, external funding/withdrawals, explicit paired internal security/cash transfers, actual FX receipts and signed split adjustments.
- Historical sourced prices/FX, original-currency costs, INR valuations, realised/unrealised returns, account/asset/portfolio XIRR, period XIRR and flow-free CAGR.
- Normalised CSV/XLSX upload, column mapping, editable preview, stable-ID conflict/replay handling, explicit ambiguous-duplicate decisions, stored review and separate atomic confirmation.
- Ledger and searchable/filterable/sortable/grouped explorer pages, lot/transaction details, observed-date charts and immutable combined net-worth snapshots.
- Combined manual/ledger overview with explicit replacement archival and restoration guard to prevent double counting.

### Database and integrity
- Added portfolio-engine and reconciliation-guard migrations; all new user-owned tables have RLS, read-only client grants and composite ownership constraints.
- Whole-history cash/unit validation rejects invalid backfills, oversells, unfunded purchases and dependent voids atomically.
- Read views expose numeric text; financial contexts use 128-digit Decimal precision, and current totals do not round individual positions before aggregation.
- Bounded XIRR isolation detects tangent/multiple/absent roots and work limits; locally scaled discounted residuals handle differently sized flows.
- Spreadsheet parsing rejects formulas, unsafe references, entity declarations and oversized/over-expanded inputs. Raw uploads are not persisted; logs use error codes, not document/financial contents.

### Verification
- 25 unit tests in 5 files, 96 actual PostgreSQL pgTAP checks and 3 production-build Edge browser tests pass.
- Fresh migration reset succeeds after confirming the dedicated local database has no user records.
- Lint (no warnings), TypeScript and production build pass; runtime dependency audit reports 0 vulnerabilities.
- Browser verification covers reviewed-but-unposted staging, editable correction, confirmation/reload, stable-ID replay, explicit retention of distinct same-valued trades, reconciliation, exact snapshots and mobile/accessibility.
- Fixed a browser-test navigation/reload race; it was not a financial persistence failure.

### Remaining limitations
- Prices and FX are manual sourced observations, not live integrations. Imports are normalised spreadsheets, not broker-specific/CAS/PDF/OCR extraction.
- Transfers require explicit paired legs; unsupported or unmatched provider histories require manual reconciliation. Corporate actions currently support signed unit adjustments, not every asset-specific event.
- Corrections restate effective history; immutable snapshots retain previously captured observations. Missing history suppresses affected metrics; charts are not return indices.
- Phases 3-9, hosted deployment and production recovery verification remain pending approval. Actual billing-credit consumption remains unknown.

## 2026-11-27 - Phase 1 foundation

### Added
- Next.js/React/strict TypeScript application, Tailwind, shadcn/ui button, Lucide, Recharts, Zod and Decimal.js with pinned dependencies.
- Responsive private workspace, accessible navigation, light/dark/system themes and explicit setup/loading/error/empty states.
- Supabase SSR authentication, invitation/recovery callbacks and templates, password flows, sign-out and optional TOTP enrollment/challenge.
- Persistent manual INR assets/liabilities, dated valuation corrections, source evidence, metadata edits and archive/restore.
- Exact net worth/asset/liability summaries, actual-data allocation, missing-coverage and stale-valuation indicators; unavailable return metrics are explained.
- README, local public-environment generation and Vercel/Supabase deployment instructions.

### Database migrations
- Foundation profiles, portfolio ownership/membership, categories, manual records, immutable valuation history, latest-value view, audit events and persisted write limits.
- Lossless numeric text reads/string RPC inputs, category/ownership foreign keys, INR precision constraints and protected recording timestamps.

### Security changes
- RLS on user-owned records; restricted membership administration; private schema functions with fixed search paths.
- Private document bucket/folder policies; no document-processing UI yet.
- Backend-disabled local public signup, per-identity write limits, Auth limits, HTTPS Secure/SameSite cookies and MFA-aware portfolio policies.
- Baseline response headers, environment validation and secret-file ignores. Ordinary user requests do not use administrative keys.

### Verification
- 9 unit tests and 45 real PostgreSQL pgTAP checks pass.
- 2 production-build Edge browser tests pass, exercising invitation/password, persistent exact totals, corrections/archive/restore, incomplete data, themes, mobile/keyboard/axe and real MFA re-login.
- Lint, TypeScript and production build pass on Node 24.22.2; runtime npm audit reports 0 vulnerabilities.
- Browser verification identified and fixed ambiguous select labels, decorative-chart tab stops and a low-contrast status badge.

### Implementation constraints and limitations
- React Hook Form installation was blocked by the package security control; native React action forms plus Zod are used instead. No bypass attempted.
- Disk exhaustion interrupted Chromium installation/build and local Docker. Removed only task-created failed download/cache, used installed Edge, disabled persistent production webpack cache and recovered local Docker. Final verification passes.
- No external account integration/API sync, FX/transaction/return engine, imports/OCR, comparable property valuation, AI, hosted deployment or recovery drill is implemented.
- No self-service lost-authenticator recovery; trusted project administration is required.
- Actual Copilot billing-credit consumption and remaining budget are unknown.

## 2026-11-27 - Documentation prerequisite

### Added
- Initial nine-phase implementation roadmap with dependencies, acceptance gates, approval checkpoints, test/deployment status and credit controls.
- Architecture proposal explicitly separated from the unimplemented application.
- Repository-wide Copilot instructions for incremental, model-independent development.
- Initial official-source API/free-hosting research with unresolved access and permission gates.

### Known limitations
- No application, authentication, database migrations, integrations or deployment exists yet.
- No application tests, lint, TypeScript or build checks have run.
- Docker executable is installed but its daemon was not running at initial inspection.
- Actual Copilot billing-credit consumption is unavailable.
