import Decimal from "decimal.js";

const Money = Decimal.clone({ precision: 128, rounding: Decimal.ROUND_HALF_EVEN });

export type Valuation = {
  amount: string;
  effectiveOn: string;
  source: string;
  recordedAt: string;
};

export type ManualRecord = {
  id: string;
  name: string;
  kind: "asset" | "liability";
  categoryId: string;
  sourceLabel: string;
  archivedAt: string | null;
  valuation: Valuation | null;
};

export function summarizeNetWorth(records: ManualRecord[], asOf: string) {
  let assets = new Money(0);
  let liabilities = new Money(0);
  let missing = 0;
  let stale = 0;
  let valued = 0;
  const allocation = new Map<string, Decimal>();
  const dates: string[] = [];
  const active = records.filter((record) => !record.archivedAt);
  for (const record of active) {
    const value = record.valuation;
    if (!value || value.effectiveOn > asOf) {
      missing++;
      continue;
    }
    const amount = new Money(value.amount);
    if (!amount.isFinite() || amount.isNegative()) throw new Error("Invalid stored valuation.");
    valued++;
    dates.push(value.effectiveOn);
    if (Date.parse(`${asOf}T00:00:00Z`) - Date.parse(`${value.effectiveOn}T00:00:00Z`) > 30 * 86400000) stale++;
    if (record.kind === "liability") liabilities = liabilities.plus(amount);
    else {
      assets = assets.plus(amount);
      allocation.set(record.categoryId, (allocation.get(record.categoryId) ?? new Money(0)).plus(amount));
    }
  }
  return {
    assets: assets.toFixed(2),
    liabilities: liabilities.toFixed(2),
    netWorth: assets.minus(liabilities).toFixed(2),
    missing, stale, valued, total: active.length,
    oldestDate: dates.sort()[0] ?? null,
    allocation: [...allocation].map(([categoryId, amount]) => ({
      categoryId,
      amount: amount.toFixed(2),
      percent: assets.isZero() ? "0.00" : amount.dividedBy(assets).times(100).toFixed(2)
    }))
  };
}

export function formatINR(amount: string) {
  const value = new Money(amount);
  if (!value.isFinite()) throw new Error("Invalid currency amount.");
  const [whole, fraction] = value.abs().toFixed(2).split(".");
  const grouped = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(BigInt(whole));
  return `${value.isNegative() ? "-" : ""}\u20b9${grouped}.${fraction}`;
}
