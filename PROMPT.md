# WEALTHOS — Personal Wealth & Investment Command Centre

## 1. Project Objective

Build a production-ready, secure, modern, responsive personal wealth and investment management web application named **WEALTHOS**.

The application should consolidate all my investments, assets, liabilities and financial information from multiple platforms into one unified dashboard.

It should provide a comprehensive view of my financial position, portfolio performance, asset allocation, returns, investment history, property valuations, passive income and overall net worth.

Think of it as a combination of a personal wealth management platform, investment analytics dashboard and financial intelligence assistant.

This is not just a UI prototype. Build a functional application with a real database, authentication, financial calculations, data imports, integrations, historical tracking, security and deployment support.

Initially, this is a single-user application, but its architecture must support multiple family members and separate portfolios in the future.

## 2. Core Requirements

- Single-user experience initially, with future multi-user/family portfolio support.
- Consolidated and platform-wise portfolio views.
- Hybrid data collection: APIs, document imports and manual entry.
- Configurable data refresh schedules.
- Prefer free services and APIs. Target a ₹0 monthly operating budget wherever practical.
- INR as the primary reporting currency, with original currencies preserved.
- Support all major asset classes.
- Advanced real estate valuation using comparable properties.
- Optional AI-powered financial assistant.
- Automated document extraction with manual review and correction.
- Modern premium fintech UI.
- Light mode, dark mode and system theme.
- Advanced security and privacy.
- Vercel deployment.
- Incremental, phase-wise development.

Do not make paid APIs, premium subscriptions or external AI services mandatory for core functionality.

## 3. Technology Stack

Use the following stack unless a compelling technical limitation requires a documented alternative.

### Frontend
- Next.js with App Router
- React
- TypeScript with strict mode
- Tailwind CSS
- shadcn/ui
- Lucide icons
- Recharts for charts and visualisations
- React Hook Form
- Zod validation

### Backend and Database
- Next.js server-side API routes / server actions where appropriate
- Supabase PostgreSQL
- Supabase Authentication
- Supabase Storage
- Supabase Row Level Security (RLS)

### Financial calculations
- Decimal.js or an equivalent decimal arithmetic library
- Dedicated XIRR and CAGR calculation engine
- Historical exchange-rate support
- Reusable financial calculation services

### Infrastructure
- GitHub for source control
- Vercel for hosting and deployment
- Supabase for database and authentication
- Scheduled jobs / Vercel Cron where appropriate

Keep the architecture modular and provider-independent so integrations can be replaced without rewriting the application.

## 4. Investment Platforms and Data Sources

Create an Integration Centre to manage all supported platforms.

### A. Indian Stocks

Initial platforms:
- Zerodha
- Groww

Track:
- Holdings
- Quantity
- Average purchase price
- Invested amount
- Current market value
- Realised and unrealised profit/loss
- Dividends
- Transaction history
- Sector and market-cap allocation

Research official API access, permissions, costs and limitations before implementation.

### B. US Stocks

Initial platforms:
- Vested
- INDmoney

Track:
- US stock holdings
- Quantity
- Average purchase price
- Invested amount
- Current market value
- Realised and unrealised returns
- USD/INR conversion
- Historical FX rates
- Dividends and corporate actions where available

Do not assume these platforms provide unrestricted public APIs. Use supported integrations, exports or manual imports when required.

### C. Mutual Funds

Initial sources/platforms:
- Groww Mutual Funds
- FundzBazar
- MF Central
- CAMS
- KFintech

Use MF Central as the primary consolidation strategy where supported.

Research official MF Central API availability, partner access, consent requirements, fees and technical documentation.

Do not assume a public API exists.

Alternative data collection:
- Consolidated Account Statements (CAS)
- CAMS statements
- KFintech statements
- CSV/XLSX imports
- Manual entry

Use AMFI NAV data for daily mutual fund NAV updates where permitted.

Track:
- Scheme and folio details
- Units
- Average cost
- Invested value
- Current NAV
- Current value
- Absolute returns
- XIRR
- SIP history
- Dividends and redemptions
- Asset category and fund house

Prevent duplicate holdings when the same folio or scheme appears in multiple statements.

### D. Cryptocurrency

Initial platforms:
- Binance — direct account integration
- CoinDCX

**Important: My cryptocurrency investments are held directly on Binance and CoinDCX. I do not have investments on WazirX.**

Explicitly exclude WazirX from:
- Supported integrations
- Platform lists
- Database seed data
- Sample portfolio data
- Dashboard UI
- Calculations
- Import workflows
- Documentation

Never introduce WazirX as a portfolio source.

Use official Binance and CoinDCX APIs where available.

Use read-only API permissions only.

Track:
- Coin/token
- Exchange
- Quantity
- Average acquisition cost
- Invested value
- Current market value
- Realised and unrealised P&L
- Trading fees
- Deposits and withdrawals
- Transaction history
- INR and USD valuation
- Wallet balances where supported

Important transfer handling:
If crypto is transferred between Binance and CoinDCX, treat it as an internal wallet movement rather than a new investment or sale.

Prevent double counting of holdings and transaction values.

Do not enable trading, withdrawals or transfers.

### E. AIF and Alternative Investments

Initial platforms:
- Groww AIF
- Precize (Leadoff)
- Amplio (Tyke)
- Grip Invest

Support:
- Alternative Investment Funds
- Private equity
- Venture debt
- Asset-backed investments
- Unlisted investments
- Other alternative investment products

Track:
- Investment amount
- Investment date
- Current reported value
- Maturity date
- Interest/distributions
- Realised returns
- Unrealised returns
- Lock-in period
- Product details
- Documents and statements

Research official or authorised API availability. If unavailable, provide statement imports and manual tracking.

### F. Retirement Investments

Support:
- EPF
- NPS
- PPF

Use official or authorised data sources where available.

Otherwise support statement uploads and manual updates.

Never scrape account logins or bypass security controls.

Track contributions, balances, employer contributions where available, interest and historical valuations.

## 5. Integration Centre

Create a dedicated Integration Centre.

For every integration display:
- Platform name
- Connection status
- Integration type (API / import / manual)
- Available permissions
- API cost, if known
- Last successful sync
- Last attempted sync
- Holdings imported
- Errors and warnings
- Data freshness

Actions:
- Connect
- Disconnect
- Revoke credentials
- Sync now
- Upload statement
- Reconcile holdings
- View sync history

Never display an integration as connected unless authentication and an actual data retrieval have succeeded.

Clearly distinguish live API data, delayed market data, imported data and manually entered data.

## 6. Main Dashboard

Build a comprehensive financial overview.

### Key metrics

- Total net worth
- Total assets
- Total liabilities
- Total invested amount
- Current portfolio value
- Overall profit/loss
- Absolute returns
- XIRR
- Daily gain/loss
- Monthly gain/loss
- Year-to-date returns
- Passive income
- Property equity
- Cash and liquid assets
- Asset allocation

### Charts and visualisations

- Net worth history
- Portfolio growth
- Asset allocation
- Platform-wise allocation
- Geography-wise allocation
- Currency allocation
- Sector allocation
- Market-cap allocation
- Monthly contributions
- Income and dividends
- Realised vs unrealised P&L
- Investment performance comparison

### Filters

- All assets
- Indian stocks
- US stocks
- Mutual funds
- Cryptocurrency
- AIF and alternatives
- Retirement investments
- Real estate
- Other assets
- Platform
- Currency
- Date range

All dashboard values must be calculated from actual stored data. Do not use hardcoded financial values.

## 7. Consolidated Portfolio Explorer

Build a unified portfolio explorer with consolidated and platform-specific views.

Display:
- Asset name
- Asset class
- Platform
- Quantity
- Average cost
- Invested amount
- Current price / NAV
- Current value
- Profit/loss
- Return percentage
- Original currency
- INR equivalent
- Last updated timestamp

Include:
- Search
- Sorting
- Filtering
- Grouping
- Asset details
- Transaction history
- Historical performance charts

## 8. Financial Calculation Engine

Implement a dedicated and thoroughly tested financial calculation engine.

Support:
- XIRR
- CAGR
- Absolute returns
- Annualised returns
- Weighted portfolio returns
- Realised P&L
- Unrealised P&L
- Dividends and interest
- Partial redemptions
- SIP contributions
- Deposits and withdrawals
- Transaction fees
- Historical FX conversion
- Portfolio-level performance
- Asset-level performance

Important rules:
- Use decimal arithmetic for financial calculations.
- Never use JavaScript floating-point arithmetic directly for money calculations.
- Correctly handle negative and positive cash flows.
- Handle partial sales and redemptions.
- Prevent double counting.
- Maintain historical transaction records.
- Separate realised and unrealised gains.
- Preserve original currency values.
- Use historical exchange rates for historical performance wherever available.

AI must never be responsible for calculating portfolio returns or financial totals. These must be deterministic calculations.

## 9. Real Estate Management and Valuation

Build an advanced real estate portfolio management module.

Support:
- Residential apartments
- Independent houses
- Villas
- Commercial properties
- Land and plots
- Other real estate investments

Property details:
- Property name
- Project / society
- City
- Locality
- Address
- Property type
- Built-up area
- Carpet area
- Floor
- Property age
- Purchase date
- Purchase price
- Registration charges
- Stamp duty
- Interior and renovation costs
- Outstanding home loan
- Monthly EMI
- Rental income
- Maintenance costs
- Current estimated value

### Advanced property valuation

Use comparable property analysis.

Potential sources:
- 99acres
- Magicbricks
- Housing.com
- NoBroker
- Government guidance values
- Publicly available registration data

Research whether official APIs, authorised feeds or permitted data access are available.

Do not violate website terms, bypass authentication or implement unauthorised scraping.

For comparable properties, consider:
- Locality
- Project and society
- Property type
- Area
- Price per square foot
- Floor
- Property age
- Amenities
- Construction quality
- Nearby infrastructure
- Recent transaction information

Generate:
- Conservative valuation
- Median estimated valuation
- Optimistic valuation
- Price per square foot
- Comparable property list
- Valuation confidence
- Source and retrieval date
- Valuation history

Allow valuation inputs from:
- Automated sources
- Manual user entry
- Broker estimates
- Actual transactions
- User overrides

Never silently overwrite manually verified property valuations.

AI can optionally help extract property details, match comparable listings and summarise market information. Final calculations must remain deterministic and transparent.

## 10. Additional Asset Classes

Support all relevant asset types.

### Precious metals
- Physical gold
- Digital gold
- Silver
- Sovereign Gold Bonds

### Fixed income
- Fixed deposits
- Recurring deposits
- Government securities
- Treasury bills
- Corporate bonds

### Cash and banking
- Bank accounts
- Cash balances
- Savings accounts
- Liquid funds

### Other assets
- Insurance investment value
- Business ownership
- Art
- Collectibles
- Vehicles
- Custom assets

Allow users to create custom asset categories and manually update valuations.

Clearly distinguish investment assets from depreciating personal-use assets.

## 11. Document Processing Centre

Build a central document upload and processing module.

Supported formats:
- PDF
- CSV
- XLSX
- JPG
- PNG

Support documents such as:
- Mutual fund CAS
- Broker statements
- Crypto transaction statements
- EPF statements
- NPS statements
- PPF statements
- AIF statements
- Bond statements
- Other investment records

### Processing workflow

1. Upload document.
2. Identify document type.
3. Extract text and tables.
4. Use OCR for scanned documents.
5. Identify account, platform and asset details.
6. Normalise the extracted data.
7. Detect duplicate records.
8. Preview extracted information.
9. Allow manual corrections.
10. Ask for user confirmation.
11. Save verified information.
12. Record the import history.

Use conventional parsing and OCR first. Use AI only when it materially improves extraction.

Never allow unverified AI-extracted data to silently modify the financial database.

For password-protected CAS files, ask the user to enter the password securely for processing. Do not persist the password.

## 12. Market Data and Currency Management

Use reliable and cost-effective sources.

Potential providers:
- AMFI
- Official broker APIs
- Binance market data
- CoinGecko
- Alpha Vantage free tier
- Other legitimate free market-data providers

Implement a provider abstraction layer.

Display:
- Data source
- Last updated timestamp
- Live / delayed / manually updated status
- API quota and rate-limit status

Configurable refresh frequency:

| Asset class | Suggested refresh |
|---|---|
| Indian stocks | During market hours, subject to API permissions |
| US stocks | Market hours, subject to API permissions |
| Crypto | Every 5–15 minutes where permitted |
| Mutual funds | Daily NAV |
| AIF | Manual / periodic |
| Bonds | Daily or periodic |
| EPF / NPS / PPF | Statement-based / manual |
| Real estate | Monthly or on demand |

Support:
- INR
- USD
- EUR
- Additional currencies through a configurable currency system

Preserve the original currency and use historical FX rates for accurate performance calculations.

Never claim real-time data when the source is delayed or periodically refreshed.

## 13. Optional AI Financial Assistant

Build an optional AI-powered financial assistant.

It must be possible to disable AI completely without affecting the core application.

Preferred providers:
- Google Gemini
- Groq

Use configurable environment variables:

`GEMINI_API_KEY`
`GEMINI_MODEL`
`GROQ_API_KEY`
`GROQ_MODEL`

The model identifiers must be configurable and verified against current provider availability. Do not assume a model is available or free without checking.

Requirements:
- Gemini as primary provider.
- Groq as optional secondary provider.
- Configurable fallback.
- Provider enable/disable controls.
- Token and usage limits.
- Rate limiting.
- Cost tracking.
- No paid fallback without explicit consent.
- Support ₹0 operating budget.
- Application must work when all AI keys are absent.

### Assistant capabilities

Allow questions such as:
- What is my total net worth?
- Which platform has the highest investment value?
- How much am I invested in cryptocurrency?
- What is my portfolio XIRR?
- Which assets contributed most to my returns?
- How has my net worth changed over the last year?
- What percentage of my portfolio is in US stocks?
- How much passive income did I receive?
- What is my property equity?
- What is my current asset allocation?

Use structured application tools and authorised data-access functions.

Do not expose unrestricted SQL access to the AI.

The AI must:
- Use actual portfolio data.
- Identify the data timestamp.
- Explain assumptions.
- Distinguish facts from estimates.
- Never fabricate holdings or returns.
- Never execute trades.
- Never initiate withdrawals or transfers.
- Never provide guaranteed return predictions.

AI-based insights are informational, not financial advice.

## 14. Analytics and Financial Planning

Provide:
- Asset allocation analysis
- Portfolio performance analysis
- Platform concentration analysis
- Sector concentration analysis
- Currency exposure
- Risk and diversification indicators
- Passive income analysis
- Net worth projections
- Financial independence projections
- Retirement projections
- Investment contribution scenarios

Clearly label projections and their assumptions.

Do not present hypothetical projections as guaranteed outcomes.

## 15. Alerts and Notifications

Support configurable alerts for:
- Portfolio value changes
- Asset allocation thresholds
- Significant price movements
- Investment maturity dates
- Upcoming bond/FD maturity
- Property valuation changes
- API connection failures
- Failed synchronisations
- Missing or stale data

Allow users to configure alert thresholds and notification preferences.

## 16. UI / UX Design

Create a premium fintech experience inspired by modern wealth management applications.

Design principles:
- Clean and modern interface.
- Professional typography.
- Clear financial hierarchy.
- Intuitive navigation.
- Attractive charts and visualisations.
- Responsive layouts.
- Minimal unnecessary clutter.
- Consistent spacing and components.

Support:
- Light theme
- Dark theme
- System theme

Use appropriate colours for positive and negative financial values without relying on colour alone.

Use Indian number formatting:
- ₹1,00,000
- ₹1,00,00,000

Support INR, USD and other currencies with appropriate formatting.

Make the application accessible, keyboard-friendly and responsive across desktop, tablet and mobile.

## 17. Database Architecture

Design a normalised PostgreSQL schema with future multi-user support.

Suggested tables:

- users
- profiles
- portfolios
- portfolio_members
- platforms
- integrations
- encrypted_credentials
- assets
- asset_categories
- holdings
- transactions
- dividends
- cash_flows
- market_prices
- exchange_rates
- portfolio_snapshots
- asset_valuations
- properties
- property_comparables
- property_loans
- rental_income
- documents
- document_extractions
- import_jobs
- sync_jobs
- sync_logs
- ai_usage_logs
- alerts
- audit_logs

Add:
- Appropriate foreign keys
- Indexes
- Constraints
- Timestamps
- Soft-delete strategy where appropriate
- Historical records
- User/portfolio ownership

Implement Supabase Row Level Security for every user-owned data table.

Never rely only on frontend access restrictions.

## 18. Security and Privacy

Treat financial information as highly confidential.

Implement:
- Secure authentication
- Strong session management
- Two-factor authentication where supported
- Row Level Security
- Encrypted API credentials
- Secure document storage
- Server-side API calls
- Input validation
- Rate limiting
- Audit logs
- Secure error handling
- Environment-variable management

Important restrictions:
- Never hardcode API keys.
- Never expose secrets in frontend code.
- Never commit `.env` files.
- Never request or store account passwords, OTPs or PINs.
- Use read-only API permissions wherever possible.
- Never request trading, withdrawal or transfer permissions.
- Never scrape private account pages or bypass authentication.
- Never log sensitive credentials or full financial documents unnecessarily.

Use `.env.example` with placeholder values only.

## 19. Mandatory Project Documentation and AI Agent Instructions

**This section is mandatory. Documentation must be created before feature implementation begins.**

The project must maintain four important documentation files.

All files must be committed to the repository and kept in sync with the actual implementation.

### A. `IMPLEMENTATION_PLAN.md`

Location: Repository root.

This is the single source of truth for project progress.

Include:
- Overall project objective.
- Complete development roadmap.
- All nine implementation phases.
- Tasks and subtasks.
- Dependencies.
- Acceptance criteria.
- Completed tasks.
- In-progress tasks.
- Pending tasks.
- Blockers and unresolved decisions.
- Testing status.
- Deployment status.

Use Markdown checkboxes for task tracking.

Example:

- [x] Phase 1: Project foundation
- [ ] Phase 2: Portfolio engine
- [ ] Phase 3: API integrations

Rules:
- Never mark a task complete unless it is actually implemented and verified.
- Update task status as work progresses.
- Record blockers explicitly.
- Preserve completed work when updating the plan.

### B. `ARCHITECTURE.md`

Location: Repository root.

Document the actual technical architecture.

Include:
- Technology stack.
- System architecture.
- Frontend structure.
- Backend structure.
- Database architecture.
- Data models and relationships.
- Authentication and authorisation.
- RLS policies.
- API integration strategy.
- Financial calculation engine.
- Data synchronisation architecture.
- Document processing workflow.
- AI integration architecture.
- Error handling.
- Security design.
- Vercel deployment architecture.

Update this document whenever a meaningful architectural decision or implementation change occurs.

Do not document planned features as implemented features. Clearly distinguish current implementation from future design.

### C. `CHANGELOG.md`

Location: Repository root.

Maintain a chronological record of actual project changes.

Organise entries by:
- Date
- Development phase
- Added features
- Changed functionality
- Bug fixes
- Database migrations
- Security changes
- API integrations
- Known limitations

Record only changes that have actually been implemented.

Do not fabricate completion entries.

### D. `.github/copilot-instructions.md`

Location: `.github/copilot-instructions.md`

Create persistent repository-wide instructions for GitHub Copilot.

Include these mandatory rules:

1. Before starting any new task or phase, read:
   - `IMPLEMENTATION_PLAN.md`
   - `ARCHITECTURE.md`
   - `CHANGELOG.md`

2. Inspect the existing repository and current implementation before modifying files.

3. Follow the documented architecture and coding conventions.

4. Implement incrementally. Do not attempt to rewrite the entire application unnecessarily.

5. Work on one logical phase or task at a time.

6. Do not break existing completed functionality.

7. Do not introduce mock data into production functionality.

8. Do not fabricate APIs, API responses, integrations or financial data.

9. Preserve the explicit requirement to exclude WazirX.

10. Protect all API keys and sensitive financial information.

11. Use read-only permissions for financial integrations.

12. Use deterministic calculations for financial values.

13. Write and run appropriate tests.

14. Run lint and TypeScript checks.

15. Update `IMPLEMENTATION_PLAN.md`, `ARCHITECTURE.md` and `CHANGELOG.md` whenever appropriate.

16. Report completed work, pending work, test results and blockers accurately.

17. Never claim something has been implemented, tested or deployed unless it has actually been verified.

18. Do not remove or overwrite existing documentation without first reviewing and preserving relevant information.

### Documentation-first execution workflow

Before writing application features:

1. Inspect the repository.
2. Identify existing source files, dependencies, configurations and implementation status.
3. Create or update all four documentation files.
4. Establish the complete implementation roadmap.
5. Confirm the initial phase and its acceptance criteria.
6. Only then begin implementation.

If the repository already contains any of these files, review and update them rather than blindly replacing them.

### Documentation maintenance workflow

At the end of every implementation task or phase:

1. Update the relevant checkboxes in `IMPLEMENTATION_PLAN.md`.
2. Update `ARCHITECTURE.md` if architecture or technical decisions changed.
3. Add actual changes to `CHANGELOG.md`.
4. Ensure `.github/copilot-instructions.md` still reflects the project workflow.
5. Run relevant checks and record their actual results.
6. Summarise completed work and remaining tasks.

**Model independence:** These documentation files must be the shared project context for all coding agents and models, including GitHub Copilot, OpenCode and other compatible coding tools. Never assume a new model remembers previous conversations.

## 20. Development Roadmap

Implement the application incrementally through these phases.

### Phase 1 — Foundation
- Repository inspection.
- Documentation setup.
- Next.js project configuration.
- TypeScript and UI setup.
- Supabase integration.
- Database schema and migrations.
- Authentication.
- RLS policies.
- Navigation and layouts.
- Theme management.
- Dashboard foundation.
- Manual asset entry.
- Basic net worth calculations.

### Phase 2 — Portfolio Engine
- Asset and holding models.
- Transactions.
- Cash-flow engine.
- XIRR and CAGR.
- P&L calculations.
- Historical snapshots.
- Currency conversion.
- CSV/XLSX import.
- Portfolio explorer.

### Phase 3 — API Integrations
- Zerodha.
- Groww.
- Binance direct integration.
- CoinDCX.
- Vested and INDmoney integration research.
- Integration Centre.
- Sync engine.
- Error handling.
- Reconciliation.

### Phase 4 — Mutual Funds and Documents
- MF Central access research.
- CAMS and KFintech imports.
- AMFI NAV integration.
- CAS parsing.
- Document upload.
- OCR.
- Extraction review.
- Duplicate detection.

### Phase 5 — Alternatives and Retirement
- AIF investments.
- Precize.
- Amplio.
- Grip Invest.
- EPF.
- NPS.
- PPF.
- Manual statements and valuation updates.

### Phase 6 — Real Estate
- Property management.
- Property loans.
- Rental income.
- Comparable property database.
- Valuation engine.
- Historical valuation tracking.

### Phase 7 — Other Assets and Analytics
- Gold and silver.
- FDs and RDs.
- Bonds and government securities.
- Bank and cash balances.
- Other custom assets.
- Portfolio analytics.
- Net worth analytics.
- Financial projections.

### Phase 8 — AI Assistant
- Gemini integration.
- Groq integration.
- Configurable model selection.
- Structured portfolio tools.
- AI insights.
- Usage tracking.
- Rate limiting.
- Fallback and disable controls.

### Phase 9 — Production Readiness
- Full regression testing.
- Security review.
- Performance optimisation.
- Responsive testing.
- Accessibility review.
- Error monitoring.
- Vercel deployment.
- Production documentation.
- Backup and recovery strategy.

Do not skip foundational dependencies to implement attractive UI features prematurely.

## 21. Testing Requirements

Write automated tests for:

### Financial engine
- XIRR.
- CAGR.
- Partial redemptions.
- Dividends.
- Transaction fees.
- Historical FX.
- Negative and positive cash flows.
- Decimal precision.

### Portfolio
- Multiple platforms.
- Duplicate holding detection.
- Platform reconciliation.
- Asset transfers.
- Binance-to-CoinDCX transfers.
- No double counting.

### Documents
- PDF parsing.
- CSV/XLSX imports.
- OCR.
- Invalid files.
- Duplicate transactions.
- Manual corrections.

### Real estate
- Comparable property selection.
- Price per square foot.
- Valuation ranges.
- Loan balance.
- Property equity.

### Security
- Authentication.
- RLS.
- Unauthorised access.
- Credential handling.
- Document permissions.
- API key exposure.

### AI
- Missing API keys.
- Disabled AI.
- Rate limits.
- Provider failures.
- Fallback.
- Usage tracking.

### UI
- Mobile responsiveness.
- Dark and light themes.
- Keyboard accessibility.
- Empty states.
- Loading states.
- Error states.

## 22. Vercel Deployment Requirements

The final application must be deployable on Vercel.

Provide:
- Production-ready Next.js configuration.
- Supabase setup instructions.
- Database migrations.
- RLS policies.
- `.env.example`.
- Vercel environment-variable instructions.
- Scheduled job configuration.
- Background processing strategy.
- README.
- Deployment documentation.

The application must still run when optional integrations and AI keys are not configured.

Do not make deployment dependent on paid services.

## 23. AI MODEL ORCHESTRATION AND CREDIT BUDGET MANAGEMENT

### Objective

Use GitHub Copilot Fusion as the preferred AI orchestration system to automatically select and coordinate appropriate coding models during WEALTHOS development.

The development process must optimise for:
- Code quality
- Financial accuracy
- Security
- Maintainability
- Development speed
- AI credit efficiency

### Preferred model strategy by phase

The following are model capability preferences, not hard requirements for specific model names.

| Phase | Development task | Preferred model capability | Priority |
|---|---|---|---|
| 1 | Architecture, database, project foundation | Advanced reasoning and architecture | High |
| 2 | Portfolio engine, XIRR, financial calculations | Advanced reasoning and mathematical accuracy | Critical |
| 3 | Broker, Binance and CoinDCX integrations | Strong coding and API reasoning | High |
| 4 | Mutual funds, CAS and document processing | Strong coding and data extraction | High |
| 5 | AIF, EPF, NPS and PPF | Balanced coding and reasoning | Medium |
| 6 | Real estate valuation | Advanced reasoning and data modelling | High |
| 7 | Dashboard, charts and UI | Fast frontend coding and design implementation | Medium |
| 8 | Gemini/Groq assistant | API integration and application architecture | Medium |
| 9 | Testing, security and deployment | Advanced reasoning, debugging and code review | Critical |

### Copilot Fusion instructions

1. Prefer Copilot Fusion when available.
2. Let Fusion select and coordinate models based on the complexity of each task.
3. Prefer efficient models for routine coding, styling and documentation.
4. Use stronger reasoning capabilities for financial calculations, security and architecture.
5. Use independent model review for critical financial and security changes when the expected benefit justifies the additional credits.
6. Do not use expensive orchestration for trivial edits.
7. Do not assume a particular model was selected. Report the actual model information when available.
8. Do not attempt to force unavailable models.
9. If Fusion is unavailable, use Copilot Auto if available; otherwise use manual model selection.
10. Never sacrifice financial accuracy or security merely to save credits.

### AI credit budget

The total authorised development budget is **3,000 GitHub Copilot AI credits**.

Use this internal allocation as the initial spending plan:

| Phase | Planned credits |
|---|---:|
| Phase 1 | 300 |
| Phase 2 | 500 |
| Phase 3 | 450 |
| Phase 4 | 350 |
| Phase 5 | 200 |
| Phase 6 | 250 |
| Phase 7 | 250 |
| Phase 8 | 200 |
| Phase 9 | 500 |
| Total | 3,000 |

These are planning envelopes, not guaranteed usage rates.

### Budget monitoring rules

- Track actual AI credit consumption whenever usage information is available.
- Maintain a running estimate of credits consumed and remaining.
- Review usage at the end of each development phase.
- If actual usage exceeds a phase allocation, reassess remaining priorities before continuing.
- Do not automatically purchase additional credits or upgrade subscriptions.
- Do not assume that model selection or Fusion automatically guarantees a particular credit cost.

Mandatory checkpoints:

- 2,100 credits: Review consumption and remaining scope.
- 2,400 credits: Prioritise essential features.
- 2,700 credits: Stop optional development and seek explicit approval before additional non-essential work.
- 3,000 credits: Stop AI-assisted implementation and request approval before continuing.

Never exceed the authorised budget without explicit approval.

### Development efficiency

- Inspect existing code before generating new implementations.
- Reuse existing components and services.
- Avoid unnecessary repository-wide context.
- Avoid repeated implementation of completed features.
- Run local linting, type checking and tests where possible.
- Use targeted debugging rather than repeatedly regenerating entire modules.
- Maintain project documentation to preserve context across sessions.
- Prefer one well-defined implementation task over multiple vague requests.

### Reporting

At the end of each phase, report:

1. Completed functionality.
2. Pending functionality.
3. Tests executed and actual results.
4. Known issues and blockers.
5. AI credits consumed, if available.
6. Estimated remaining credit budget.
7. Recommended next phase.

The 3,000-credit budget is the aim, can go little beyond it (say upto 3500). Preserve core financial functionality, security, data integrity and deployment readiness over optional features. Ask if more budget is needed before continuing. 

## 24. Non-Negotiable Rules

- No fabricated integrations.
- No fabricated financial data.
- No false real-time data claims.
- No unauthorised account scraping.
- No paid APIs without explicit approval.
- No mandatory paid AI services.
- No trading or withdrawal permissions.
- No WazirX.
- No double counting of investments.
- No floating-point financial calculations.
- No AI-generated financial arithmetic.
- No hardcoded credentials.
- No unverified AI document extraction writes.
- No silent overwriting of manual valuations.
- No claiming incomplete work as completed.
- No claiming tests passed without running them.
- No replacing actual data with mock data in production.

If an integration is unavailable, provide a transparent manual/import fallback.

## 25. Final Acceptance Criteria

The project is considered complete only when:

1. The application is deployable on Vercel.
2. Authentication and database security work.
3. The dashboard displays actual consolidated financial data.
4. Multiple asset classes are supported.
5. Portfolio calculations are tested and accurate.
6. Binance and CoinDCX integrations work through supported read-only access or clearly documented fallbacks.
7. WazirX is completely excluded.
8. Mutual fund statement imports work.
9. Document extraction and manual review work.
10. Real estate management and valuation work.
11. Historical net worth and performance tracking work.
12. Optional AI can be enabled or disabled.
13. The application works without paid AI services.
14. Light, dark and responsive layouts work.
15. Security and regression tests pass.
16. All four mandatory documentation files exist and accurately reflect the implementation.
17. README and deployment instructions are complete.
18. No critical known security or financial-calculation defects remain.

## 26. First Action — Begin Here

Do not immediately generate the entire application in one uncontrolled operation.

Start by inspecting the repository.

Then:

1. Create or update `IMPLEMENTATION_PLAN.md`.
2. Create or update `ARCHITECTURE.md`.
3. Create or update `CHANGELOG.md`.
4. Create or update `.github/copilot-instructions.md`.
5. Present the proposed architecture and implementation roadmap.
6. Identify any external API access limitations and dependencies.
7. Establish Phase 1 acceptance criteria.
8. Begin Phase 1 implementation.

After completing Phase 1:
- Run tests.
- Run lint.
- Run TypeScript checks.
- Verify the application locally.
- Update all relevant documentation.
- Report what works and what remains.

Continue through the remaining phases incrementally.

**The ultimate goal is a reliable, production-ready personal wealth management platform—not merely an attractive dashboard or a prototype.**