import { createHmac } from "node:crypto";
import { z } from "zod";
import Decimal from "decimal.js";
import type { ProviderId } from "./providers";

const D = Decimal.clone({ precision: 48, rounding: Decimal.ROUND_HALF_EVEN });

export class AdapterError extends Error {
  constructor(public code: string, message: string) {
    super(message);
  }
}
export type Credential = { apiKey: string; secret: string; accessToken?: string };
export type Observation = { externalId: string; kind: "balance" | "holding"; sourceRef: string; payload: Record<string, string | number | boolean | null> };

const safeText = z.string().trim().min(1).max(512);
function credentials(input: Credential) {
  const key = safeText.safeParse(input.apiKey), secret = safeText.safeParse(input.secret);
  if (!key.success || !secret.success) throw new AdapterError("INVALID_CREDENTIAL", "Complete credential fields.");
  if (key.data === secret.data) throw new AdapterError("SUSPICIOUS_CREDENTIAL", "API key and secret must differ.");
  if (["password", "otp", "pin", "privatekey"].some((word) => `${key.data} ${secret.data}`.toLowerCase().includes(word))) {
    throw new AdapterError("UNSAFE_CREDENTIAL", "Reject account passwords, OTPs, PINs or private keys.");
  }
  return { apiKey: key.data, secret: secret.data };
}
function signature(secret: string, payload: string) {
  return createHmac("sha256", secret).update(payload).digest("hex");
}
async function providerFetch(url: string, init: RequestInit, timeoutMs = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { ...init, signal: controller.signal, cache: "no-store" });
    if (!response.ok) {
      if (response.status === 429) throw new AdapterError("RATE_LIMITED", "Provider rate limit.");
      if (response.status === 401 || response.status === 403) throw new AdapterError("AUTH_FAILED", "Credential rejected or insufficient read scope.");
      throw new AdapterError("PROVIDER_HTTP", `Provider returned HTTP ${response.status}.`);
    }
    return await response.json();
  } catch (error) {
    if (error instanceof AdapterError) throw error;
    if (error instanceof DOMException && error.name === "AbortError") throw new AdapterError("TIMEOUT", "Provider timed out.");
    throw new AdapterError("NETWORK_ERROR", "Provider retrieval failed.");
  } finally {
    clearTimeout(timer);
  }
}
export async function readBalanceAdapter(provider: ProviderId, input: Credential): Promise<Observation[]> {
  if (provider === "binance") {
    const c = credentials(input);
    const timestamp = Date.now();
    const query = `timestamp=${timestamp}&recvWindow=5000`;
    const signed = `${query}&signature=${signature(c.secret, query)}`;
    const body = await providerFetch(`https://api.binance.com/api/v3/account?${signed}`, {
      headers: { "X-MBX-APIKEY": c.apiKey, Accept: "application/json" }
    }) as Record<string, unknown>;
    const account = z.object({
      canTrade: z.boolean(), canWithdraw: z.boolean(), canDeposit: z.boolean(),
      accountType: z.string(), balances: z.array(z.object({ asset: z.string(), free: z.string(), locked: z.string() }))
    }).safeParse(body);
    if (!account.success) throw new AdapterError("UNEXPECTED_RESPONSE", "Binance account response was incomplete.");
    if (account.data.canTrade || account.data.canWithdraw || account.data.canDeposit) {
      throw new AdapterError("UNSAFE_KEY", "Binance account permits trading/withdrawal/deposit; create a read-only/unsigned key scope.");
    }
    return account.data.balances.filter((b) => new D(b.free).plus(b.locked).gt(0)).map((b) => ({
      externalId: `binance:${b.asset}:${new Date().toISOString().slice(0, 10)}`,
      kind: "balance" as const,
      sourceRef: "Binance signed account read",
      payload: { asset: b.asset, free: b.free, locked: b.locked, accountType: account.data.accountType }
    }));
  }
  if (provider === "coindcx") {
    const c = credentials(input);
    const payload = JSON.stringify({ timestamp: Math.floor(Date.now() / 1000) });
    const body = await providerFetch("https://api.coindcx.com/exchange/v1/users/balances", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-AUTH-APIKEY": c.apiKey, "X-AUTH-SIGNATURE": signature(c.secret, payload) },
      body: payload
    });
    const parsed = z.array(z.object({
      currency: z.union([z.string(), z.number()]).optional(),
      balance: z.union([z.string(), z.number()]).optional(),
      locked_balance: z.union([z.string(), z.number()]).optional()
    }).passthrough()).safeParse(body);
    if (!parsed.success) throw new AdapterError("UNEXPECTED_RESPONSE", "CoinDCX balance response was incomplete.");
    const date = new Date().toISOString().slice(0, 10);
    return parsed.data.flatMap((b) => {
      const currency = typeof b.currency === "string" ? b.currency : null;
      const balance = b.balance?.toString() ?? "0", locked = b.locked_balance?.toString() ?? "0";
      if (!currency || new D(balance).plus(locked).lte(0)) return [];
      return [{ externalId: `coindcx:${currency}:${date}`, kind: "balance" as const,
        sourceRef: "CoinDCX signed balance read", payload: { currency, balance, locked } }];
    });
  }
  if (provider === "zerodha") {
    const c = credentials(input), accessToken = z.string().trim().min(1).safeParse(input.accessToken);
    if (!accessToken.success) throw new AdapterError("INVALID_CREDENTIAL", "Zerodha access token is required.");
    if (c.apiKey === c.secret || accessToken.data === c.secret) throw new AdapterError("SUSPICIOUS_CREDENTIAL", "Use separate API key and access token.");
    const body = await providerFetch("https://api.kite.trade/portfolio/holdings", {
      headers: { "X-Kite-Version": "3", Authorization: `token ${c.apiKey}:${accessToken.data}`, Accept: "application/json" }
    }) as Record<string, unknown>;
    const holdings = z.object({ status: z.string(), data: z.array(z.object({
      trading_symbol: z.string(), exchange: z.string(), isin: z.string().optional(),
      quantity: z.union([z.number(), z.string()]), average_price: z.union([z.number(), z.string()])
    }).passthrough()) }).safeParse(body);
    if (!holdings.success || holdings.data.status !== "success") throw new AdapterError("UNEXPECTED_RESPONSE", "Zerodha holdings response was incomplete.");
    const date = new Date().toISOString().slice(0, 10);
    return holdings.data.data.map((h) => ({
      externalId: `zerodha:${h.isin || `${h.exchange}:${h.trading_symbol}`}:${date}`,
      kind: "holding" as const,
      sourceRef: "Zerodha holdings read",
      payload: { symbol: h.trading_symbol, exchange: h.exchange, isin: h.isin ?? null, quantity: h.quantity.toString(), averagePrice: h.average_price.toString() }
    }));
  }
  throw new AdapterError("ADAPTER_UNVERIFIED", "This provider has no live adapter without separate scope verification.");
}
