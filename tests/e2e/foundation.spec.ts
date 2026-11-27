import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { createClient } from "@supabase/supabase-js";
import { execFileSync } from "node:child_process";
import { createHmac, randomBytes } from "node:crypto";
import { join } from "node:path";
import { z } from "zod";
import type { Database } from "../../src/lib/supabase/database.types";

const status = z.object({
  API_URL: z.literal("http://127.0.0.1:54321"),
  PUBLISHABLE_KEY: z.string(),
  SECRET_KEY: z.string()
}).parse(JSON.parse(execFileSync(process.execPath, [
  join("node_modules", "supabase", "dist", "supabase.js"), "status", "-o", "json"
], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] })));
const admin = createClient<Database>(status.API_URL, status.SECRET_KEY, { auth: { persistSession: false } });
const userIds: string[] = [];

function totp(secret: string) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const bits = [...secret.replace(/=+$/, "").toUpperCase()].map((character) => {
    const index = alphabet.indexOf(character);
    if (index < 0) throw new Error("Invalid test TOTP secret encoding");
    return index.toString(2).padStart(5, "0");
  }).join("");
  const key = Buffer.from((bits.match(/.{8}/g) ?? []).map((byte) => parseInt(byte, 2)));
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)));
  const digest = createHmac("sha1", key).update(counter).digest();
  const offset = digest[digest.length - 1] & 15;
  return ((digest.readUInt32BE(offset) & 0x7fffffff) % 1000000).toString().padStart(6, "0");
}

test.afterAll(async () => {
  for (const id of userIds) {
    const safeId = z.uuid().parse(id);
    const { data: owned } = await admin.from("portfolios").select("id").eq("owner_id", safeId);
    for (const portfolio of owned ?? []) {
      const { data: objects } = await admin.storage.from("financial-documents").list(portfolio.id);
      if (objects?.length) {
        await admin.storage.from("financial-documents").remove(objects.map((object) => `${portfolio.id}/${object.name}`));
      }
    }
    // Only the dedicated local stack and this test's exact identities are eligible.
    execFileSync("docker", ["exec", "-i", "supabase_db_WealthOS", "psql", "-U", "postgres", "-d", "postgres", "-v", "ON_ERROR_STOP=1"], {
      input: `begin;
        delete from public.ai_usage where portfolio_id in (select id from public.portfolios where owner_id = '${safeId}');
        delete from public.ai_consent where portfolio_id in (select id from public.portfolios where owner_id = '${safeId}');
        delete from public.portfolio_alerts where portfolio_id in (select id from public.portfolios where owner_id = '${safeId}');
        delete from public.portfolio_alert_preferences where portfolio_id in (select id from public.portfolios where owner_id = '${safeId}');
        delete from public.other_asset_events where portfolio_id in (select id from public.portfolios where owner_id = '${safeId}');
        delete from public.other_asset_observations where portfolio_id in (select id from public.portfolios where owner_id = '${safeId}');
        delete from public.other_asset_positions where portfolio_id in (select id from public.portfolios where owner_id = '${safeId}');
        delete from public.property_comparables where portfolio_id in (select id from public.portfolios where owner_id = '${safeId}');
        delete from public.property_events where portfolio_id in (select id from public.portfolios where owner_id = '${safeId}');
        delete from public.property_valuations where portfolio_id in (select id from public.portfolios where owner_id = '${safeId}');
        delete from public.property_loan_observations where portfolio_id in (select id from public.portfolios where owner_id = '${safeId}');
        delete from public.property_loans where portfolio_id in (select id from public.portfolios where owner_id = '${safeId}');
        delete from public.properties where portfolio_id in (select id from public.portfolios where owner_id = '${safeId}');
        delete from public.alternative_valuations where portfolio_id in (select id from public.portfolios where owner_id = '${safeId}');
        delete from public.alternative_events where portfolio_id in (select id from public.portfolios where owner_id = '${safeId}');
        delete from public.alternative_investments where portfolio_id in (select id from public.portfolios where owner_id = '${safeId}');
        delete from public.retirement_balance_observations where portfolio_id in (select id from public.portfolios where owner_id = '${safeId}');
        delete from public.retirement_events where portfolio_id in (select id from public.portfolios where owner_id = '${safeId}');
        delete from public.retirement_accounts where portfolio_id in (select id from public.portfolios where owner_id = '${safeId}');
        delete from public.mutual_fund_documents where portfolio_id in (select id from public.portfolios where owner_id = '${safeId}');
        delete from public.mutual_fund_transactions where portfolio_id in (select id from public.portfolios where owner_id = '${safeId}');
        delete from public.mutual_fund_nav where portfolio_id in (select id from public.portfolios where owner_id = '${safeId}');
        delete from public.mutual_fund_folios where portfolio_id in (select id from public.portfolios where owner_id = '${safeId}');
        delete from public.mutual_fund_schemes where portfolio_id in (select id from public.portfolios where owner_id = '${safeId}');
        delete from public.integration_observations where portfolio_id in (select id from public.portfolios where owner_id = '${safeId}');
        delete from public.integration_sync_attempts where portfolio_id in (select id from public.portfolios where owner_id = '${safeId}');
        delete from public.integration_credentials where portfolio_id in (select id from public.portfolios where owner_id = '${safeId}');
        delete from public.integration_connections where portfolio_id in (select id from public.portfolios where owner_id = '${safeId}');
        delete from public.ledger_postings where portfolio_id in (select id from public.portfolios where owner_id = '${safeId}');
        delete from public.transactions where portfolio_id in (select id from public.portfolios where owner_id = '${safeId}');
        delete from public.import_jobs where portfolio_id in (select id from public.portfolios where owner_id = '${safeId}');
        delete from public.market_prices where portfolio_id in (select id from public.portfolios where owner_id = '${safeId}');
        delete from public.exchange_rates where portfolio_id in (select id from public.portfolios where owner_id = '${safeId}');
        delete from public.portfolio_snapshots where portfolio_id in (select id from public.portfolios where owner_id = '${safeId}');
        delete from public.instruments where portfolio_id in (select id from public.portfolios where owner_id = '${safeId}');
        delete from public.ledger_accounts where portfolio_id in (select id from public.portfolios where owner_id = '${safeId}');
        delete from public.asset_valuations where portfolio_id in (select id from public.portfolios where owner_id = '${safeId}');
        delete from public.audit_logs where portfolio_id in (select id from public.portfolios where owner_id = '${safeId}');
        delete from public.assets where portfolio_id in (select id from public.portfolios where owner_id = '${safeId}');
        delete from public.portfolio_members where portfolio_id in (select id from public.portfolios where owner_id = '${safeId}');
        delete from public.portfolios where owner_id = '${safeId}';
        delete from auth.users where id = '${safeId}';
        commit;`,
      stdio: ["pipe", "pipe", "pipe"]
    });
  }
});

test("invite, persistent records, exact totals, corrections, themes, mobile and MFA", async ({ page }) => {
  test.setTimeout(180000);
  const email = `wealthos-${randomBytes(8).toString("hex")}@example.test`;
  const password = randomBytes(24).toString("base64url");
  const invite = await admin.auth.admin.generateLink({ type: "invite", email });
  expect(invite.error).toBeNull();
  if (!invite.data.user || !invite.data.properties) throw new Error("Local invitation was not generated");
  userIds.push(invite.data.user.id);

  await page.goto("/");
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByText("Invite-only access. No public registration.")).toBeVisible();
  await page.goto(`/auth/confirm?type=invite&token_hash=${encodeURIComponent(invite.data.properties.hashed_token)}`);
  await expect(page).toHaveURL(/\/auth\/password$/);
  await page.getByLabel("New WEALTHOS password").fill(password);
  await page.getByLabel("Confirm password").fill(password);
  await page.getByRole("button", { name: "Set password", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Create your first portfolio" })).toBeVisible();
  await page.getByLabel("Portfolio name").fill("Verification portfolio");
  await page.getByRole("button", { name: "Create private portfolio" }).click();
  await expect(page.getByRole("heading", { name: "Verification portfolio" })).toBeVisible();
  await page.getByRole("link", { name: "Manage records" }).click();

  async function add(name: string, value: string, kind = "asset") {
    const form = page.locator("form").filter({ has: page.getByRole("button", { name: "Save record", exact: true }) });
    await form.getByLabel("Record type").selectOption(kind);
    await form.getByLabel("Category", { exact: true }).selectOption(kind === "asset" ? "cash" : "other-debt");
    await form.getByLabel("Name", { exact: true }).fill(name);
    await form.getByLabel("Platform or source", { exact: true }).fill("Synthetic browser fixture");
    await form.getByLabel("Value in INR").fill(value);
    await form.getByLabel("Valuation evidence").fill("Synthetic verification");
    await form.getByRole("button", { name: "Save record", exact: true }).click();
    await expect(page.getByRole("article", { name, exact: true })).toBeVisible();
  }
  await add("Bank A", "100000.10");
  await add("Bank B", "25000.20");
  await add("Debt", "20000.05", "liability");
  await page.getByRole("link", { name: "Overview", exact: true }).click();
  const netWorth = page.getByRole("article").filter({ has: page.getByRole("heading", { name: "Recorded net worth", exact: true }) });
  await expect(netWorth.getByText("\u20b91,05,000.25", { exact: true })).toBeVisible();
  await page.reload();
  await expect(netWorth.getByText("\u20b91,05,000.25", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Use dark theme", exact: true }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.getByRole("button", { name: "Use light theme", exact: true }).click();
  await expect(page.locator("html")).not.toHaveClass(/dark/);
  await page.getByRole("button", { name: "Use system theme", exact: true }).click();
  await expect.poll(() => page.evaluate(() => localStorage.getItem("theme"))).toBe("system");

  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.reload();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to main content" })).toBeFocused();
  const accessibility = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(accessibility.violations.map((violation) => ({
    id: violation.id,
    nodes: violation.nodes.map((node) => ({ target: node.target, reason: node.failureSummary }))
  }))).toEqual([]);
  await page.setViewportSize({ width: 1280, height: 800 });

  await page.getByRole("link", { name: "Assets & liabilities", exact: true }).click();
  const bank = page.getByRole("article", { name: "Bank A", exact: true });
  await bank.getByText("Manage record", { exact: true }).click();
  await bank.getByLabel("Value in INR", { exact: true }).fill("100000.11");
  await bank.getByLabel("Valuation evidence", { exact: true }).fill("Corrected synthetic fixture");
  await bank.getByRole("button", { name: "Save valuation" }).click();
  await expect(bank.getByText("\u20b91,00,000.11", { exact: true })).toBeVisible();
  await bank.getByRole("button", { name: "Archive record" }).click();
  await expect(bank.getByText("asset / archived", { exact: true })).toBeVisible();
  await bank.getByRole("button", { name: "Restore record" }).click();
  await expect(bank.getByText("asset / archived", { exact: true })).not.toBeVisible();
  await add("Unknown value", "");
  await page.getByRole("link", { name: "Overview", exact: true }).click();
  await expect(page.getByText("Incomplete coverage:", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Known net worth (partial)", exact: true })).toBeVisible();

  await page.getByRole("link", { name: "Export", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Your financial data", exact: true })).toBeVisible();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("link", { name: "Download WEALTHOS JSON export", exact: true }).click();
  const download = await downloadPromise;
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream ?? []) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  const exported = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  expect(exported.portfolio.name).toBe("Verification portfolio");
  expect(JSON.stringify(exported)).not.toContain("encryptedPayload");
  expect(JSON.stringify(exported)).not.toContain("AI_API_KEY");
  await page.getByRole("link", { name: "Security", exact: true }).click();
  await page.getByRole("button", { name: "Set up two-factor authentication" }).click();
  await expect(page.getByAltText("WEALTHOS authenticator enrollment QR code")).toBeVisible();
  await page.getByText("Enter setup key manually instead", { exact: true }).click();
  const secret = await page.locator("code").innerText();
  await page.getByLabel("WEALTHOS authenticator code").fill(totp(secret));
  await page.getByRole("button", { name: "Verify authenticator" }).click();
  await expect(page).toHaveURL("http://127.0.0.1:3000/");
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await expect(page).toHaveURL(/\/login$/);
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("WEALTHOS password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in securely" }).click();
  await expect(page).toHaveURL(/\/security$/);
  // Wait for the next code to avoid GoTrue's replay protection after enrollment.
  const previous = totp(secret);
  await expect.poll(() => totp(secret), { timeout: 35000, intervals: [1000] }).not.toBe(previous);
  await page.getByLabel("WEALTHOS authenticator code").fill(totp(secret));
  await page.getByRole("button", { name: "Verify authenticator" }).click();
  await expect(page).toHaveURL("http://127.0.0.1:3000/");
  await expect(page.getByRole("heading", { name: "Verification portfolio" })).toBeVisible();
});

test("public signup is disabled at the authentication service", async () => {
  const anonymous = createClient<Database>(status.API_URL, status.PUBLISHABLE_KEY, { auth: { persistSession: false } });
  const result = await anonymous.auth.signUp({ email: `blocked-${randomBytes(8).toString("hex")}@example.test`, password: randomBytes(24).toString("base64url") });
  expect(result.error?.code).toBe("signup_disabled");
});

test("reconciled ledger, reviewed imports, duplicate decisions, explorer and snapshots persist", async ({ page }) => {
  test.setTimeout(180000);
  const invite = await admin.auth.admin.generateLink({ type: "invite", email: `ledger-${randomBytes(8).toString("hex")}@example.test` });
  expect(invite.error).toBeNull();
  if (!invite.data.user || !invite.data.properties) throw new Error("Local invitation was not generated");
  userIds.push(invite.data.user.id);
  await page.goto(`/auth/confirm?type=invite&token_hash=${encodeURIComponent(invite.data.properties.hashed_token)}`);
  const password = randomBytes(24).toString("base64url");
  await page.getByLabel("New WEALTHOS password").fill(password);
  await page.getByLabel("Confirm password").fill(password);
  await page.getByRole("button", { name: "Set password", exact: true }).click();
  await page.getByLabel("Portfolio name").fill("Ledger verification");
  await page.getByRole("button", { name: "Create private portfolio" }).click();
  await page.getByRole("link", { name: "Manage records" }).click();
  const manual = page.locator("form").filter({ has: page.getByRole("button", { name: "Save record", exact: true }) });
  await manual.getByLabel("Category", { exact: true }).selectOption("indian-equity");
  await manual.getByLabel("Name", { exact: true }).fill("Replaced aggregate");
  await manual.getByLabel("Platform or source", { exact: true }).fill("Synthetic browser fixture");
  await manual.getByLabel("Value in INR").fill("1000");
  await manual.getByLabel("Valuation evidence").fill("Synthetic browser fixture");
  await manual.getByRole("button", { name: "Save record", exact: true }).click();
  await expect(page.getByRole("article", { name: "Replaced aggregate", exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Ledger", exact: true }).click();
  const account = page.locator("form").filter({ has: page.getByRole("button", { name: "Create ledger account", exact: true }) });
  await account.getByLabel("Account name", { exact: true }).fill("Test ledger account");
  await account.getByLabel("Platform (manual source, not a connection)").fill("Manual fixture");
  await account.getByLabel("Explicitly replace and archive a manual aggregate").selectOption({ label: "Replaced aggregate" });
  await account.getByRole("button", { name: "Create ledger account", exact: true }).click();
  await expect(account.getByText(/Manual ledger account created/)).toBeVisible();
  const security = page.locator("form").filter({ has: page.getByRole("button", { name: "Create instrument", exact: true }) });
  await security.getByLabel("Instrument name", { exact: true }).fill("Synthetic ledger security");
  await security.getByLabel("Canonical identifier (ISIN or exchange:symbol)").fill("TEST:P2");
  await security.getByLabel("Asset class", { exact: true }).selectOption("indian-equity");
  await security.getByRole("button", { name: "Create instrument", exact: true }).click();
  await expect(security.getByText(/Canonical instrument created/)).toBeVisible();
  const transaction = page.locator("form").filter({ has: page.getByRole("button", { name: "Record transaction", exact: true }) });
  async function post(kind: string, reference: string, amount: string, quantity = "0") {
    await transaction.getByLabel("Transaction type", { exact: true }).selectOption(kind);
    await transaction.getByLabel("Effective date (UTC)").fill("2021-01-01");
    await transaction.getByLabel("Unique external ID / manual reference").fill(reference);
    await transaction.getByLabel("Gross cash amount (account currency)").fill(amount);
    await transaction.getByLabel("Quantity / signed split unit adjustment").fill(quantity);
    await transaction.getByLabel("Cash fee (account currency)").fill(kind === "buy" ? "1" : "0");
    await transaction.getByLabel("Source / statement reference").fill("Synthetic browser fixture");
    await transaction.getByLabel("Instrument (only when applicable)").selectOption(kind === "buy" ? { label: "TEST:P2 / Synthetic ledger security" } : "");
    await transaction.getByRole("button", { name: "Record transaction", exact: true }).click();
    await expect(transaction.getByText(/Ledger event recorded/)).toBeVisible();
  }
  await post("deposit", "funding", "1000");
  await post("buy", "purchase", "400", "4");
  const price = page.locator("form").filter({ has: page.getByRole("button", { name: "Save dated price", exact: true }) });
  await price.getByLabel("Unit price (instrument quote currency)").fill("150");
  await price.getByLabel("Effective date (UTC)").fill("2022-01-01");
  await price.getByLabel("Observation source").fill("Synthetic browser fixture");
  await price.getByRole("button", { name: "Save dated price", exact: true }).click();
  await expect(price.getByText(/Dated, sourced observation saved/)).toBeVisible();
  const netWorth = page.getByRole("article").filter({ has: page.getByRole("heading", { name: "Recorded net worth", exact: true }) });
  await page.getByRole("link", { name: "Overview", exact: true }).click();
  await expect(netWorth.getByText("\u20b91,199.00", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Imports", exact: true }).click();
  const csv = (id: string) => `externalId,date,kind,accountId,instrumentId,quantity,amount,fee\n${id},2022-01-02,sell,Test ledger account,TEST:P2,1,160,1\nincome,2022-01-02,dividend,Test ledger account,TEST:P2,0,10,0\n`;
  async function upload(contents: string) {
    await page.getByLabel("CSV or XLSX file (maximum 2 MB)").setInputFiles({ name: "synthetic.csv", mimeType: "text/csv", buffer: Buffer.from(contents) });
    await page.getByRole("button", { name: "Parse file for review", exact: true }).click();
    await expect(page.getByLabel("Row 1 amount", { exact: true })).toBeVisible();
  }
  await upload(csv("sale"));
  await page.getByLabel("Row 1 amount", { exact: true }).fill("170");
  await page.getByRole("button", { name: "Store reviewed draft (not yet confirmed)", exact: true }).click();
  await expect(page.getByRole("button", { name: "Confirm reviewed import", exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Overview", exact: true }).click();
  await expect(netWorth.getByText("\u20b91,199.00", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Imports", exact: true }).click();
  async function confirm() {
    await page.getByRole("checkbox", { name: /I verified every row/ }).check();
    await page.getByRole("button", { name: "Confirm reviewed import", exact: true }).click();
    await expect(page.getByRole("button", { name: "Confirm reviewed import", exact: true })).toHaveCount(0);
  }
  await confirm();
  await page.getByRole("link", { name: "Overview", exact: true }).click();
  await expect(page).toHaveURL("http://127.0.0.1:3000/");
  await page.reload();
  await expect(netWorth.getByText("\u20b91,228.00", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Imports", exact: true }).click();
  await upload(csv("sale").replace(",160,1", ",170,1"));
  await page.getByRole("button", { name: "Store reviewed draft (not yet confirmed)", exact: true }).click();
  await expect(page.getByText("No new rows remain after duplicate/skip decisions.", { exact: true })).toBeVisible();
  await upload(csv("distinct-sale").replace(",160,1", ",170,1"));
  await page.getByRole("button", { name: "Store reviewed draft (not yet confirmed)", exact: true }).click();
  await expect(page.getByText(/Correct invalid\/conflicting rows/)).toBeVisible();
  await page.getByLabel("Decision row 1", { exact: true }).selectOption("keep");
  await page.getByRole("button", { name: "Store reviewed draft (not yet confirmed)", exact: true }).click();
  await expect(page.getByRole("button", { name: "Confirm reviewed import", exact: true })).toBeVisible();
  await confirm();
  await page.getByRole("link", { name: "Portfolio", exact: true }).click();
  await page.getByPlaceholder("Name, identifier, platform").fill("Synthetic ledger");
  await expect(page.getByRole("heading", { name: "Synthetic ledger security", exact: true })).toBeVisible();
  await page.getByPlaceholder("Name, identifier, platform").fill("No matching instrument");
  await expect(page.getByText(/No matching open positions/)).toBeVisible();
  await page.getByPlaceholder("Name, identifier, platform").fill("");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()).violations).toEqual([]);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.getByRole("link", { name: "Ledger", exact: true }).click();
  await page.getByRole("button", { name: "Capture stored-data snapshot", exact: true }).click();
  await expect(page.getByText(/Immutable snapshot captured/)).toBeVisible();
  await expect(page.getByText(/\u20b91,247.00 \(covered\)/)).toBeVisible();
  await page.getByRole("link", { name: "Assets & liabilities", exact: true }).click();
  const replaced = page.getByRole("article", { name: "Replaced aggregate", exact: true });
  await replaced.getByText("Manage record", { exact: true }).click();
  await replaced.getByRole("button", { name: "Restore record" }).click();
  await expect(replaced.getByText("This manual aggregate was replaced by a ledger account and cannot be restored")).toBeVisible();
});

test("integration centre distinguishes live adapters, manual/import sources and unverified providers", async ({ page }) => {
  test.setTimeout(180000);
  const email = `integrations-${randomBytes(8).toString("hex")}@example.test`;
  const password = randomBytes(24).toString("base64url");
  const invite = await admin.auth.admin.generateLink({ type: "invite", email });
  expect(invite.error).toBeNull();
  if (!invite.data.user || !invite.data.properties) throw new Error("Local invitation was not generated");
  userIds.push(invite.data.user.id);

  await page.goto(`/auth/confirm?type=invite&token_hash=${encodeURIComponent(invite.data.properties.hashed_token)}`);
  await page.getByLabel("New WEALTHOS password").fill(password);
  await page.getByLabel("Confirm password").fill(password);
  await page.getByRole("button", { name: "Set password", exact: true }).click();
  await page.getByLabel("Portfolio name").fill("Integration verification");
  await page.getByRole("button", { name: "Create private portfolio" }).click();
  await page.getByRole("link", { name: "Integrations", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Provider access and source status" })).toBeVisible();

  await page.getByLabel("Provider", { exact: true }).selectOption("vested");
  await page.getByLabel("Connection label").fill("Vested export fixture");
  await page.getByRole("radio", { name: "Import: reviewed statements/exports only." }).check();
  await page.getByRole("button", { name: "Create source record" }).click();
  await expect(page.getByText(/Connection record created/)).toBeVisible();
  await expect(page.getByText("Import source", { exact: true }).first()).toBeVisible();

  await page.getByLabel("Provider", { exact: true }).selectOption("manual");
  await page.getByLabel("Connection label").fill("Manual crypto source");
  await page.getByRole("radio", { name: "Manual: no credential or network retrieval." }).check();
  await page.getByRole("button", { name: "Create source record" }).click();
  await expect(page.getByText(/Connection record created/)).toBeVisible();

  await page.getByLabel("Provider", { exact: true }).selectOption("groww");
  await page.getByLabel("Connection label").fill("Groww verification");
  await page.getByRole("radio", { name: "API: only for a provider with a live-adapter designation." }).check();
  await page.getByRole("checkbox", { name: /I will use only read-only credentials/ }).check();
  await page.getByRole("button", { name: "Create source record" }).click();
  await expect(page.getByText("Groww verification", { exact: true })).toHaveCount(0);

  await page.getByLabel("Provider", { exact: true }).selectOption("binance");
  await page.getByLabel("Connection label").fill("Binance read only");
  await page.getByRole("radio", { name: "API: only for a provider with a live-adapter designation." }).check();
  await page.getByRole("checkbox", { name: /I will use only read-only credentials/ }).check();
  await page.getByRole("button", { name: "Create source record" }).click();
  await expect(page.getByText(/Connection record created/)).toBeVisible();
  await expect(page.getByRole("heading", { name: "Binance read only", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Encrypt & store credentials" })).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()).violations).toEqual([]);
});

test("other assets, maturity alerts and consolidated analytics persist", async ({ page }) => {
  test.setTimeout(180000);
  const email=`p7-${randomBytes(8).toString("hex")}@example.test`;
  const password=randomBytes(24).toString("base64url");
  const invite=await admin.auth.admin.generateLink({type:"invite",email});
  expect(invite.error).toBeNull();
  if(!invite.data.user||!invite.data.properties)throw new Error("Local invitation was not generated");
  userIds.push(invite.data.user.id);

  await page.goto(`/auth/confirm?type=invite&token_hash=${encodeURIComponent(invite.data.properties.hashed_token)}`);
  await page.getByLabel("New WEALTHOS password").fill(password);
  await page.getByLabel("Confirm password").fill(password);
  await page.getByRole("button",{name:"Set password",exact:true}).click();
  await page.getByLabel("Portfolio name").fill("Phase seven verification");
  await page.getByRole("button",{name:"Create private portfolio"}).click();
  await page.getByRole("link",{name:"Other assets",exact:true}).click();

  const position=page.getByRole("heading",{name:"Add other asset or fixed-income position",exact:true}).locator("..");
  await position.getByLabel("Type").selectOption("fd");
  await position.getByLabel("Name").fill("Synthetic FD");
  await position.getByLabel("Institution / issuer").fill("Synthetic Bank");
  await position.getByLabel("Principal / cost").fill("100000");
  await position.getByLabel("Interest rate (%)").fill("7");
  await position.getByLabel("Maturity date (optional)").fill("2025-01-01");
  await position.getByLabel("Source / statement").fill("Synthetic statement");
  await position.getByRole("button",{name:"Add/reconcile position"}).click();
  await expect(page.getByText(/Other asset\/banking position reconciled/)).toBeVisible();

  const observation=page.getByRole("heading",{name:"Append position value",exact:true}).locator("..");
  await observation.getByLabel("Effective date").fill("2024-01-01");
  await observation.getByLabel("Current value").fill("105000");
  await observation.getByLabel("Source / evidence").fill("Synthetic statement");
  await observation.getByRole("button",{name:"Save position value"}).click();
  await expect(page.getByText(/Dated other-asset observation saved/)).toBeVisible();

  const preferences=page.getByRole("heading",{name:"In-app alert preferences",exact:true}).locator("..");
  await preferences.getByLabel("Maturity warning days").fill("60");
  await preferences.getByRole("button",{name:"Save alert preferences"}).click();
  await expect(page.getByText(/In-app alert preferences saved/)).toBeVisible();

  await page.getByRole("link",{name:"Analytics",exact:true}).click();
  await expect(page.getByRole("heading",{name:"Allocation, growth and income",exact:true})).toBeVisible();
  await expect(page.getByText("Not set",{exact:true})).toBeVisible();
  await expect(page.getByRole("cell",{name:"Other assets",exact:true}).first()).toBeVisible();

  await page.setViewportSize({width:390,height:844});
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
  expect((await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21aa"]).analyze()).violations).toEqual([]);
});

test("real-estate property, loan, valuation, rent and comparable records persist", async ({ page }) => {
  test.setTimeout(180000);
  const email=`re-${randomBytes(8).toString("hex")}@example.test`;
  const password=randomBytes(24).toString("base64url");
  const invite=await admin.auth.admin.generateLink({type:"invite",email});
  expect(invite.error).toBeNull();
  if(!invite.data.user||!invite.data.properties)throw new Error("Local invitation was not generated");
  userIds.push(invite.data.user.id);

  await page.goto(`/auth/confirm?type=invite&token_hash=${encodeURIComponent(invite.data.properties.hashed_token)}`);
  await page.getByLabel("New WEALTHOS password").fill(password);
  await page.getByLabel("Confirm password").fill(password);
  await page.getByRole("button",{name:"Set password",exact:true}).click();
  await page.getByLabel("Portfolio name").fill("Real estate verification");
  await page.getByRole("button",{name:"Create private portfolio"}).click();
  await page.getByRole("link",{name:"Real estate",exact:true}).click();

  const property=page.getByRole("heading",{name:"Add property",exact:true}).locator("..");
  await property.getByLabel("Type").selectOption("apartment");
  await property.getByLabel("Name").fill("Synthetic Home");
  await property.getByLabel("Address").fill("1 Test Road");
  await property.getByLabel("City").fill("Pune");
  await property.getByLabel("State").fill("MH");
  await property.getByLabel("Area",{exact:true}).fill("1000");
  await property.getByLabel("Area unit").selectOption("sqft");
  await property.getByLabel("Acquisition cost (INR)").fill("5000000");
  await property.getByLabel("Source / evidence").fill("Synthetic deed");
  await property.getByRole("button",{name:"Add/reconcile property"}).click();
  await expect(page.getByText(/Property reconciled/)).toBeVisible();

  const loan=page.getByRole("heading",{name:"Add property loan",exact:true}).locator("..");
  await loan.getByLabel("Lender").fill("Synthetic Bank");
  await loan.getByLabel("Account/loan identifier").fill("L-P6");
  await loan.getByLabel("Original principal").fill("5000000");
  await loan.getByLabel("Current outstanding").fill("3900000");
  await loan.getByLabel("Interest rate (%)").fill("8.5");
  await loan.getByLabel("EMI (optional)").fill("40000");
  await loan.getByLabel("Source / statement").fill("Synthetic statement");
  await loan.getByRole("button",{name:"Save property loan"}).click();
  await expect(page.getByText(/Property loan saved/)).toBeVisible();

  const valuation=page.getByRole("heading",{name:"Append property valuation",exact:true}).locator("..");
  await valuation.getByLabel("Effective date").fill("2024-04-01");
  await valuation.getByLabel("Gross value (INR)").fill("10000000");
  await valuation.getByLabel("Valuation basis").selectOption("manual");
  await valuation.getByLabel("Evidence / source").fill("Synthetic valuation");
  await valuation.getByRole("button",{name:"Save property valuation"}).click();
  await expect(page.getByText(/Append-only property valuation saved/)).toBeVisible();

  const rent=page.getByRole("heading",{name:"Record property cash flow",exact:true}).locator("..");
  await rent.getByLabel("Event").selectOption("rent");
  await rent.getByLabel("Date").fill("2024-04-02");
  await rent.getByLabel("External/reference ID").fill("P6-RENT-1");
  await rent.getByLabel("Amount").fill("30000");
  await rent.getByLabel("Fee",{exact:true}).fill("0");
  await rent.getByLabel("Source / statement").fill("Synthetic receipt");
  await rent.getByRole("button",{name:"Save property event"}).click();
  await expect(page.getByText(/Property event saved/)).toBeVisible();

  const comparable=page.getByRole("heading",{name:"Add sourced comparable",exact:true}).locator("..");
  await comparable.getByLabel("Comparable name").fill("Nearby home");
  await comparable.getByLabel("Address").fill("Nearby road");
  await comparable.getByLabel("Comparable area").fill("1000");
  await comparable.getByLabel("Area unit").selectOption("sqft");
  await comparable.getByLabel("Evidence type").selectOption("transacted");
  await comparable.getByLabel("Total price (INR)").fill("10000000");
  await comparable.getByLabel("Transaction/evidence date").fill("2024-01-01");
  await comparable.getByLabel("Authorised source").fill("Synthetic licensed record");
  await comparable.getByRole("button",{name:"Add comparable"}).click();
  await expect(page.getByText(/Sourced comparable evidence added/)).toBeVisible();

  await page.reload();
  await expect(page.getByRole("heading",{name:"Property, loans and comparable evidence",exact:true})).toBeVisible();
  await page.setViewportSize({width:390,height:844});
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
  expect((await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21aa"]).analyze()).violations).toEqual([]);
});

test("alternatives and retirement records persist with sourced valuations and missing-data boundaries", async ({ page }) => {
  test.setTimeout(180000);
  const email = `p5-${randomBytes(8).toString("hex")}@example.test`;
  const password = randomBytes(24).toString("base64url");
  const invite = await admin.auth.admin.generateLink({ type:"invite", email });
  expect(invite.error).toBeNull();
  if (!invite.data.user || !invite.data.properties) throw new Error("Local invitation was not generated");
  userIds.push(invite.data.user.id);

  await page.goto(`/auth/confirm?type=invite&token_hash=${encodeURIComponent(invite.data.properties.hashed_token)}`);
  await page.getByLabel("New WEALTHOS password").fill(password);
  await page.getByLabel("Confirm password").fill(password);
  await page.getByRole("button",{name:"Set password",exact:true}).click();
  await page.getByLabel("Portfolio name").fill("Alternatives and retirement verification");
  await page.getByRole("button",{name:"Create private portfolio"}).click();
  await page.getByRole("link",{name:"Alternatives",exact:true}).click();

  const alternative=page.getByRole("heading",{name:"Add alternative investment",exact:true}).locator("..");
  await alternative.getByLabel("Type").selectOption("aif");
  await alternative.getByLabel("Name").fill("Synthetic AIF");
  await alternative.getByLabel("Issuer / manager").fill("Synthetic Manager");
  await alternative.getByLabel("Original currency").fill("INR");
  await alternative.getByLabel("Committed capital").fill("1000");
  await alternative.getByLabel("Source / statement").fill("Synthetic statement");
  await alternative.getByRole("button",{name:"Add/reconcile alternative"}).click();
  await expect(page.getByText(/Alternative investment reconciled/)).toBeVisible();

  const event=page.getByRole("heading",{name:"Record contribution or distribution",exact:true}).locator("..");
  await event.getByLabel("Event").selectOption("capital_call");
  await event.getByLabel("Date").fill("2024-01-01");
  await event.getByLabel("External/reference ID").fill("P5-CALL-1");
  await event.getByLabel("Amount").fill("100");
  await event.getByLabel("Fee", { exact:true }).fill("2");
  await event.getByLabel("Source / statement").fill("Synthetic statement");
  await event.getByRole("button",{name:"Save alternative event"}).click();
  await expect(page.getByText(/Alternative event saved/)).toBeVisible();

  const valuation=page.getByRole("heading",{name:"Append alternative valuation",exact:true}).locator("..");
  await valuation.getByLabel("Effective date").fill("2024-04-01");
  await valuation.getByLabel("Fair value").fill("950");
  await valuation.getByLabel("Evidence / source").fill("Synthetic valuation report");
  await valuation.getByRole("button",{name:"Save valuation"}).click();
  await expect(page.getByText(/Append-only alternative valuation saved/)).toBeVisible();

  const retirement=page.getByRole("heading",{name:"Add retirement account",exact:true}).locator("..");
  await retirement.getByLabel("Type").selectOption("epf");
  await retirement.getByLabel("Name").fill("Synthetic EPF");
  await retirement.getByLabel("UAN/PRAN/PPF/account identifier").fill("UAN-P5");
  await retirement.getByLabel("Institution").fill("EPFO");
  await retirement.getByLabel("Source").fill("Synthetic passbook");
  await retirement.getByRole("button",{name:"Add/reconcile retirement account"}).click();
  await expect(page.getByText(/Retirement account reconciled/)).toBeVisible();

  const retirementEvent=page.getByRole("heading",{name:"Record retirement contribution or distribution",exact:true}).locator("..");
  await retirementEvent.getByLabel("Event").selectOption("employee_contribution");
  await retirementEvent.getByLabel("Date").fill("2024-01-01");
  await retirementEvent.getByLabel("External/reference ID").fill("P5-EPF-1");
  await retirementEvent.getByLabel("Amount").fill("100");
  await retirementEvent.getByLabel("Fee", { exact:true }).fill("0");
  await retirementEvent.getByLabel("Source").fill("Synthetic passbook");
  await retirementEvent.getByRole("button",{name:"Save retirement event"}).click();
  await expect(page.getByText(/Retirement event saved/)).toBeVisible();

  const balance=page.getByRole("heading",{name:"Append retirement balance",exact:true}).locator("..");
  await balance.getByLabel("Effective date").fill("2024-04-01");
  await balance.getByLabel("Balance").fill("190");
  await balance.getByLabel("Statement/source").fill("Synthetic passbook");
  await balance.getByRole("button",{name:"Save retirement balance"}).click();
  await expect(page.getByText(/Dated retirement balance observation saved/)).toBeVisible();

  await page.reload();
  await expect(page.getByRole("heading",{name:"Alternatives and retirement",exact:true}).or(page.getByRole("heading",{name:"Private investments and retirement accounts",exact:true}))).toBeVisible();
  await page.setViewportSize({width:390,height:844});
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
  expect((await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21aa"]).analyze()).violations).toEqual([]);
});

test("mutual-fund schemes, folios, NAV, transactions and document staging persist", async ({ page }) => {
  test.setTimeout(180000);
  const email = `mf-${randomBytes(8).toString("hex")}@example.test`;
  const password = randomBytes(24).toString("base64url");
  const invite = await admin.auth.admin.generateLink({ type: "invite", email });
  expect(invite.error).toBeNull();
  if (!invite.data.user || !invite.data.properties) throw new Error("Local invitation was not generated");
  userIds.push(invite.data.user.id);

  await page.goto(`/auth/confirm?type=invite&token_hash=${encodeURIComponent(invite.data.properties.hashed_token)}`);
  await page.getByLabel("New WEALTHOS password").fill(password);
  await page.getByLabel("Confirm password").fill(password);
  await page.getByRole("button", { name: "Set password", exact: true }).click();
  await page.getByLabel("Portfolio name").fill("Mutual fund verification");
  await page.getByRole("button", { name: "Create private portfolio" }).click();
  await page.getByRole("link", { name: "Mutual funds", exact: true }).click();

  const scheme = page.getByRole("heading", { name: "Add or reconcile mutual-fund scheme", exact: true }).locator("..");
  await scheme.getByLabel("Source").selectOption("manual");
  await scheme.getByLabel("AMFI scheme code").fill("12345");
  await scheme.getByLabel("Scheme name").fill("Synthetic MF Scheme");
  await scheme.getByLabel("Fund house").fill("Synthetic AMC");
  await scheme.getByLabel("Category").fill("Equity");
  await scheme.getByRole("button", { name: "Add/reconcile scheme" }).click();
  await expect(page.getByText(/Mutual fund scheme reconciled/)).toBeVisible();

  const folio = page.getByRole("heading", { name: "Add or reconcile folio", exact: true }).locator("..");
  await folio.getByLabel("Folio number").fill("F-TEST-1");
  await folio.getByLabel("Account/platform label").fill("CAMS");
  await folio.getByLabel("Statement source").fill("Synthetic statement");
  await folio.getByRole("button", { name: "Add/reconcile folio" }).click();
  await expect(page.getByText(/Folio reconciled/)).toBeVisible();

  const nav = page.getByRole("heading", { name: "Add sourced NAV", exact: true }).locator("..");
  await nav.getByLabel("Effective date").fill("2024-01-01");
  await nav.getByLabel("NAV per unit (INR)").fill("20.123456789");
  await nav.getByLabel("Source / URL / statement reference").fill("AMFI synthetic fixture");
  await nav.getByRole("button", { name: "Save NAV observation" }).click();
  await expect(page.getByText(/Dated NAV observation saved/)).toBeVisible();

  const transaction = page.getByRole("heading", { name: "Record mutual-fund transaction", exact: true }).locator("..");
  await transaction.getByLabel("Kind").selectOption("sip");
  await transaction.getByLabel("Transaction date").fill("2024-01-01");
  await transaction.getByLabel("Stable external/reference ID").fill("MF-SIP-1");
  await transaction.getByLabel("Units (negative for redemptions/switch-outs)").fill("5");
  await transaction.getByLabel("Gross amount (INR)").fill("100");
  await transaction.getByLabel("NAV per unit (INR)").fill("20");
  await transaction.getByLabel("Source / statement reference").fill("CAMS synthetic fixture");
  await transaction.getByRole("button", { name: "Save transaction" }).click();
  await expect(page.getByText(/Mutual-fund transaction saved/)).toBeVisible();
  await expect(page.getByText("5", { exact: true }).first()).toBeVisible();

  const documentForm = page.getByRole("heading", { name: "Stage a private statement/document", exact: true }).locator("..");
  await documentForm.getByLabel("Source").fill("Synthetic CAS");
  await documentForm.getByLabel("Document (PDF, CSV, XLSX, JPEG or PNG; 10 MB)").setInputFiles({
    name: "synthetic.csv", mimeType: "text/csv", buffer: Buffer.from("folio,units,amount\nF-TEST-1,5,100\n")
  });
  await documentForm.getByRole("button", { name: "Upload for review" }).click();
  await expect(page.getByText(/parsed into a bounded preview/)).toBeVisible();
  await expect(page.getByText("synthetic.csv", { exact: true }).first()).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()).violations).toEqual([]);
});

test("AI assistant stays off and refuses prompts without consent or server configuration", async ({ page }) => {
  test.setTimeout(180000);
  const email=`ai-${randomBytes(8).toString("hex")}@example.test`;
  const password=randomBytes(24).toString("base64url");
  const invite=await admin.auth.admin.generateLink({type:"invite",email});
  expect(invite.error).toBeNull();
  if(!invite.data.user||!invite.data.properties)throw new Error("Local invitation was not generated");
  userIds.push(invite.data.user.id);
  await page.goto(`/auth/confirm?type=invite&token_hash=${encodeURIComponent(invite.data.properties.hashed_token)}`);
  await page.getByLabel("New WEALTHOS password").fill(password);
  await page.getByLabel("Confirm password").fill(password);
  await page.getByRole("button",{name:"Set password",exact:true}).click();
  await page.getByLabel("Portfolio name").fill("AI verification");
  await page.getByRole("button",{name:"Create private portfolio"}).click();
  await page.getByRole("link",{name:"AI assistant",exact:true}).click();
  await expect(page.getByRole("heading",{name:"AI context assistant",exact:true})).toBeVisible();
  await expect(page.getByText(/AI is off or server configuration is incomplete/)).toBeVisible();
  await expect(page.getByRole("button",{name:"Send bounded prompt"})).toHaveCount(0);
  await page.setViewportSize({width:390,height:844});
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
  expect((await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21aa"]).analyze()).violations).toEqual([]);
});
