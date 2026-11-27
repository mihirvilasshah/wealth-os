import { describe, expect, it } from "vitest";
import { amountSchema, assetSchema, valuationSchema } from "./validation";

const base = {
  portfolioId: "11111111-1111-4111-8111-111111111111", name: "Bank balance", kind: "asset",
  categoryId: "cash", sourceLabel: "Personal record", amount: "100.10",
  effectiveOn: "2026-01-01", source: "Synthetic fixture"
};

describe("manual financial input", () => {
  it("retains decimal strings and permits an explicitly unknown opening valuation", () => {
    expect(assetSchema.parse(base).amount).toBe("100.10");
    expect(assetSchema.parse({ ...base, amount: "" }).amount).toBe("");
  });
  it("rejects ambiguous, negative, overprecise and oversized money", () => {
    for (const amount of ["1,000", "1e3", "-1", "0.001", "10000000000000000", "NaN", "Infinity"]) {
      expect(amountSchema.safeParse(amount).success, amount).toBe(false);
    }
  });
  it("requires a real date, bounded labels and a value for a valuation correction", () => {
    expect(assetSchema.safeParse({ ...base, effectiveOn: "2026-02-30" }).success).toBe(false);
    expect(assetSchema.safeParse({ ...base, effectiveOn: "9999-12-31" }).success).toBe(false);
    expect(assetSchema.safeParse({ ...base, name: " " }).success).toBe(false);
    expect(valuationSchema.safeParse({ ...base, assetId: base.portfolioId, amount: "" }).success).toBe(false);
  });
});
