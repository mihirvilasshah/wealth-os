# WEALTHOS
# Personal Wealth & Investment Command Centre
## Complete Product, Architecture, Development and Deployment Specification

---

# 1. ROLE AND OBJECTIVE

Act as a senior software architect, fintech engineer, full-stack developer, financial data engineer, UI/UX designer, security engineer and DevOps engineer.

Your task is to research, design, develop, test and deploy a complete personal wealth management application called **WealthOS**.

Do not build just a dashboard mockup.

Build a genuinely functional, secure, responsive and scalable application that consolidates my entire financial portfolio across multiple investment platforms and asset classes.

The application must become my single source of truth for:

- Total net worth.
- Investments across multiple platforms.
- Portfolio performance.
- Asset allocation.
- Realised and unrealised profits.
- Investment income.
- Real estate valuation.
- Outstanding liabilities.
- Retirement investments.
- Historical wealth creation.
- Financial independence tracking.

The application should automate data collection wherever possible using official APIs and authorised integrations.

Where direct APIs are unavailable, provide frictionless alternatives through statement imports, automated document extraction, CSV/Excel uploads and manual entry.

**Core objective: Maximum automation, accurate financial calculations, minimum manual effort and zero unnecessary recurring costs.**

---

# 2. USER PROFILE AND REQUIREMENTS

Initial application configuration:

- Application users: Single individual.
- Future expansion: Family portfolios and multiple users.
- Portfolio organisation: Consolidated portfolio with platform-wise breakdown.
- Automation: Hybrid – APIs wherever possible, automated imports and manual fallback.
- Refresh frequency: Configurable separately for each asset class.
- Monthly budget: ₹0 preferred.
- Reporting currency: INR.
- Secondary currencies: USD and other international currencies.
- Dashboard analytics: All major financial and investment metrics.
- Real estate valuation: Advanced comparable-property-based valuation.
- Other assets: Support all major investment and physical asset categories.
- AI: Optional conversational financial assistant.
- AI preference: Free models and free tiers wherever available.
- Document processing: Automated extraction with manual review and confirmation.
- Design: Modern premium fintech.
- Themes: Light and dark.
- Security: Advanced security.
- Hosting: Vercel.
- Database: Supabase.
- Source control: GitHub.
- Development: Incremental phases with a working application at every phase.

Build the database with multi-user support from day one, even though initially only one individual will use the application.

---

# 3. TECHNOLOGY STACK

Use the latest stable, mutually compatible versions.

## Frontend

- Next.js.
- React.
- TypeScript with strict mode.
- Tailwind CSS.
- shadcn/ui.
- Lucide icons.
- Recharts.
- React Hook Form.
- Zod.

## Backend

- Next.js server-side API routes.
- Supabase PostgreSQL.
- Supabase Authentication.
- Supabase Storage.
- Supabase Row Level Security.
- Server-side integration services.
- Managed background jobs.

## Financial calculation libraries

- Decimal.js or equivalent.
- date-fns.
- Dedicated XIRR calculation engine.
- Financial calculation services with automated tests.

Never use ordinary JavaScript floating-point arithmetic for monetary calculations.

## Deployment

- Vercel.
- GitHub.
- Supabase.
- Vercel Cron or equivalent managed scheduling.
- Cloud-based persistent storage.

## Architectural principles

- Modular monolithic architecture.
- Provider-independent integration layer.
- Separation of frontend, business logic and data access.
- Reusable components.
- Strict TypeScript.
- Centralised error handling.
- Idempotent background jobs.
- Audit logging.
- Automated testing.

Avoid unnecessary microservices.

---

# 4. COMPLETE INVESTMENT PLATFORM ECOSYSTEM

Implement the following platforms and asset categories.

## A. INDIAN STOCKS

Platforms:

1. Zerodha.
2. Groww.

### Zerodha

Investigate and implement the official Kite Connect API.

Support:

- Holdings.
- Positions.
- Quantities.
- Average purchase price.
- Investment value.
- Available instrument information.
- Market prices.
- Historical price data where permitted.
- Transaction information where supported.
- WebSocket updates where subscription permits.

Important pricing consideration:

Zerodha Personal API supports portfolio-related access without paid live/historical market data features. Its paid Connect plan provides additional market-data functionality.

Because the preferred budget is ₹0, initially use the free Personal API where available and an authorised alternative market-data source.

Never automatically activate a paid subscription.

### Groww

Investigate the official Groww Trading API.

Support:

- Holdings.
- Positions.
- Market quotes.
- Available transaction information.
- Portfolio calculations.

Implement only officially supported functionality.

Clearly display any subscription or API access requirements.

Do not claim an integration works until actual credentials have been tested.

---

## B. US STOCKS

Platforms:

3. Vested.
4. INDmoney.

### Vested

Investigate official portfolio API availability.

If a public or authorised API is unavailable, implement:

- Statement import.
- CSV import.
- Excel import.
- Manual holdings.
- Transaction extraction.
- Dividend tracking.
- Corporate-action tracking.
- Automated market-price updates.

Support USD and INR valuations.

### INDmoney

Investigate:

- Official API access.
- Read-only integration.
- Authorised partnerships.
- Official MCP functionality.
- Investor-consented data retrieval.

Do not assume an MCP connection is a general-purpose REST API.

Do not scrape authenticated pages or reverse-engineer private APIs.

Provide statement-import fallbacks.

### US equity requirements

Track:

- Stock symbol.
- Quantity.
- Purchase price.
- Average acquisition cost.
- Current market price.
- USD market value.
- INR equivalent.
- Dividends.
- Realised P&L.
- Unrealised P&L.
- Transaction history.

Use historical exchange rates for historical performance calculations.

---

## C. MUTUAL FUNDS – MF CENTRAL FIRST

Platforms:

5. Groww Mutual Funds.
6. FundzBazar.

Primary integration target:

**MF Central – jointly operated by CAMS and KFintech.**

MF Central should be the primary mutual fund consolidation strategy.

### API research

Before implementation, investigate:

- Official MF Central API documentation.
- Information-only APIs.
- CAS retrieval APIs.
- Non-financial APIs.
- Financial transaction APIs.
- Investor consent.
- OTP authorisation.
- API onboarding.
- Eligibility.
- Commercial pricing.
- Partner requirements.
- Regulatory restrictions.
- Data storage and usage permissions.

Do not assume APIs available to registered distributors, RIAs or commercial partners are available to independent personal applications.

### Preferred integration

Implement official read-only portfolio integration if access is granted.

Retrieve where supported:

- Investor portfolio information.
- Folio numbers.
- AMC names.
- Scheme names.
- Scheme identifiers.
- Units.
- Purchase cost.
- Current NAV.
- Current market value.
- Transaction history.
- Dividend/IDCW information.
- Capital gains information.

### Fallback integration

Implement:

1. MF Central CAS PDF.
2. CAMS CAS PDF.
3. KFintech CAS PDF.
4. CSV imports.
5. Excel imports.
6. Manual entry.

Support encrypted CAS statements.

Allow the user to enter the PDF password for local/server-side extraction without persisting the statement password.

### Mutual fund calculations

Calculate:

- Total invested amount.
- Current value.
- Units held.
- Absolute returns.
- Return percentage.
- XIRR.
- Scheme-wise returns.
- AMC-wise allocation.
- Equity/debt/hybrid allocation.
- Direct vs regular plans.
- Dividend/IDCW receipts.
- Transaction history.

Use AMFI NAV data as the preferred free daily valuation source.

Maintain historical NAV data where available.

### Duplicate detection

A mutual fund folio may appear through multiple distributors.

Identify duplicates using folio, scheme identifiers and transaction identifiers.

Never double-count the same underlying investment.

Treat Groww and FundzBazar as secondary sources rather than mandatory separate connections when MF Central already provides the relevant holdings.

---

## D. CRYPTOCURRENCY

My cryptocurrency platforms are:

7. CoinDCX.
8. Binance – DIRECT ACCOUNT.

**Important: I do not have any investments in WazirX. Do not implement WazirX as an active platform. Do not include WazirX in the database seed data, dashboard, integration management screen or portfolio calculations.**

### CoinDCX

Use the official API.

Support:

- Wallet balances.
- Token quantities.
- Current market prices.
- Average acquisition cost where available.
- Transaction history.
- Deposits.
- Withdrawals.
- Trading fees.
- Realised P&L.
- Unrealised P&L.
- INR valuation.

### Binance – Direct Integration

Integrate directly with my Binance account using the official Binance API.

Support:

- Spot wallet balances.
- Token quantities.
- Account balances.
- Trade history.
- Deposits.
- Withdrawals.
- Trading fees.
- Current market prices.
- Historical market data where available.
- Average acquisition cost.
- Realised P&L.
- Unrealised P&L.
- USD valuation.
- INR equivalent.

Use official endpoints and current API documentation.

Implement only the account access and data scopes needed for portfolio tracking.

### Crypto portfolio analytics

Display:

- Total crypto investment.
- Current crypto portfolio value.
- Total P&L.
- Token-wise allocation.
- Exchange-wise allocation.
- Quantity.
- Average purchase price.
- Current price.
- Realised and unrealised returns.
- USD and INR values.

### Crypto transfer handling

Assets transferred between Binance and CoinDCX must not be counted twice.

Record internal transfers as movements between wallets.

Do not treat internal transfers as new investments, new profits or portfolio withdrawals.

### Security

- Read-only API permissions.
- No trading permissions.
- No withdrawal permissions.
- No API credential exposure.
- Secure credential storage.
- API revocation support.

---

## E. AIF AND ALTERNATIVE INVESTMENTS

Platforms:

9. Groww AIF.
10. Precize (Leadoff).
11. Amplio (Tyke).
12. Grip Invest.

Investigate official APIs and authorised integrations.

Where unavailable, provide a common alternative investment tracking engine.

Capture:

- Platform.
- Investment/deal name.
- Category.
- Investment date.
- Initial capital.
- Additional contributions.
- Expected maturity.
- Expected return.
- Current estimated valuation.
- Actual distributions.
- Interest/coupon payments.
- Realised gains.
- Unrealised gains.
- Supporting documents.

Support:

- Startup investments.
- Private equity.
- Venture debt.
- AIF.
- Secured debt.
- Asset-backed investments.
- Unlisted equity.
- Other private investments.

Clearly distinguish projected returns from actual realised income.

Allow manual valuations and historical valuation records.

---

## F. RETIREMENT INVESTMENTS

Platforms:

13. EPF.
14. NPS.
15. PPF.

### EPF

- Passbook PDF import.
- Employee contributions.
- Employer contributions.
- Pension contributions.
- Interest credits.
- Current balance.
- Manual updates.

### NPS

- CRA statement import.
- Tier I.
- Tier II.
- Scheme allocation.
- Contributions.
- NAV.
- Current value.
- Historical performance.

Investigate authorised partner APIs.

### PPF

- Account opening date.
- Annual contributions.
- Annual interest.
- Financial-year-wise records.
- Current balance.
- Maturity date.
- Manual updates.

Never automate unofficial login scraping.

Never collect account passwords or OTPs.

---

# 5. INTEGRATION MANAGEMENT CENTRE

Create a dedicated Integrations page.

Display platforms grouped by asset class.

For every platform show:

- Name.
- Logo.
- Connection status.
- Integration type.
- API availability.
- API cost.
- Permissions.
- Last successful sync.
- Last attempted sync.
- Next scheduled sync.
- Number of holdings.
- Error messages.

Integration types:

- Official API.
- Authorised partner API.
- Statement import.
- CSV/Excel.
- Manual.

Actions:

- Connect.
- Disconnect.
- Revoke access.
- Sync now.
- Upload statement.
- View sync history.
- Reconcile holdings.
- Configure refresh interval.

Never display an integration as successfully connected without an actual successful authenticated data retrieval.

Clearly label demo data.

Do not invent endpoints or simulate successful connections.

---

# 6. MAIN WEALTH DASHBOARD

Build a premium consolidated financial dashboard.

## Financial summary

Display:

1. Total Net Worth.
2. Total Assets.
3. Total Liabilities.
4. Total Invested Amount.
5. Current Portfolio Value.
6. Total Profit/Loss.
7. Overall Return Percentage.
8. Today's Gain/Loss.
9. Passive Income.
10. Real Estate Equity.

Formula:

Net Worth = Total Assets - Total Liabilities.

Use INR as the default reporting currency.

Show USD and original currency values for foreign investments.

Display the last portfolio sync time separately from the latest market-data timestamp.

## Dashboard charts

Implement:

- Historical net worth.
- Portfolio growth.
- Asset allocation.
- Platform allocation.
- India vs international exposure.
- INR vs foreign currency exposure.
- Sector allocation.
- Market capitalisation allocation.
- Invested vs current value.
- Monthly contributions.
- Passive income.
- Realised vs unrealised P&L.

## Filters

- All investments.
- Indian stocks.
- US stocks.
- Mutual funds.
- Crypto.
- AIF and bonds.
- Retirement.
- Real estate.
- Other assets.

Time periods:

- 1M.
- 3M.
- 6M.
- 1Y.
- 3Y.
- 5Y.
- All time.

---

# 7. CONSOLIDATED PORTFOLIO EXPLORER

Provide both:

1. Consolidated portfolio.
2. Platform-wise portfolio.

Display:

- Asset name.
- Category.
- Platform.
- Quantity.
- Average purchase price.
- Invested amount.
- Current price.
- Current value.
- Absolute P&L.
- Return percentage.
- Currency.
- Last updated.

Support:

- Search.
- Sorting.
- Filtering.
- Grouping.
- Custom columns.
- Export.
- Asset details.

Clicking an asset should display:

- Transaction history.
- Price chart.
- Investment history.
- Current valuation.
- Performance.
- Income.
- Supporting documents.

---

# 8. FINANCIAL CALCULATION ENGINE

Implement all core financial calculations independently of AI.

### Absolute return

Current Value - Invested Cost.

### Net worth

Total Assets - Total Liabilities.

### Property equity

Property Market Value - Outstanding Property Loan.

### XIRR

Use actual dated cash flows.

Handle:

- Multiple investments.
- Additional contributions.
- Partial withdrawals.
- Dividends.
- Interest.
- Redemptions.
- Maturity payments.

### Other calculations

- CAGR.
- Total return.
- Realised gains.
- Unrealised gains.
- Dividend yield.
- Rental yield.
- Savings rate.
- Portfolio concentration.
- Currency exposure.
- Asset allocation.
- Benchmark comparisons.

Avoid double-counting income and returns.

Use historical exchange rates for historical INR performance calculations.

Maintain transaction-level history.

---

# 9. REAL ESTATE – ADVANCED VALUATION ENGINE

Support multiple properties.

Categories:

- Apartments.
- Independent houses.
- Villas.
- Plots.
- Commercial property.
- Land.
- Other property types.

### Property details

Capture:

- Property name.
- Builder.
- Project.
- City.
- Locality.
- Property type.
- BHK.
- Carpet area.
- Built-up area.
- Super built-up area.
- Floor.
- Total floors.
- Parking.
- Furnishing.
- Property age.
- Purchase date.
- Purchase price.
- Registration charges.
- Stamp duty.
- Interior costs.
- Renovation costs.
- Outstanding home loan.
- Rental income.

Allow property images and supporting document uploads.

### Valuation data sources

Investigate:

- 99acres.
- Magicbricks.
- Housing.com.
- NoBroker.
- Government guidance values.
- Publicly available registration transaction information.

Do not assume public APIs exist.

Use authorised APIs, permitted search results, user-provided listing URLs or manually entered comparable properties.

Never bypass login restrictions, anti-bot controls or website terms.

### Valuation algorithm

1. Identify the property project and locality.
2. Find comparable properties.
3. Filter by configuration.
4. Compare area.
5. Calculate price per square foot.
6. Adjust for floor.
7. Adjust for property age and condition.
8. Adjust for furnishing, amenities and parking.
9. Calculate conservative value.
10. Calculate median value.
11. Calculate optimistic value.
12. Display sources and dates.
13. Save historical valuation snapshots.

### AI use

AI is optional.

It may help with:
- Extracting listing details.
- Understanding property descriptions.
- Matching potential comparable projects.
- Summarising locality trends.
- Explaining differences in valuation.

Use deterministic calculations for actual property valuations.

Never allow AI to invent property prices.

### Manual overrides

Always allow:

- Manual valuation.
- Broker valuation.
- Registered transaction valuation.
- User-estimated valuation.
- Automated estimated valuation.

Maintain previous value, new value, date, source and reason.

Never silently overwrite manual valuations.

### Property analytics

- Acquisition cost.
- Current market value.
- Appreciation.
- Appreciation percentage.
- Annualised appreciation.
- Outstanding loan.
- Property equity.
- Rental yield.
- Net rental income.
- Price per square foot.

Clearly distinguish listing prices, guidance values and actual transaction prices.

---

# 10. OTHER ASSET CATEGORIES

Support:

- Gold.
- Silver.
- Sovereign Gold Bonds.
- Fixed deposits.
- Recurring deposits.
- Cash.
- Bank balances.
- Government securities.
- Treasury bills.
- Corporate bonds.
- Insurance with investment value.
- Business ownership.
- Private equity.
- Art.
- Collectibles.
- Vehicles.
- Physical assets.
- Custom investment categories.

Capture:

- Asset name.
- Category.
- Purchase date.
- Purchase cost.
- Quantity.
- Current valuation.
- Valuation source.
- Income.
- Maturity.
- Supporting documents.

Automatically fetch market prices where reliable and authorised.

Otherwise, allow manual valuations.

---

# 11. DOCUMENT MANAGEMENT AND AUTOMATED IMPORTS

Build a central document inbox.

Supported formats:

- PDF.
- CSV.
- XLSX.
- JPG.
- PNG.

Support:

- CAS.
- Broker statements.
- Crypto statements.
- EPF.
- NPS.
- PPF.
- AIF.
- Bonds.
- Other financial statements.

### Document processing workflow

1. Upload document.
2. Identify document type.
3. Identify platform.
4. Extract data.
5. Normalise data.
6. Detect duplicates.
7. Compare with existing holdings.
8. Display extracted data for review.
9. Allow manual corrections.
10. Request user confirmation.
11. Save transactions.
12. Recalculate portfolio.

Use traditional PDF parsing and OCR first.

Use AI only when conventional extraction is insufficient.

AI must never directly insert unverified financial data into the database.

Store original documents securely.

Maintain import history.

Allow corrections without silently deleting historical records.

---

# 12. MARKET DATA AND CURRENCY CONVERSION

Investigate free and authorised data sources:

- AMFI NAV.
- Official broker feeds.
- CoinGecko.
- Binance public market data.
- Alpha Vantage free tier.
- Other permitted providers.

Build a provider-independent market-data service.

### Refresh intervals

Make intervals configurable.

Suggested defaults:

| Asset class | Frequency |
|---|---|
| Indian stocks | Market hours, subject to API limits |
| US stocks | US market hours, subject to API limits |
| Cryptocurrency | Every 5–15 minutes where permitted |
| Mutual funds | Daily after NAV publication |
| AIF | Manual/statement update |
| Bonds | Daily or periodic |
| EPF/NPS/PPF | Statement/manual |
| Real estate | Monthly/on demand |
| Currency | Daily or more frequently if supported |

Respect free API quotas.

Never present delayed prices as real-time prices.

### Currency

Support:

- INR.
- USD.
- EUR.
- Other currencies.

Store historical exchange rates.

Display original and INR-converted values.

---

# 13. OPTIONAL AI FINANCIAL ASSISTANT

Implement an optional conversational AI assistant.

The core application must work without AI.

### Primary provider

Google Gemini.

Model configuration:

GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.8-flash

### Secondary provider

Groq.

Model configuration:

GROQ_API_KEY=
GROQ_MODEL=openai/gpt-oss-120b

These are configurable model identifiers, not guaranteed availability or free-tier entitlements. Verify model availability and quotas before use.

### AI architecture

- Gemini primary.
- Groq secondary.
- Configurable provider selection.
- Provider fallback.
- Rate-limit handling.
- Usage tracking.
- Token tracking.
- Monthly budget control.
- Disable AI option.
- No automatic paid fallback.

Default budget:

AI_MONTHLY_BUDGET_INR=0

AI_ALLOW_PAID_FALLBACK=false

Use only available free quota by default.

Never automatically purchase or enable a paid AI plan.

### AI assistant capabilities

Allow questions such as:

- What is my total net worth?
- How much have I invested in Indian stocks?
- What are my best-performing investments?
- How much crypto do I own?
- What is my exposure to US markets?
- Compare my portfolio with Nifty 50.
- What is my total property equity?
- How much passive income did I generate?
- Which bonds are maturing soon?
- How has my net worth changed over five years?

Use structured application tools to retrieve portfolio data.

Do not provide unrestricted SQL access to LLMs.

### AI safety

- Never invent holdings.
- Never invent valuations.
- Never invent returns.
- Distinguish estimates from verified information.
- Show source and timestamp.
- Do not execute trades.
- Do not transfer money.
- Do not expose API keys.
- Do not send unnecessary personal financial documents to AI providers.

AI-generated insights must be informational and not presented as regulated personalised investment advice.

---

# 14. ANALYTICS AND FINANCIAL INDEPENDENCE

Build a comprehensive analytics module.

### Portfolio allocation

- Asset classes.
- Platforms.
- Sectors.
- Countries.
- Currencies.
- Investment themes.

### Performance

- 1M.
- 3M.
- 6M.
- 1Y.
- 3Y.
- 5Y.
- Since inception.

Include XIRR, CAGR and benchmark comparisons.

### Risk analysis

- Concentration.
- Sector exposure.
- Single-stock exposure.
- Crypto exposure.
- Currency exposure.
- Liquidity classification.
- Asset-class imbalance.

### Income

- Dividends.
- Interest.
- Coupons.
- Rental income.
- Distributions.
- Passive income trends.

### Financial independence

- Savings rate.
- Monthly expenses (optional).
- Retirement corpus.
- Passive income.
- Inflation-adjusted projections.
- Projected financial independence date.

Clearly label future projections as assumptions, not guarantees.

---

# 15. ALERTS AND NOTIFICATIONS

Implement configurable alerts for:

- Significant portfolio movements.
- Stock price movements.
- Crypto price movements.
- Asset allocation deviations.
- Integration failures.
- Missing statements.
- Bond maturity.
- AIF maturity.
- Property valuation reminders.
- Dividend receipts.
- Coupon payments.
- Concentration thresholds.

Start with in-app notifications.

Use free email notification services if available.

Do not introduce paid notification services without approval.

---

# 16. DESIGN AND USER EXPERIENCE

Design a premium modern fintech application.

Design direction:

**Modern Fintech Hybrid.**

The application must have:

- Light theme.
- Dark theme.
- System theme.
- Responsive desktop layout.
- Responsive tablet layout.
- Responsive mobile layout.

### Visual design

- Modern dashboard cards.
- Interactive charts.
- Clean typography.
- Subtle animations.
- Professional financial data tables.
- Accessible colour contrast.
- Consistent spacing.
- Collapsible sidebar.
- Clear loading states.
- Error states.
- Empty states.

Use accessible green/red indicators for positive and negative financial movement.

### Navigation

1. Overview.
2. All Investments.
3. Indian Stocks.
4. US Stocks.
5. Mutual Funds.
6. Cryptocurrency.
7. AIF & Bonds.
8. Retirement.
9. Real Estate.
10. Other Assets.
11. Analytics.
12. Transactions.
13. Documents.
14. Integrations.
15. AI Assistant.
16. Settings.

### Formatting

Default to Indian number formatting:

- ₹1,00,000.
- ₹1.25 Cr.
- ₹25.50 L.

Allow international formatting and currency preferences.

---

# 17. DATABASE ARCHITECTURE

Use Supabase PostgreSQL.

Suggested tables:

- users.
- profiles.
- family_groups.
- family_members.
- integrations.
- integration_credentials.
- integration_sync_logs.
- assets.
- asset_categories.
- holdings.
- transactions.
- instruments.
- market_prices.
- historical_prices.
- exchange_rates.
- portfolio_snapshots.
- mutual_fund_schemes.
- mutual_fund_folios.
- real_estate_properties.
- property_valuations.
- property_comparables.
- alternative_investments.
- bonds.
- retirement_accounts.
- liabilities.
- income_records.
- documents.
- document_imports.
- alerts.
- ai_usage_logs.
- user_preferences.

Use appropriate:

- Foreign keys.
- Unique constraints.
- Indexes.
- Timestamps.
- Audit fields.
- Soft deletion where appropriate.

### Multi-user readiness

Associate all financial records with user IDs.

Support future family groups, joint ownership and ownership percentages.

Implement strict Row Level Security.

Never expose another user's financial records.

### Historical integrity

Maintain transaction-level history.

Preserve historical portfolio snapshots.

Implement idempotent imports.

Never silently overwrite financial records.

Never delete existing holdings when an API sync fails.

---

# 18. SECURITY AND PRIVACY

Implement:

- Supabase Authentication.
- Email/password.
- Google login if available.
- Two-factor authentication where supported.
- Secure session handling.
- Server-side API credentials.
- Encryption for sensitive credentials.
- Row Level Security.
- Audit logs.
- Secure document storage.
- Input validation.
- Rate limiting.
- API revocation.
- Secure logout.

Never store:

- Broker passwords.
- OTPs.
- Trading PINs.
- Unnecessary identity documents.

Use read-only API permissions.

No trading.

No withdrawals.

No fund transfers.

Never expose credentials in frontend bundles, GitHub, logs or public environment variables.

---

# 19. VERCEL DEPLOYMENT

The application must operate independently of my local machine.

Use:

- Vercel.
- Supabase.
- GitHub.

Provide:

1. Complete source code.
2. Database migrations.
3. Supabase schema.
4. RLS policies.
5. Environment variable template.
6. API integration documentation.
7. Vercel configuration.
8. Cron configuration.
9. README.
10. Installation guide.
11. Deployment guide.
12. Troubleshooting guide.

### Environment variables

Provide `.env.example` with empty placeholders.

Include:

NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.8-flash

GROQ_API_KEY=
GROQ_MODEL=openai/gpt-oss-120b

AI_PROVIDER=gemini
AI_ENABLED=true
AI_MONTHLY_BUDGET_INR=0
AI_ALLOW_PAID_FALLBACK=false

ZERODHA_API_KEY=
ZERODHA_API_SECRET=

GROWW_API_KEY=
GROWW_API_SECRET=

COINDCX_API_KEY=
COINDCX_API_SECRET=

BINANCE_API_KEY=
BINANCE_API_SECRET=

MARKET_DATA_API_KEY=
PROPERTY_DATA_API_KEY=

Do not require all credentials.

Each integration must operate independently.

Do not fail the whole application because an optional API key is missing.

Never commit actual secrets.

Use Vercel encrypted environment variables.

### Cloud execution

- Use managed scheduled jobs.
- Persist data in Supabase.
- Use background processing for lengthy document extraction.
- Respect Vercel execution limits.
- Use retries.
- Avoid local filesystem dependencies.
- Make jobs idempotent.
- Monitor free-tier usage.

Do not silently upgrade services to paid plans.

---

# 20. DEVELOPMENT ROADMAP

Develop incrementally.

Every phase must produce a working application.

## PHASE 1 – FOUNDATION

Build:

- Next.js project.
- Supabase.
- Authentication.
- Database.
- RLS.
- Responsive layout.
- Light/dark themes.
- Main dashboard.
- Manual asset entry.
- Net worth calculation.

Acceptance criteria:

- Login works.
- Data persists.
- Manual investments work.
- Dashboard calculations work.
- Themes work.
- Vercel deployment works.

## PHASE 2 – PORTFOLIO ENGINE

Build:

- Holdings.
- Transactions.
- Consolidation.
- Historical snapshots.
- XIRR.
- Performance analytics.
- CSV/Excel imports.
- Manual valuations.

Acceptance criteria:

- Consolidated holdings work.
- Duplicate assets are detected.
- XIRR is tested.
- Historical data persists.

## PHASE 3 – API INTEGRATIONS

Priority:

1. Zerodha.
2. Groww.
3. CoinDCX.
4. Binance direct.
5. MF Central, subject to authorised API access.

Investigate Vested and INDmoney.

Provide fallback imports.

Acceptance criteria:

- Real credentials can be configured.
- Authentication works.
- Real data retrieval is tested.
- Sync errors are handled.
- No fake integration status.

WazirX must not be included.

## PHASE 4 – MUTUAL FUNDS AND DOCUMENTS

Build:

- MF Central integration.
- CAS imports.
- CAMS/KFintech.
- AMFI NAV.
- Folio reconciliation.
- PDF parsing.
- Import preview.
- Duplicate detection.

Acceptance criteria:

- CAS imports work.
- Transactions are extracted.
- Duplicate imports do not duplicate holdings.
- Corrections are possible.

## PHASE 5 – ALTERNATIVE AND RETIREMENT INVESTMENTS

Build:

- AIF.
- Bonds.
- EPF.
- NPS.
- PPF.
- Maturity tracking.
- Interest.
- Distributions.
- Statement imports.

## PHASE 6 – REAL ESTATE

Build:

- Property entry.
- Comparable-property search.
- Valuation engine.
- Manual overrides.
- Valuation history.
- Loan tracking.
- Rental income.
- Property equity.

Test using user-supplied comparable properties.

## PHASE 7 – OTHER ASSETS AND ADVANCED ANALYTICS

Build:

- Gold.
- Silver.
- Fixed deposits.
- Government securities.
- Cash.
- Insurance investment value.
- Business ownership.
- Vehicles.
- Collectibles.
- Custom assets.

Complete advanced analytics.

## PHASE 8 – AI ASSISTANT

Build:

- Gemini.
- Groq.
- Provider abstraction.
- Free quota handling.
- AI chat.
- Portfolio query tools.
- Usage tracking.
- Safe fallback.

Acceptance criteria:

- Real portfolio queries work.
- No invented data.
- No financial transaction capabilities.
- AI can be disabled.
- No automatic paid fallback.

## PHASE 9 – PRODUCTION READINESS

Perform:

- Security testing.
- Authentication testing.
- Financial calculation testing.
- API testing.
- Duplicate detection.
- Document import testing.
- Error handling.
- Mobile responsiveness.
- Performance testing.
- Vercel production deployment.

---

# 21. AUTOMATED TESTING

Create unit, integration and end-to-end tests.

Test:

1. Adding Indian stocks.
2. Importing Zerodha holdings.
3. Consolidating duplicate stocks.
4. Importing MF CAS.
5. Duplicate CAS prevention.
6. Updating NAV.
7. Importing CoinDCX balances.
8. Importing Binance balances.
9. Binance-to-CoinDCX internal transfers.
10. Realised P&L.
11. Unrealised P&L.
12. Partial redemption.
13. XIRR.
14. Foreign currency conversion.
15. Property valuation.
16. Outstanding home loan.
17. Net worth.
18. Bond maturity.
19. EPF import.
20. AI provider unavailable.
21. AI quota exceeded.
22. API authentication failure.
23. Database unavailable.
24. Scheduled sync failure.
25. Mobile responsiveness.
26. User data isolation.

Use independent test fixtures.

Never use actual live account data in automated test fixtures.

---

# 22. NON-NEGOTIABLE RULES

1. Never fabricate API integrations.
2. Never fabricate financial data.
3. Never claim an integration works without testing.
4. Never assume unrestricted public API access.
5. Never bypass authentication or website restrictions.
6. Never activate paid subscriptions automatically.
7. Never enable trading or withdrawal permissions.
8. Never expose credentials.
9. Never silently overwrite financial history.
10. Never double-count investments.
11. Never mix realised and unrealised gains.
12. Never use AI for core financial arithmetic.
13. Never allow unverified AI data to modify holdings.
14. Never present estimates as live market prices.
15. Never lose historical data when an integration fails.
16. Always display valuation sources and timestamps.
17. Always provide manual fallbacks.
18. Ensure the application works without AI.
19. Prioritise free tiers and zero recurring costs.
20. Obtain explicit approval before introducing paid dependencies.

---

# 23. CODING AGENT EXECUTION INSTRUCTIONS

This project may be developed using:

- OpenCode.
- GitHub Copilot.
- Freebuff.
- Other compatible coding agents.

First inspect the repository and available development tools.

Do not assume the repository is empty.

Do not overwrite existing working functionality without inspection.

Before implementation:

1. Inspect the repository.
2. Identify available tools and models.
3. Review existing architecture.
4. Identify available credentials and configuration without exposing them.
5. Review official API documentation.
6. Create implementation plan.
7. Identify blockers.

For each phase:

1. Implement.
2. Run lint.
3. Run TypeScript checks.
4. Run tests.
5. Fix failures.
6. Verify workflows.
7. Update documentation.
8. Mark completion only after acceptance criteria pass.

If API credentials are unavailable:

- Build the integration adapter.
- Build its configuration UI.
- Create mocked tests.
- Clearly mark it as awaiting credentials.
- Never claim successful connection.

If an API is unavailable:

- Document the research.
- Explain the restriction.
- Implement the best alternative.

Maintain:

- README.md
- ARCHITECTURE.md
- IMPLEMENTATION_PLAN.md
- API_INTEGRATIONS.md
- SECURITY.md
- DEPLOYMENT.md
- CHANGELOG.md
- .env.example
- Database migrations.
- Automated tests.

---

# 24. FINAL ACCEPTANCE CRITERIA

The project is complete only when:

- Application builds successfully.
- Authentication works.
- Database persistence works.
- Manual investment entry works.
- Portfolio consolidation works.
- Financial calculations pass tests.
- Integration statuses are accurate.
- Statement imports work.
- Real estate module works.
- Historical valuations persist.
- AI is optional.
- AI cost controls work.
- Binance direct integration is supported.
- WazirX is excluded.
- Light and dark themes work.
- Mobile layouts work.
- Security policies are implemented.
- Vercel deployment succeeds.
- Production URL is accessible.
- Production smoke tests pass.

If deployment requires user approval or external credentials, explain the exact outstanding steps rather than claiming deployment is complete.

---

# 25. FINAL PRODUCT VISION

Build WealthOS as a long-term personal financial infrastructure platform.

The experience should be comparable to a professional wealth management platform while offering the flexibility of a personal investment tracker.

The ultimate goal:

ONE APPLICATION.

ONE CONSOLIDATED PORTFOLIO.

ONE ACCURATE NET WORTH CALCULATION.

MINIMUM MANUAL WORK.

MAXIMUM AUTOMATION.

ZERO UNNECESSARY RECURRING COSTS.

The system must preserve ownership of historical data even when integrations fail, APIs change, providers become unavailable or AI services are disabled.

Prioritise:

1. Financial accuracy.
2. Data ownership.
3. Security.
4. Reliability.
5. Automation.
6. Maintainability.
7. User experience.

Start with Phase 1.

Complete, test and verify each phase before moving to the next.

Do not stop at a beautiful but non-functional prototype.

Deliver a genuinely working application.