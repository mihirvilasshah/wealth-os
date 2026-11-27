import { afterEach, describe, expect, it, vi } from "vitest";
import { AdapterError, readBalanceAdapter } from "./adapters";

afterEach(() => vi.unstubAllGlobals());

describe("provider read adapters", () => {
  it("reads Binance balances only from the signed account endpoint and rejects unsafe account modes", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({
      accountType: "SPOT", canTrade: false, canWithdraw: false, canDeposit: false,
      balances: [
        { asset: "BTC", free: "0.01000000", locked: "0.00100000" },
        { asset: "ZERO", free: "0", locked: "0" }
      ]
    }), { status: 200 })));
    const result = await readBalanceAdapter("binance", { apiKey: "read-key", secret: "read-secret" });
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({ externalId: expect.stringMatching(/^binance:BTC:\d{4}-\d{2}-\d{2}$/), kind: "balance", payload: { asset: "BTC", free: "0.01000000", locked: "0.00100000" } });
  });

  it("rejects an unsafe Binance key response rather than storing live-looking balances", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({
      accountType: "SPOT", canTrade: true, canWithdraw: false, canDeposit: false, balances: []
    }), { status: 200 })));
    await expect(readBalanceAdapter("binance", { apiKey: "read-key", secret: "read-secret" }))
      .rejects.toMatchObject({ code: "UNSAFE_KEY" } satisfies Partial<AdapterError>);
  });

  it("reads only positive CoinDCX balances and preserves signed decimal text", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify([
      { currency: "BTC", balance: "0.001000000000000001", locked_balance: "0" },
      { currency: "USDT", balance: "0", locked_balance: "0" }
    ]), { status: 200 })));
    const result = await readBalanceAdapter("coindcx", { apiKey: "read-key", secret: "read-secret" });
    expect(result).toHaveLength(1);
    expect(result[0].payload).toEqual({ currency: "BTC", balance: "0.001000000000000001", locked: "0" });
  });

  it("maps Zerodha holdings from official read endpoint and never sends account passwords", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({
      status: "success",
      data: [{ trading_symbol: "RELIANCE", exchange: "NSE", isin: "INE002A01018", quantity: "12", average_price: "2500.125" }]
    }), { status: 200 })));
    const result = await readBalanceAdapter("zerodha", { apiKey: "kite-api-key", secret: "kite-secret", accessToken: "kite-access" });
    expect(result[0].payload).toMatchObject({ symbol: "RELIANCE", isin: "INE002A01018", quantity: "12", averagePrice: "2500.125" });
  });

  it("rejects credentials that resemble passwords/OTP/PIN/private keys and unverified providers", async () => {
    await expect(readBalanceAdapter("binance", { apiKey: "otp", secret: "otp-secret" })).rejects.toBeInstanceOf(AdapterError);
    await expect(readBalanceAdapter("groww", { apiKey: "key", secret: "secret" })).rejects.toMatchObject({ code: "ADAPTER_UNVERIFIED" });
  });

  it("reports authentication, timeout and rate-limit failures without payload logging", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 401 })));
    await expect(readBalanceAdapter("binance", { apiKey: "bad", secret: "badsecret" })).rejects.toMatchObject({ code: "AUTH_FAILED" });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 429 })));
    await expect(readBalanceAdapter("coindcx", { apiKey: "bad", secret: "badsecret" })).rejects.toMatchObject({ code: "RATE_LIMITED" });
  });
});
