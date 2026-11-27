# WEALTHOS architecture

## Current implementation

Only the original project brief and initial project documentation exist. No application, schema, authentication, integrations or deployment has been implemented. Everything below is the approved design direction, not a claim of completed functionality.

## Proposed stack and structure

Next.js App Router / React / strict TypeScript; Tailwind and shadcn/ui; Lucide; Recharts; React Hook Form and Zod. Supabase PostgreSQL, Auth and private Storage. Decimal.js for pure deterministic financial services.

Proposed directories:
- `src/app`: auth and protected routes, layouts, server actions and API handlers.
- `src/components`: shared accessible UI.
- `src/features`: portfolio, ledger, imports, integrations, property, analytics, alerts and optional assistant modules.
- `src/lib`: environment, Supabase clients, pure finance and shared validation.
- `supabase/migrations`, `supabase/tests`: versioned SQL and actual database policy/constraint tests.

Server Components load authorised data. Small client components handle interaction and charts. Server mutations validate with Zod, authenticate, authorise membership and invoke services. User requests use their session and RLS, not a service-role shortcut.

## Data architecture

`auth.users -> profiles -> portfolios/portfolio_members -> portfolio-owned records`.

Phase 1 creates only foundational identity, ownership, categories, manual assets/liabilities, dated valuations and audit records. Future phases add their schema incrementally:

- Canonical instruments, integration accounts, holdings and immutable transaction legs.
- Lots/disposals, derived cash flows, income, prices, FX and portfolio snapshots.
- Integrations, server-only encrypted credentials, durable jobs and redacted sync logs.
- Properties, comparables, loans, rent and valuation history.
- Documents, staged extractions/imports, alerts and AI usage.

Composite ownership constraints prevent cross-portfolio references. Provider event IDs and scoped import fingerprints support idempotency without collapsing legitimate equal trades. Archive master records; preserve immutable ledger history using corrections/reversals. Distinguish account holdings and consolidated views.

## Financial engine

Use PostgreSQL `numeric` and decimal strings across boundaries, Decimal.js internally. No floating-point money arithmetic or lossy JSON-number conversion. Only rounded presentation/chart coordinates may become JavaScript numbers.

Net worth uses dated assets less liabilities. Missing valuations/FX produce incomplete known subtotals and unavailable affected returns, not zeros. Preserve source, effective/retrieval timestamps, original currencies and quality/freshness.

Phase 2 ledger is authoritative for movements; holdings/snapshots are projections/evidence, not new purchases. Balance transaction legs per commodity; record explicit trade/FX legs. Contributions differ from purchases, dividends and internal transfers.

FIFO or verified explicit lots govern disposals, fee allocation and remaining basis. Internal transfers preserve basis and are excluded from consolidated contributions; unresolved matches require reconciliation. Property loans are counted exactly once.

XIRR uses actual dated external flows plus terminal valuation, actual/365 and a bounded Decimal solver with explicit invalid/no-root/multiple-root outcomes. CAGR requires valid endpoints/duration. Historical FX follows a disclosed source/business-day policy. Never manufacture past performance from present holdings. Reporting is not tax advice.

## Authentication and authorisation

Invite-only owner provisioning initially, future owner/editor/viewer portfolio membership. Enforce invitations in backend configuration and policies. Validate SSR sessions server-side, secure cookies/redirects/origins, and support TOTP MFA through Supabase.

Enable RLS on every user-owned table and private Storage objects. Membership checks must avoid recursive policies; security-definer functions require fixed search paths, minimal grants and protected ownership. Test unauthenticated, owner, other user and escalation paths against actual PostgreSQL.

## Provider integration and synchronisation

Provider-independent adapters expose capabilities and reads, never trading/transfer/withdrawal operations. Require verifiable read-only keys; otherwise imports/manual. Mark connected only after authentication plus successful real retrieval.

Persist separate attempt/success times, partial completeness, freshness, source/cost/quota information. Use durable database jobs with leases, pagination/checkpoints, bounded batches, idempotency, rate limits and retry/backoff. Preserve last good data with visible warnings. Reconcile imported balances against ledger-derived holdings; never silently overwrite.

Authenticated encryption protects credentials with a versioned external key; server-only restricted access, revoke/disconnect/rotate workflows. No client secrets or sensitive error/log payloads.

## Document workflow

Private upload -> validate MIME/content/limits -> identify -> deterministic text/table extraction or OCR -> normalise to staging -> duplicate review -> manual correction -> explicit confirmation -> atomic authorised import -> history.

Prefer local/browser OCR where free hosting cannot support workloads. Document passwords are transient only; no financial-account passwords/OTPs/PINs. Unverified AI/parser output never writes financial records. Unsupported formats fail explicitly or use manual mapping. Define retention/deletion and safe signed access.

## Property valuation

Only authorised/manual comparable evidence. Distinguish asking/actual prices, area bases and dates. Deterministic documented filtering/adjustment/outlier rules produce valuation ranges and evidence-based confidence. Insufficient data means unavailable estimates. Preserve manually verified overrides separately from new estimates.

## Optional AI

Off by default; Gemini primary, Groq optional. Configurable keys/models, availability/privacy/free-limit verification, explicit data-sharing consent. Use bounded authorised tools returning deterministic values and timestamps; no SQL, financial arithmetic or mutations.

Database-backed token/request limits, usage/cost tracking and explicitly approved fallback. Missing keys or provider failure never block core features. Never send confidential data to external AI without consent and terms review.

## Errors, security and operations

Surface validation/auth/provider/database errors explicitly with safe messages; redact secrets/documents from logs. No broad catches or success-shaped fallbacks. Protect mutations with server authorisation, origin checks, persistent rate limits, constraints and audit events.

Validate files, isolate costly parsing, cap requests, prevent path/archive abuse, and enforce private storage. Configure production security headers/CSP based on actual resources. Test secret exposure and dependency risks.

## Deployment design

Vercel hosts Next.js; Supabase hosts database/Auth/Storage. Separate local/test/production data and environments. Commit migrations and placeholder environment documentation; never credentials. Use the supported Node release common to Next.js and Vercel.

Free Vercel scheduling cannot promise frequent unattended crypto refresh. Use daily bounded jobs and on-demand refresh/local processing as approved; no fire-and-forget serverless work. Supabase Free has inactivity/size/storage limits and no assumed paid backup guarantees. Provide user-controlled exports and tested database/document recovery.

Current deployment status: not configured or deployed.
