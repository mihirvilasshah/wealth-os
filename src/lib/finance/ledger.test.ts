import { describe, expect, it } from "vitest";
import { accountProjection, fxAt, periodPerformance, projectLedger } from "./ledger";
import { D } from "./returns";
import { eventSchema, type LedgerData, type LedgerEvent } from "@/features/ledger/schema";

const a = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", b = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", instrument = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
function event(seq: number, input: Partial<LedgerEvent>): LedgerEvent {
  return { ...eventSchema.parse({ accountId: a, date: "2021-01-01", externalId: `ref-${seq}`, source: "Synthetic test", ...input }),
    id: `00000000-0000-4000-8000-${String(seq).padStart(12, "0")}`, seq };
}
const base = (): LedgerData => ({
  accounts: [{ id: a, name: "Account A", platform: "Manual", currency: "INR", replacesAssetId: null }],
  instruments: [{ id: instrument, identifier: "TEST:ISIN", name: "Synthetic security", currency: "INR", categoryId: "indian-equity" }],
  prices: [{ instrumentId: instrument, date: "2022-01-01", price: "200", source: "Synthetic test" }], rates: [], events: []
});
describe("FIFO portfolio projections", () => {
  it("reconciles partial lots, trading fees, income and cash without counting purchases as contributions", () => {
    const data = base();
    data.events = [
      event(1, { kind: "deposit", amount: "2000" }), event(2, { kind: "buy", instrumentId: instrument, quantity: "4", amount: "400", fee: "4" }),
      event(3, { kind: "buy", instrumentId: instrument, quantity: "6", amount: "900", fee: "6" }),
      event(4, { kind: "sell", instrumentId: instrument, quantity: "5", amount: "1000", fee: "10", date: "2021-06-01" }),
      event(5, { kind: "dividend", instrumentId: instrument, amount: "20", fee: "2", date: "2021-07-01" }),
      event(6, { kind: "interest", amount: "10", fee: "1", date: "2021-08-01" }),
      event(7, { kind: "fee", amount: "7", date: "2021-09-01" })
    ];
    const result = projectLedger(data, "2022-01-01");
    expect(result).toMatchObject({ currentINR: "2700.00", contributedINR: "2000.00", realisedINR: "435.00", unrealisedINR: "245.00", incomeINR: "27.00", feesINR: "30.00", gainINR: "700.00" });
    expect(result.positions[0]).toMatchObject({ quantity: "5", investedINR: "755.00" });
    expect(result.cash[0].amount).toBe("1700");
    expect(result.positions[0].lots).toHaveLength(1);
    data.events.push(event(8, { kind: "split", instrumentId: instrument, quantity: "5", date: "2021-10-01" }));
    data.prices[0].price = "100";
    expect(projectLedger(data, "2022-01-01").positions[0]).toMatchObject({ quantity: "10", investedINR: "755.00", unrealisedINR: "245.00" });
  });
  it("preserves original lots and historical INR basis across Binance/CoinDCX transfers, expensing network units once", () => {
    const data = base();
    data.accounts[0] = { ...data.accounts[0], platform: "Binance", currency: "USD" };
    data.accounts.push({ id: b, name: "Account B", platform: "CoinDCX", currency: "INR", replacesAssetId: null });
    data.instruments[0].currency = "USD"; data.instruments[0].categoryId = "crypto";
    data.rates = [{ currency: "USD", date: "2021-01-01", rate: "70", source: "Fixture" }, { currency: "USD", date: "2022-01-01", rate: "80", source: "Fixture" }];
    data.events = [event(1, { kind: "deposit", amount: "200" }), event(2, { kind: "buy", instrumentId: instrument, quantity: "2", amount: "200" }),
      event(3, { kind: "transfer", instrumentId: instrument, toAccountId: b, quantity: "1", feeQuantity: "0.1", date: "2021-06-01" })];
    const result = projectLedger(data, "2022-01-01");
    expect(result).toMatchObject({ currentINR: "30400.00", contributedINR: "14000.00", realisedINR: "0.00", networkFeeBasisINR: "700.00", gainINR: "16400.00" });
    const destination = result.positions.find((p) => p.accountId === b)!;
    expect(destination).toMatchObject({ quantity: "1", investedINR: "7000.00" });
    expect(destination.lots[0]).toMatchObject({ acquired: "2021-01-01", currency: "USD", cost: "100" });
    expect(result.externalFlows).toHaveLength(1);
    expect(accountProjection(data, data.accounts[1], "2022-01-01").xirr.status).toBe("invalid");
    data.prices.push({ instrumentId: instrument, date: "2021-06-01", price: "150", source: "Fixture" });
    data.rates.push({ currency: "USD", date: "2021-06-01", rate: "75", source: "Fixture" });
    expect(accountProjection(data, data.accounts[1], "2022-01-01").xirr.status).toBe("ok");
  });
  it("does not use future/stale FX or current rates for historical costs", () => {
    const rates = [{ currency: "USD", date: "2021-01-02", rate: "70", source: "Fixture" }];
    expect(fxAt(rates, "USD", "2021-01-01")).toBeNull();
    expect(fxAt(rates, "USD", "2021-01-09")?.toString()).toBe("70");
    expect(fxAt(rates, "USD", "2021-01-10")).toBeNull();
    const data = base(); data.accounts[0].currency = "USD"; data.instruments[0].currency = "USD";
    data.rates = [{ currency: "USD", date: "2022-01-01", rate: "80", source: "Fixture" }];
    data.events = [event(1, { kind: "deposit", amount: "200" }), event(2, { kind: "buy", instrumentId: instrument, quantity: "2", amount: "200" })];
    expect(projectLedger(data, "2022-01-01")).toMatchObject({ currentINR: "32000.00", historicalCoverage: false, gainINR: null, contributedINR: null, unrealisedINR: null });
    data.prices = [];
    expect(projectLedger(data, "2022-01-01")).toMatchObject({ missing: 1, currentINR: "0.00", xirr: { status: "invalid" } });
  });
  it("keeps per-origin average costs meaningful when transferred lots have different acquisition currencies", () => {
    const data = base();
    data.accounts.push({ id: b, name: "USD account", platform: "Manual", currency: "USD", replacesAssetId: null });
    data.rates = [{ currency: "USD", date: "2021-01-01", rate: "70", source: "Fixture" }];
    data.events = [event(1, { kind: "deposit", amount: "100" }), event(2, { kind: "buy", instrumentId: instrument, quantity: "1", amount: "100" }),
      event(3, { kind: "deposit", accountId: b, amount: "2" }), event(4, { kind: "buy", accountId: b, instrumentId: instrument, quantity: "1", amount: "2" }),
      event(5, { kind: "transfer", accountId: b, toAccountId: a, instrumentId: instrument, quantity: "1", date: "2021-06-01" })];
    expect(projectLedger(data, "2022-01-01").positions[0].originalCosts).toEqual([
      { currency: "INR", cost: "100", average: "100" }, { currency: "USD", cost: "2", average: "2" }
    ]);
  });
  it("preserves decimal quantities beyond safe integers and does not round individual values before aggregation", () => {
    const data = base();
    data.prices[0].price = "0.000000000000000001";
    data.events = [event(1, { kind: "deposit", amount: "1" }), event(2, { kind: "buy", instrumentId: instrument, quantity: "9007199254740993", amount: "1" })];
    const result = projectLedger(data, "2022-01-01");
    expect(result.positions[0].quantity).toBe("9007199254740993");
    expect(result.positions[0].currentINR).toBe("0.009007199254740993");
    expect(result.currentINR).toBe("0.01");
  });
  it("distinguishes time-period returns from lifetime returns and rejects CAGR with intervening SIP funding", () => {
    const data = base(); data.prices = [{ instrumentId: instrument, date: "2021-01-01", price: "100", source: "Fixture" }, ...data.prices];
    data.events = [event(1, { kind: "deposit", amount: "100" }), event(2, { kind: "buy", instrumentId: instrument, quantity: "1", amount: "100" })];
    const period = periodPerformance(data, "2021-01-01", "2022-01-01");
    expect(period.cagr).toMatchObject({ status: "ok", rate: "1.000000000000" });
    data.events.push(event(3, { kind: "deposit", amount: "100", date: "2021-06-01" }));
    expect(periodPerformance(data, "2021-01-01", "2022-01-01")).toMatchObject({ xirr: { status: "ok" }, cagr: { status: "invalid" } });
  });
  it("rejects malformed financial strings cleanly and dependent corrections rather than manufacturing lots", () => {
    expect(eventSchema.safeParse({ accountId: a, kind: "buy", instrumentId: instrument, quantity: "not-money", amount: "5", date: "2021-01-01", externalId: "invalid", source: "Fixture" }).success).toBe(false);
    const data = base();
    data.events = [event(1, { kind: "deposit", amount: "100" }), event(2, { kind: "buy", instrumentId: instrument, quantity: "1", amount: "100" })];
    data.events.push(event(3, { kind: "void", reversesId: data.events[0].id, date: "2021-02-01" }));
    expect(() => projectLedger(data, "2022-01-01")).toThrow("cash is negative");
    expect(new D("0.1").plus("0.2").toString()).toBe("0.3");
  });
});
