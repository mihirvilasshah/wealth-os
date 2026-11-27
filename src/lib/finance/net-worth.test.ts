import { describe, expect, it } from "vitest";
import { formatINR, summarizeNetWorth, type ManualRecord } from "./net-worth";

const asOf = "2026-11-27";
function record(id: string, amount: string | null, kind: "asset" | "liability" = "asset", date = asOf): ManualRecord {
  return {
    id, name: id, kind, categoryId: kind === "asset" ? "cash" : "other-debt",
    sourceLabel: "Synthetic fixture", archivedAt: null,
    valuation: amount === null ? null : { amount, effectiveOn: date, source: "Test", recordedAt: `${date}T00:00:00Z` }
  };
}

describe("recorded net worth", () => {
  it("calculates precise assets less liabilities, including amounts beyond safe JS integer precision", () => {
    const result = summarizeNetWorth([record("a", "100000.10"), record("b", "25000.20"), record("c", "20000.05", "liability")], asOf);
    expect(result.netWorth).toBe("105000.25");
    expect(result.assets).toBe("125000.30");
    expect(result.liabilities).toBe("20000.05");
    expect(summarizeNetWorth([record("large", "9999999999999999.99"), record("cent", "0.01")], asOf).assets).toBe("10000000000000000.00");
  });

  it("keeps missing and future values out of known subtotals, and excludes archived records", () => {
    const archived = { ...record("archived", "900"), archivedAt: `${asOf}T00:00:00Z` };
    const result = summarizeNetWorth([record("known", "20.10"), record("missing", null), record("future", "30", "liability", "2026-12-01"), archived], asOf);
    expect(result).toMatchObject({ netWorth: "20.10", total: 3, valued: 1, missing: 2 });
  });

  it("distinguishes known zero from missing data and reports stale dates", () => {
    const result = summarizeNetWorth([record("zero", "0"), record("old", "1", "asset", "2026-10-01")], asOf);
    expect(result).toMatchObject({ missing: 0, valued: 2, stale: 1, oldestDate: "2026-10-01" });
    expect(result.allocation).toEqual([{ categoryId: "cash", amount: "1.00", percent: "100.00" }]);
  });

  it("excludes liabilities from allocation and reports negative net worth without colour semantics", () => {
    const result = summarizeNetWorth([record("cash", "1"), record("debt", "2", "liability")], asOf);
    expect(result.netWorth).toBe("-1.00");
    expect(result.allocation[0].percent).toBe("100.00");
    expect(formatINR(result.netWorth)).toBe("-\u20b91.00");
  });

  it("does not coerce stored invalid financial values into zero", () => {
    for (const amount of ["NaN", "Infinity", "-1"]) {
      expect(() => summarizeNetWorth([record("invalid", amount)], asOf)).toThrow("Invalid stored valuation.");
    }
  });

  it("formats Indian grouping without losing cents at large values", () => {
    expect(formatINR("100000.10")).toBe("\u20b91,00,000.10");
    expect(formatINR("9999999999999999.99")).toBe("\u20b99,99,99,99,99,99,99,999.99");
  });
});
