export type ProviderId =
  | "binance" | "coindcx" | "zerodha" | "groww" | "vested" | "indmoney"
  | "cams" | "kfintech" | "mf_central" | "amfi" | "manual";

export type Provider = {
  id: ProviderId;
  name: string;
  assetClass: "Crypto" | "Indian equity" | "US equity" | "Mutual funds" | "NAV" | "Manual";
  mode: "api" | "import" | "manual";
  status: "live-adapter" | "unverified" | "import-fallback";
  cost: string;
  scope: string;
  limits: string;
  liveFields: string[];
};

export const providers: Provider[] = [
  { id: "binance", name: "Binance", assetClass: "Crypto", mode: "api", status: "live-adapter",
    cost: "No WEALTHOS paid subscription; Binance API availability and fees are external.",
    scope: "Spot signed Account read endpoint only. API key must be read-only: no Enable Trading, Withdrawals or internal transfer permissions.",
    limits: "Real balance retrieval only; no trade/order/withdrawal endpoints. API/IP/geo/weight limits remain provider-controlled.",
    liveFields: ["API key", "API secret", "Read-only permission declaration"] },
  { id: "coindcx", name: "CoinDCX", assetClass: "Crypto", mode: "api", status: "live-adapter",
    cost: "No WEALTHOS paid subscription; provider fees/API terms remain external.",
    scope: "Signed balances endpoint only. The app never calls trade, cancel, transfer or withdrawal endpoints.",
    limits: "Strict read-only key scopes and complete history completeness are not established; live status is partial until a real balance read succeeds.",
    liveFields: ["API key", "API secret", "Read-only permission declaration"] },
  { id: "zerodha", name: "Zerodha", assetClass: "Indian equity", mode: "api", status: "live-adapter",
    cost: "Official personal/free tier is documented for some portfolio access; paid Connect/historical/live scope is not assumed.",
    scope: "Holdings read endpoint; access token and API key. No order/trading endpoint is called.",
    limits: "OAuth/token expiry, personal/business scope and history limits are provider-controlled.",
    liveFields: ["API key", "Access token", "Read-only scope declaration"] },
  { id: "groww", name: "Groww", assetClass: "Indian equity", mode: "api", status: "unverified",
    cost: "Trading API subscription is paid in the published documentation; no activation or charge is made.",
    scope: "No live status until safe read-only scope and a real holdings retrieval are separately verified.",
    limits: "Token expires daily and provider policies/rate limits apply. Import/manual fallback remains available.",
    liveFields: ["API key", "API secret", "Read-only scope declaration"] },
  { id: "vested", name: "Vested", assetClass: "US equity", mode: "import", status: "import-fallback",
    cost: "No unrestricted public API is established.",
    scope: "Official export/document/manual entry only; no credential or login scraping.",
    limits: "Use the ledger import/manual workflow and preserve original USD quantities/cost.",
    liveFields: [] },
  { id: "indmoney", name: "INDmoney", assetClass: "US equity", mode: "import", status: "import-fallback",
    cost: "No unrestricted public API is established.",
    scope: "Official export/document/manual entry only; no credential or login scraping.",
    limits: "Use ledger import/manual and preserve USD/INR source values.",
    liveFields: [] },
  { id: "cams", name: "CAMS", assetClass: "Mutual funds", mode: "import", status: "import-fallback",
    cost: "Statement/export use depends on provider terms.",
    scope: "CAS/statement import/manual mapping; live API deferred.",
    limits: "Folio/scheme deduplication and manual review remain in later document/import work.",
    liveFields: [] },
  { id: "kfintech", name: "KFintech", assetClass: "Mutual funds", mode: "import", status: "import-fallback",
    cost: "Statement/export use depends on provider terms.",
    scope: "Statement/import/manual mapping; live API deferred.",
    limits: "Folio/scheme deduplication and manual review remain in later document/import work.",
    liveFields: [] },
  { id: "mf_central", name: "MF Central", assetClass: "Mutual funds", mode: "import", status: "import-fallback",
    cost: "No free unrestricted developer entitlement is established.",
    scope: "Official consent/partner access is unverified; use statements/manual fallback.",
    limits: "No paid/partner activation without provider verification.",
    liveFields: [] },
  { id: "amfi", name: "AMFI NAV", assetClass: "NAV", mode: "import", status: "import-fallback",
    cost: "Public NAV data may be free where permitted.",
    scope: "Official NAV source observation only in later mutual-fund work.",
    limits: "Automation/licensing and scheme mapping require separate validation.",
    liveFields: [] },
  { id: "manual", name: "Manual source", assetClass: "Manual", mode: "manual", status: "import-fallback",
    cost: "No external subscription.",
    scope: "User-entered or reviewed statement observations.",
    limits: "No live retrieval or real-time claim.",
    liveFields: [] }
];

export const providerById = (id: ProviderId) => providers.find((provider) => provider.id === id);
