# WEALTHOS architecture

## Current implementation

Phase 1 is implemented and locally verified: Next.js workspace, invite-only Supabase authentication, optional TOTP MFA, portfolio-scoped RLS, manual INR assets/liabilities, append-only dated valuations, archival, audit events and decimal net worth/allocation.

No trading ledger, return/FX engine, live integrations, document processor, property-comparable engine, advanced analytics, AI or hosted deployment exists. Future designs below are explicitly identified; their roadmap remains approval-gated.

## Implemented stack and structure

Next.js 16 App Router / React 19 / strict TypeScript; Tailwind 4 and a generated shadcn/ui button; Lucide; Recharts; Zod; Supabase PostgreSQL/Auth/private Storage; Decimal.js. Exact dependency versions are locked. Node 24 is the verified runtime.

Native React `useActionState` forms and server actions replace requested React Hook Form because the environment's package security control blocked that package. No bypass or alternative download was attempted.

Implemented directories:
- `src/app`: auth and protected routes, layouts, server actions and API handlers.
- `src/components`: shared accessible UI.
- `src/features/portfolio`: authorised reads/mutations, Zod schemas, manual forms and allocation chart.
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

Future phases add these schema areas incrementally:

- Canonical instruments, integration accounts, holdings and immutable transaction legs.
- Lots/disposals, derived cash flows, income, prices, FX and portfolio snapshots.
- Integrations, server-only encrypted credentials, durable jobs and redacted sync logs.
- Properties, comparables, loans, rent and valuation history.
- Documents, staged extractions/imports, alerts and AI usage.

Composite ownership constraints prevent cross-portfolio valuation references now. Provider event IDs/import fingerprints, immutable trading ledger corrections and account-versus-consolidated projections are future Phase 2-4 work, not existing import behaviour.

## Financial engine

Use PostgreSQL `numeric` and decimal strings across boundaries, Decimal.js internally. No floating-point money arithmetic or lossy JSON-number conversion. Only rounded presentation/chart coordinates may become JavaScript numbers.

Implemented net worth uses active dated gross assets less liabilities; property loans are entered separately. Missing valuations produce clearly labelled known subtotals and unavailable records, not zeros. Valuations older than 30 days are flagged. Show coverage count, oldest included date and UTC reporting date; never imply all records share one valuation date.

Formatting uses exact decimal rounding and BigInt/Indian grouping, including values beyond JavaScript safe integer precision. Only final chart percentages become numbers. Phase 1 has no invested-capital, P&L, return, historical growth or FX calculation; the dashboard explains these unavailable metrics.

Phase 2 ledger is authoritative for movements; holdings/snapshots are projections/evidence, not new purchases. Balance transaction legs per commodity; record explicit trade/FX legs. Contributions differ from purchases, dividends and internal transfers.

FIFO or verified explicit lots govern disposals, fee allocation and remaining basis. Internal transfers preserve basis and are excluded from consolidated contributions; unresolved matches require reconciliation. Property loans are counted exactly once.

XIRR uses actual dated external flows plus terminal valuation, actual/365 and a bounded Decimal solver with explicit invalid/no-root/multiple-root outcomes. CAGR requires valid endpoints/duration. Historical FX follows a disclosed source/business-day policy. Never manufacture past performance from present holdings. Reporting is not tax advice.

## Authentication and authorisation

Implemented: invite-only owner provisioning, server-side user validation, local refresh-token rotation/confirmation/password policy, configured invite/recovery email templates, password reset/change, sign-out and TOTP enrollment/challenge. Local Auth signup is disabled and browser-tested. Hosted projects require explicit Auth configuration; SQL does not apply hosted dashboard settings.

RLS membership checks require AAL2 once an identity has a verified MFA factor, including direct database requests. The page/action guard also redirects AAL1 sessions to `/security`. Lost-factor recovery/cleanup requires trusted, independently verified administration; no self-service factor removal exists yet.

Enable RLS on every user-owned table and private Storage objects. Membership checks must avoid recursive policies; security-definer functions require fixed search paths, minimal grants and protected ownership. Test unauthenticated, owner, other user and escalation paths against actual PostgreSQL.

The private financial-document bucket and folder-based membership policies exist and are SQL-tested. Phase 1 has no upload/download/parser UI. Auth has service-managed rate limits; asset/valuation writes have persisted database limits. Baseline no-sniff/frame/referrer/permission/CSP headers exist; full hardening/review remains Phase 9.

## Future provider integration and synchronisation

Provider-independent adapters expose capabilities and reads, never trading/transfer/withdrawal operations. Require verifiable read-only keys; otherwise imports/manual. Mark connected only after authentication plus successful real retrieval.

Persist separate attempt/success times, partial completeness, freshness, source/cost/quota information. Use durable database jobs with leases, pagination/checkpoints, bounded batches, idempotency, rate limits and retry/backoff. Preserve last good data with visible warnings. Reconcile imported balances against ledger-derived holdings; never silently overwrite.

Authenticated encryption protects credentials with a versioned external key; server-only restricted access, revoke/disconnect/rotate workflows. No client secrets or sensitive error/log payloads.

## Future document workflow

Private upload -> validate MIME/content/limits -> identify -> deterministic text/table extraction or OCR -> normalise to staging -> duplicate review -> manual correction -> explicit confirmation -> atomic authorised import -> history.

Prefer local/browser OCR where free hosting cannot support workloads. Document passwords are transient only; no financial-account passwords/OTPs/PINs. Unverified AI/parser output never writes financial records. Unsupported formats fail explicitly or use manual mapping. Define retention/deletion and safe signed access.

## Future property valuation

Only authorised/manual comparable evidence. Distinguish asking/actual prices, area bases and dates. Deterministic documented filtering/adjustment/outlier rules produce valuation ranges and evidence-based confidence. Insufficient data means unavailable estimates. Preserve manually verified overrides separately from new estimates.

## Future optional AI

Off by default; Gemini primary, Groq optional. Configurable keys/models, availability/privacy/free-limit verification, explicit data-sharing consent. Use bounded authorised tools returning deterministic values and timestamps; no SQL, financial arithmetic or mutations.

Database-backed token/request limits, usage/cost tracking and explicitly approved fallback. Missing keys or provider failure never block core features. Never send confidential data to external AI without consent and terms review.

## Errors, security and operations

Surface validation/auth/provider/database errors explicitly with safe messages; redact secrets/documents from logs. No broad catches or success-shaped fallbacks. Protect mutations with server authorisation, origin checks, persistent rate limits, constraints and audit events.

Validate files, isolate costly parsing, cap requests, prevent path/archive abuse, and enforce private storage. Configure production security headers/CSP based on actual resources. Test secret exposure and dependency risks.

## Deployment design

Vercel hosts Next.js; Supabase hosts database/Auth/Storage. Separate local/test/production data and environments. Commit migrations and placeholder environment documentation; never credentials. Use the supported Node release common to Next.js and Vercel.

Free Vercel scheduling cannot promise frequent unattended crypto refresh. Use daily bounded jobs and on-demand refresh/local processing as approved; no fire-and-forget serverless work. Supabase Free has inactivity/size/storage limits and no assumed paid backup guarantees. Provide user-controlled exports and tested database/document recovery.

Current deployment status: production build verified locally; environment/setup/deployment instructions provided. No hosted deployment, scheduler, external monitoring or backup/restore drill has been performed. See the roadmap for current test evidence and production gates.
