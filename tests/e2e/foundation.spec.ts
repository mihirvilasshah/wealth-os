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
    // Only the dedicated local stack and this test's exact identities are eligible.
    execFileSync("docker", ["exec", "-i", "supabase_db_WealthOS", "psql", "-U", "postgres", "-d", "postgres", "-v", "ON_ERROR_STOP=1"], {
      input: `begin;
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
