# Changelog

Only actual changes are recorded. Planned features and unexecuted tests are not completion claims.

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
