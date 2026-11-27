# WEALTHOS repository instructions

These files are shared context for every coding agent/model, including GitHub Copilot and OpenCode. Never assume a new session remembers previous conversations.

1. Before every new task or phase, read `IMPLEMENTATION_PLAN.md`, `ARCHITECTURE.md` and `CHANGELOG.md`.
2. Inspect the repository and current implementation before changing files.
3. Follow documented architecture and existing coding conventions.
4. Implement incrementally; never unnecessarily rewrite the application.
5. Work on one logical phase/task at a time; obtain approval between phases.
6. Preserve verified completed functionality.
7. Never introduce mock financial data into production functionality.
8. Never fabricate APIs, responses, integrations, connection status or financial data.
9. Exclude WazirX completely as a portfolio source: no integration, platform/seed/sample entry, dashboard, calculations, import workflow or supported-source documentation.
10. Protect API keys and sensitive financial information. Never commit secrets, log full documents or expose server credentials.
11. Financial integrations require verifiably read-only credentials. Never request trading/withdrawal/transfer rights. Use import/manual fallback if safe scopes are unavailable.
12. Use deterministic Decimal-based calculations and PostgreSQL numeric values. Preserve decimal strings and original currencies; never use AI or floating-point arithmetic for financial totals/returns.
13. Write and execute focused behaviour tests, including actual database RLS/constraints for security-sensitive changes.
14. Run lint, strict TypeScript checks and relevant build checks; report exact observed results.
15. Maintain `IMPLEMENTATION_PLAN.md`, `ARCHITECTURE.md` and `CHANGELOG.md` when relevant.
16. Accurately report completed/pending work, tests and blockers.
17. Never claim implementation, verification or deployment without evidence.
18. Read and preserve existing documentation before updating; never blindly overwrite it.

## Execution and integrity rules

- Complete and commit all four mandatory documents before application features.
- Keep roadmap Markdown checkboxes aligned with implementation evidence. Preserve completed work and explicit blockers.
- Architecture must distinguish implemented systems from future design; changelog contains actual changes only.
- Update documentation and test status after every implementation task; review these instructions for continued accuracy.
- Invite-only initial access, portfolio-scoped ownership, RLS on every user-owned table and private document storage. Frontend restrictions alone are insufficient.
- No unauthorised scraping, false real-time claims or paid services without approval.
- Preserve ledger and valuation history. Prevent double counting across snapshots, statements, transfers, accounts, cash and property loans.
- Binance/CoinDCX internal transfers preserve basis and are not consolidated purchases/sales/contributions.
- Missing prices/FX/history must be visible as incomplete data or unavailable metrics, never silently zero or assumed returns.
- Read ledger money through `transaction_entries`, `price_entries` and `fx_entries` text views; write through the existing restricted RPCs. Preserve whole-history cash/unit validation and stable account/external-ID idempotence.
- Keep price/FX tie-breaking consistent: effective date, recording timestamp, then descending ID. Void corrections restate effective history; captured snapshots remain immutable.
- Never silently replace a manually verified valuation.
- Extraction/imports require staging, manual review/correction and explicit confirmation before financial writes.
- Document-only decryption passwords may be processed transiently and never stored/logged. Never collect financial-account passwords, OTPs or PINs.
- AI is optional/off by default; core functionality works without keys. Use authorised allowlisted tools, explicit external-data consent, limits and no unapproved paid fallback.
- Keep `.env.example` placeholder-only; never commit actual `.env` files.
- The package security control blocked React Hook Form; use the existing native React action forms plus Zod. Do not retry its installation or bypass the block.
- Use synthetic/sanitised test fixtures isolated from production. Never run destructive migration/tests against production.

## Budget and reporting

Target 3,000 credits. Review at 2,100; prioritise essentials at 2,400; stop optional development for approval at 2,700; stop AI implementation at 3,000 and obtain explicit approval before extension toward 3,500. Do not purchase credits automatically.

Report actual billing usage only when available; unknown is not zero. Ask the user for dashboard checkpoints if needed. Never equate token counts with credits or claim unobserved Fusion/Auto/model selection. Avoid unnecessary agents/context; use independent review when critical financial/security changes justify it.

Each phase report includes completed/pending functionality, exact tests/results, issues/blockers, deployment status, credit visibility and recommended next phase.
