# WEALTHOS architecture

## Current implementation

Phases 1-2 are implemented and locally verified: Next.js workspace, invite-only Supabase authentication, optional TOTP MFA, portfolio-scoped RLS, manual INR assets/liabilities, append-only dated valuations, archival, audit events, a transaction/FIFO/FX/returns engine, reviewed normalised spreadsheets and combined net worth/allocation.

Phases 1-5 are implemented locally. No live integration status is claimed until a server-side real retrieval succeeds. Broker/API credentials remain server-only and encrypted at rest. Mutual-fund schemes/folios/NAV/transactions reconcile by AMFI code/ISIN and folio identity. Private documents are staged only; PDF text/OCR extraction is explicitly unsupported. Alternatives preserve commitments/events/valuations and retirement accounts preserve sourced balances/contributions/interest/distributions. No passbook/provider login scraping or yield assumption exists. Property-comparable engine, advanced analytics and AI remain later.

The ledger uses immutable dated events and balanced commodity postings, append-only void corrections, per-portfolio serialised validation, derived FIFO lots/disposals and explicit manual-aggregate replacement. Corporate actions specify signed unit adjustments, not inferred ratios. Historical prices/FX are sourced observations; unsupported/missing coverage withholds metrics. Imports stage reviewed, mapped decimal strings and require explicit stable IDs/duplicate decisions.

## Implemented stack and structure

Next.js 16 App Router / React 19 / strict TypeScript; Tailwind 4 and a generated shadcn/ui button; Lucide; Recharts; Zod; Supabase PostgreSQL/Auth/private Storage; Decimal.js. Exact dependency versions are locked. Node 24 is the verified runtime.

Native React `useActionState` forms and server actions replace requested React Hook Form because the environment's package security control blocked that package. No bypass or alternative download was attempted.

Implemented directories:
- `src/app`: auth and protected routes, layouts, server actions and API handlers.
- `src/components`: shared accessible UI.
- `src/features/portfolio`: authorised reads/mutations, Zod schemas, manual forms and allocation chart.
- `src/features/ledger`: authorised account/instrument/event/observation services, ledger forms, explorer and historical chart.
- `src/features/imports`: bounded normalised CSV/XLSX parsing, mapping and editable duplicate review.
- `src/features/integrations`: provider registry, bounded read adapters, encrypted credential envelopes and source/observation history.
- `src/features/mutual-funds`: scheme/folio/NAV/transaction records and private document staging.
- `src/features/alternatives`: alternative investments, retirement accounts, sourced valuations/balances and deterministic event projections.
- `src/features/real-estate`: property/loan/evidence records, area/price normalisation and gross-equity projections.
- `src/features/other-assets`: gold/fixed-income/banking/personal-use positions, observations, events and alert preferences.
- `src/features/ai`: server-only provider adapter, consent/usage data, allowlisted deterministic portfolio context and redacted audit.
- `src/features/security`: authenticator enrollment/challenge.
- `src/lib`: environment, Supabase clients, pure finance and shared validation.
- `supabase/migrations`, `supabase/tests`: versioned SQL and actual database policy/constraint tests.

Server Components load authorised data. Small client components handle interaction and charts. Server mutations validate with Zod, authenticate, authorise membership and invoke services. User requests use their session and RLS, not a service-role shortcut.

`src/proxy.ts` refreshes SSR session cookies and prevents caching; protected routes/actions validate the Auth user. `/setup` explains missing core configuration without mock data. `/auth/confirm` accepts only invitation/recovery token hashes and redirects to a fixed configured origin.

All Supabase SSR/browser cookie writers use SameSite=Lax and Secure on configured HTTPS origins. The supported browser SDK needs access to session cookies (they are not HttpOnly); financial integration secrets are a separate future server-only boundary. Auth token expiration/refresh rotation are enforced by Supabase, not by trusting cookie presence.

The shared responsive layout includes a skip link and three theme controls. The decorative chart is excluded from keyboard/screen-reader interaction; adjacent exact text provides its data. No external web font is required. Production webpack persistence is disabled to reduce build disk pressure; normal development caching is retained.

## Data architecture

`auth.users -> profiles -> portfolios/portfolio_members -> portfolio-owned records`.

Implemented foundation migration:

- `profiles`: auth-triggered identity record.
- `portfolios` / `portfolio_members`: one owned portfolio initially; owner/editor/viewer policy model, with membership administration restricted.
- `asset_categories`: immutable shared classification metadata, not seeded holdings.
- `assets`: portfolio-owned manual asset OR liability, source label, INR currency, archival and explicit `manual_valuation` mode.
- `asset_valuations`: append-only non-negative INR numeric values, at most two fractional digits, effective date, evidence, current actor and database-generated recording time.
- `current_asset_valuations`: security-invoker latest-per-asset view exposing lossless `amount_text`; newer effective date wins, then recording time/ID for same-date corrections.
- `audit_logs`: server-controlled actor/entity/operation/time events without financial payloads.
- `private.write_limits`: atomic per-identity minute counters enforcing 60 asset/valuation mutations per minute.

Clients cannot overwrite/delete valuations or forge recording timestamps. RPCs atomically create an opening asset/valuation and append subsequent valuations using decimal strings. Read services paginate records and valuations in stable 500-row batches. Master records can be archived/restored.

Implemented portfolio-engine migrations additionally provide:

- `ledger_accounts` / `instruments`: portfolio-owned accounts and canonical identifiers, original cash/quote currencies and explicit manual-record replacement.
- `transactions` / `ledger_postings`: immutable events and balanced cash/security/control legs. Writes occur only through restricted RPCs, serialised per portfolio. Whole-history running balances reject negative cash/units and invalid dependent corrections atomically.
- `import_jobs`: immutable reviewed drafts, one-time atomic confirmation and import counts. Stable `(account_id, external_id)` references are idempotent; conflicting contents are rejected. Financially identical rows with different IDs require an explicit keep/skip review; they are not blindly collapsed.
- `market_prices` / `exchange_rates`: append-only sourced observations. Latest effective date, recording timestamp and descending ID break ties consistently in SQL and application reads.
- `portfolio_snapshots`: immutable combined manual/ledger observations, decimal-string totals and missing-coverage counts; snapshots are evidence, not additional holdings.
- `transaction_entries`, `price_entries`, `fx_entries`: security-invoker numeric-to-text read boundaries. All new user-owned tables have member/AAL-aware RLS and no direct user write grants.

The replacement RPC archives a selected manual asset atomically; a database trigger prevents restoring it while linked. Current dashboard and snapshot calculations exclude replaced aggregates independently, preventing double counting.

Future phases add these schema areas incrementally:

- Provider integration accounts, sync state and asset-specific statement identifiers.
- Integrations, server-only encrypted credentials, durable jobs and redacted sync logs.
- Properties, comparables, loans, rent and valuation history.
- Documents, staged extractions/imports, alerts and AI usage.

Composite ownership constraints prevent cross-portfolio account, instrument, destination, correction and valuation references. Provider-specific mapping/reconciliation remains Phase 3-4 work; current imports use a disclosed normalised template.

## Financial engine

Use PostgreSQL `numeric` and decimal strings across boundaries, Decimal.js internally. No floating-point money arithmetic or lossy JSON-number conversion. Only rounded presentation/chart coordinates may become JavaScript numbers.

Implemented net worth uses active dated gross assets less liabilities; property loans are entered separately. Missing valuations produce clearly labelled known subtotals and unavailable records, not zeros. Valuations older than 30 days are flagged. Show coverage count, oldest included date and UTC reporting date; never imply all records share one valuation date.

Formatting uses exact decimal rounding and BigInt/Indian grouping, including values beyond JavaScript safe integer precision. Financial contexts use 128-digit precision; aggregate values round at the reporting boundary, not per position before summation. Only final chart coordinates/percentages become numbers.

The ledger is authoritative for movements; holdings/snapshots are projections/evidence, not new purchases. Transaction legs balance per commodity; trade/FX legs are explicit. Contributions differ from purchases, dividends and internal transfers.

FIFO governs disposals, fee allocation and remaining basis. Security transfers carry original lots, dates and historical INR basis across accounts, including different cash currencies. Declared network-fee units consume additional source lots and report their removed basis separately. No inferred pairing of unmatched provider withdrawal/deposit legs occurs. Explicit-lot/asset-specific exceptions await reliable statement support.

XIRR uses dated external flows plus terminal cash/holdings, actual/365 and bounded log-rate root isolation using derivative critical points. Local discounted-magnitude residuals avoid false roots with differently scaled flows; tangent and multiple roots are distinguished. Search bounds are -99.9999% to approximately 100,000,000%, with 20,000 evaluations, 64 derivative levels and explicit invalid/no-root/multiple-root/limit results. CAGR requires positive endpoints/duration and is not reported for a period with intervening external flows.

Historical FX uses the latest prior observation within seven calendar days, never a future/current substitute for historical costs. Missing prices/FX yield known subtotals and unavailable affected metrics. Historical-coverage withholding is conservative across the ledger. Account XIRR additionally needs transfer-date market values for internal boundaries; consolidated returns exclude those transfers. Cost-weighted unrealised return is not time-weighted portfolio return. Manual aggregate values do not establish portfolio investment performance.

Voids restate effective history, including as-of reports before the void's recording date; they do not erase original records. Previously captured snapshots remain unchanged. Historical charts show stored observations (last 60 observed price dates per asset), not interpolated daily returns or a return index; exact values remain available as text. Reporting is not tax advice.

## Spreadsheet boundary

Authenticated actions accept files up to 2 MB; the framework action-body cap is 3 MB for multipart overhead. UTF-8 CSV parsing disables numeric casting. XLSX reads raw XML decimal text from the first worksheet, including shared/rich strings; formulas, custom entity/DOCTYPE declarations, encrypted files and unsafe worksheet references are rejected. ZIP limits are 100 entries / 20 MB declared uncompressed data; grids are limited to 200 rows, 50 columns and 1,024 characters per cell.

Excel dates use the workbook's 1900/1904 date system and reject the fictitious 1900 leap day. Normalised monetary fields require plain decimal text; no locale/currency guessing. Raw files are memory-only and not retained. The UI maps columns, permits corrections, flags duplicates, stages normalised rows and presents a separate confirmation; staging never posts financial records. Invalid stored reviews show an explicit error and cannot be confirmed through the UI.

## Authentication and authorisation

Implemented: invite-only owner provisioning, server-side user validation, local refresh-token rotation/confirmation/password policy, configured invite/recovery email templates, password reset/change, sign-out and TOTP enrollment/challenge. Local Auth signup is disabled and browser-tested. Hosted projects require explicit Auth configuration; SQL does not apply hosted dashboard settings.

RLS membership checks require AAL2 once an identity has a verified MFA factor, including direct database requests. The page/action guard also redirects AAL1 sessions to `/security`. Lost-factor recovery/cleanup requires trusted, independently verified administration; no self-service factor removal exists yet.

Enable RLS on every user-owned table and private Storage objects. Membership checks must avoid recursive policies; security-definer functions require fixed search paths, minimal grants and protected ownership. Test unauthenticated, owner, other user and escalation paths against actual PostgreSQL.

The private financial-document bucket and folder-based membership policies exist and are SQL-tested. No stored-document upload/download/PDF/OCR workflow exists; normalised spreadsheets use the memory-only boundary above. Auth has service-managed rate limits; audited financial mutations have persisted database limits. Baseline no-sniff/frame/referrer/permission/CSP headers exist; full hardening/review remains Phase 9.

## Future provider integration and synchronisation

Provider-independent adapters expose capabilities and reads, never trading/transfer/withdrawal operations. Binance, CoinDCX and Zerodha have bounded read adapters for account balances or holdings. Groww is not enabled because its published API requires paid/trading scope and safe read-only scope is unverified. Vested and INDmoney remain export/import/manual. Require verifiable read-only keys; otherwise imports/manual. Mark connected only after authentication plus successful real retrieval.

Persist separate attempt/success times, partial completeness, freshness, source/cost/quota information. Current phase stores on-demand attempt/observation history and explicit cursors only; durable queued jobs, provider pagination and automatic ledger reconciliation remain later integration work. Preserve last good data with visible warnings. Reconcile imported balances against ledger-derived holdings only through explicit review; never silently overwrite.

AES-256-GCM protects credential envelopes with a 32-byte server-only `WEALTHOS_INTEGRATION_KEY` and 64-character SHA-256 fingerprint. Supabase RPCs restrict credential storage/read to AAL-aware portfolio writers; the credential table has no authenticated direct grant/policy. Revoke/disconnect deletes the local envelope and provider-side key authorization must still be performed by the user. No client secrets or sensitive error/log payloads.

## Future document workflow

Private upload -> validate MIME/content/limits -> identify -> deterministic text/table extraction or OCR -> normalise to staging -> duplicate review -> manual correction -> explicit confirmation -> atomic authorised import -> history.

Prefer local/browser OCR where free hosting cannot support workloads. Document passwords are transient only; no financial-account passwords/OTPs/PINs. Unverified AI/parser output never writes financial records. Unsupported formats fail explicitly or use manual mapping. Define retention/deletion and safe signed access.

## Future property valuation

Only authorised/manual comparable evidence. Distinguish asking/actual prices, area bases and dates. Phase 6 normalises sqft/sqm/acre, prefers transacted evidence, filters values outside 30% of the median, and reports P10/median/P90 with evidence count and simple variance-based confidence. Insufficient data means unavailable estimates. Preserve manually verified overrides separately from new estimates.

## Future optional AI

Off by default; Gemini primary, Groq optional. Configurable keys/models, availability/privacy/free-limit verification, explicit data-sharing consent. Use bounded authorised tools returning deterministic values and timestamps; no SQL, financial arithmetic or mutations.

Database-backed token/request limits, usage/cost tracking and explicitly approved fallback. Missing keys or provider failure never block core features. Never send confidential data to external AI without consent and terms review.

## Errors, security and operations

Surface validation/auth/provider/database errors explicitly with safe messages; redact secrets/documents from logs. No broad catches or success-shaped fallbacks. Protect mutations with server authorisation, origin checks, persistent rate limits, constraints and audit events.

Validate files, isolate costly parsing, cap requests, prevent path/archive abuse, and enforce private storage. Configure production security headers/CSP based on actual resources. Test secret exposure and dependency risks.

## Deployment design

Vercel hosts Next.js; Supabase hosts database/Auth/Storage. Separate local/test/production data and environments. Commit migrations and placeholder environment documentation; never credentials. Use the supported Node release common to Next.js and Vercel.

Free Vercel scheduling cannot promise frequent unattended crypto refresh. Use daily bounded jobs and on-demand refresh/local processing as approved; no fire-and-forget serverless work. Supabase Free has inactivity/size/storage limits and no assumed paid backup guarantees. Provide user-controlled exports and tested database/document recovery.

Current deployment status: production build, security configuration, authenticated export and local synthetic restore drill are verified. `npm run security:check` validates placeholder env/server-only key names and security headers. `npm run db:restore-drill` uses only the dedicated local Supabase project and synthetic rows. Hosted app deployment: the Next.js app is deployed to Vercel production (linked project `wealth-os`, public Supabase URL/publishable key and site URL configured as production variables; deployment READY and `/login` returns HTTP 200). Hosted Supabase: all 25 migrations are applied (remote dry run up to date). Hosted Auth: public signup is disabled (verified through the public Auth settings endpoint, `disable_signup: true`); Site URL and the `/auth/confirm` redirect allowlist are verified. The owner invite is NOT yet sent: the Invite and Reset email templates require custom SMTP in Supabase, and the token-hash template links from README.md are not yet configured. No real provider credential, external monitoring or independent third-party security review has been performed. See the roadmap for production blockers.
