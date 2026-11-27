import type Decimal from "decimal.js";
import { D, cagr, daysBetween, xirr, type DatedFlow } from "./returns";
import type { Account, FxRate, LedgerData, Price } from "@/features/ledger/schema";

type Lot = { quantity: Decimal; cost: Decimal; costINR: Decimal | null; currency: string; acquired: string; order: number; origin: string };
const plus = (a: Decimal | null, b: Decimal | null) => a === null || b === null ? null : a.plus(b);
const text = (value: Decimal | null, digits = 2) => value === null ? null : value.toFixed(digits);
export function fxAt(rates: FxRate[], currency: string, date: string): Decimal | null {
  if (currency === "INR") return new D(1);
  const value = rates.filter((r) => r.currency === currency && r.date <= date && daysBetween(r.date, date) <= 7).sort((a, b) => b.date.localeCompare(a.date))[0];
  return value ? new D(value.rate) : null;
}
function priceAt(prices: Price[], id: string, date: string) {
  return prices.filter((p) => p.instrumentId === id && p.date <= date).sort((a, b) => b.date.localeCompare(a.date))[0] ?? null;
}

export function projectLedger(data: LedgerData, asOf: string) {
  const accounts = new Map(data.accounts.map((a) => [a.id, a]));
  const instruments = new Map(data.instruments.map((i) => [i.id, i]));
  const cash = new Map(data.accounts.map((a) => [a.id, new D(0)]));
  const inventory = new Map<string, Lot[]>();
  const assetFlows = new Map<string, DatedFlow[]>();
  const external: DatedFlow[] = [];
  let historicalCoverage = true;
  let realised: Decimal | null = new D(0), income: Decimal | null = new D(0), fees: Decimal | null = new D(0);
  let networkCost: Decimal | null = new D(0);
  const reversed = new Set(data.events.filter((e) => e.kind === "void").map((e) => e.reversesId));
  const events = data.events.filter((e) => e.date <= asOf && e.kind !== "void" && !reversed.has(e.id)).sort((a, b) => a.date.localeCompare(b.date) || a.seq - b.seq);
  const convert = (value: Decimal, currency: string, date: string) => {
    if (value.isZero()) return new D(0);
    const rate = fxAt(data.rates, currency, date);
    return rate ? value.times(rate) : null;
  };
  const flow = (list: DatedFlow[], date: string, amount: Decimal | null) => {
    if (amount === null) historicalCoverage = false;
    else if (!amount.isZero()) list.push({ date, amount: amount.toString() });
  };
  const changeCash = (accountId: string, amount: Decimal) => {
    const next = (cash.get(accountId) ?? new D(0)).plus(amount);
    if (next.lt(0)) throw new Error("Ledger cash is negative. Review funding and event order.");
    cash.set(accountId, next);
  };
  const lotsFor = (account: string, instrument: string) => {
    const key = `${account}:${instrument}`;
    if (!inventory.has(key)) inventory.set(key, []);
    return inventory.get(key)!;
  };
  const take = (lots: Lot[], quantity: Decimal) => {
    let remaining = quantity;
    const removed: Lot[] = [];
    lots.sort((a, b) => a.acquired.localeCompare(b.acquired) || a.order - b.order);
    for (const lot of lots) {
      if (remaining.isZero()) break;
      if (lot.quantity.isZero()) continue;
      const q = D.min(remaining, lot.quantity);
      const cost = q.eq(lot.quantity) ? lot.cost : lot.cost.times(q).div(lot.quantity);
      const costINR = lot.costINR === null ? null : q.eq(lot.quantity) ? lot.costINR : lot.costINR.times(q).div(lot.quantity);
      removed.push({ ...lot, quantity: q, cost, costINR });
      lot.quantity = lot.quantity.minus(q); lot.cost = lot.cost.minus(cost);
      lot.costINR = lot.costINR === null || costINR === null ? null : lot.costINR.minus(costINR);
      remaining = remaining.minus(q);
    }
    if (!remaining.isZero()) throw new Error("Insufficient FIFO lots. Reconcile the transaction history.");
    return removed;
  };
  for (const e of events) {
    const account = accounts.get(e.accountId);
    if (!account) throw new Error("Ledger account is missing.");
    if (e.instrumentId && !instruments.has(e.instrumentId)) throw new Error("Ledger instrument is missing.");
    const amount = new D(e.amount), fee = new D(e.fee), q = new D(e.quantity);
    const cashINR = (v: Decimal) => convert(v, account.currency, e.date);
    fees = plus(fees, cashINR(fee));
    if (!assetFlows.has(e.instrumentId)) assetFlows.set(e.instrumentId, []);
    const flows = assetFlows.get(e.instrumentId)!;
    switch (e.kind) {
      case "deposit": changeCash(account.id, amount); flow(external, e.date, cashINR(amount.neg())); break;
      case "withdrawal": changeCash(account.id, amount.neg()); flow(external, e.date, cashINR(amount)); break;
      case "buy":
        changeCash(account.id, amount.plus(fee).neg());
        lotsFor(account.id, e.instrumentId).push({ quantity: q, cost: amount.plus(fee), costINR: cashINR(amount.plus(fee)), currency: account.currency, acquired: e.date, order: e.seq, origin: e.id });
        flow(flows, e.date, cashINR(amount.plus(fee).neg()));
        break;
      case "sell": {
        const sold = take(lotsFor(account.id, e.instrumentId), q);
        const basis = sold.reduce<Decimal | null>((sum, lot) => plus(sum, lot.costINR), new D(0));
        const proceeds = cashINR(amount.minus(fee));
        realised = plus(realised, proceeds === null || basis === null ? null : proceeds.minus(basis));
        changeCash(account.id, amount.minus(fee)); flow(flows, e.date, proceeds);
        break;
      }
      case "dividend": case "interest":
        changeCash(account.id, amount.minus(fee)); income = plus(income, cashINR(amount.minus(fee)));
        if (e.instrumentId) flow(flows, e.date, cashINR(amount.minus(fee)));
        break;
      case "fee": changeCash(account.id, amount.neg()); fees = plus(fees, cashINR(amount)); break;
      case "transfer": {
        const moved = take(lotsFor(account.id, e.instrumentId), q);
        const burnt = take(lotsFor(account.id, e.instrumentId), new D(e.feeQuantity));
        networkCost = plus(networkCost, burnt.reduce<Decimal | null>((sum, l) => plus(sum, l.costINR), new D(0)));
        lotsFor(e.toAccountId, e.instrumentId).push(...moved);
        changeCash(account.id, fee.neg());
        break;
      }
      case "cash_transfer": case "fx": {
        const destination = accounts.get(e.toAccountId);
        if (!destination || (e.kind === "cash_transfer" && destination.currency !== account.currency)) throw new Error("Invalid cash transfer currencies.");
        changeCash(account.id, amount.plus(fee).neg());
        changeCash(destination.id, e.kind === "fx" ? new D(e.receiveAmount) : amount);
        break;
      }
      case "split": {
        const lots = lotsFor(account.id, e.instrumentId);
        const before = lots.reduce((s, l) => s.plus(l.quantity), new D(0));
        if (before.lte(0) || before.plus(q).lte(0)) throw new Error("Invalid corporate-action unit adjustment.");
        // Allocate the final lot as the exact remainder, preserving aggregate units and cost.
        const active = lots.filter((l) => l.quantity.gt(0)); let allocated = new D(0);
        active.forEach((l, index) => {
          l.quantity = index === active.length - 1 ? before.plus(q).minus(allocated) : l.quantity.times(before.plus(q)).div(before);
          allocated = allocated.plus(l.quantity);
        });
        break;
      }
      default: throw new Error("Unexpected active ledger event.");
    }
  }
  let current = new D(0), remainingBasis: Decimal | null = new D(0), unrealised: Decimal | null = new D(0), missing = 0;
  const positions = [...inventory].flatMap(([key, lots]) => {
    const [accountId, instrumentId] = key.split(":");
    const account = accounts.get(accountId)!, instrument = instruments.get(instrumentId)!;
    const quantity = lots.reduce((s, l) => s.plus(l.quantity), new D(0));
    if (quantity.isZero()) return [];
    const basis = lots.reduce<Decimal | null>((s, l) => plus(s, l.costINR), new D(0));
    const quote = priceAt(data.prices, instrument.id, asOf), rate = fxAt(data.rates, instrument.currency, asOf);
    const nativeValue = quote ? quantity.times(quote.price) : null;
    const value = nativeValue !== null && rate !== null ? nativeValue.times(rate) : null;
    const gain = basis !== null && value !== null ? value.minus(basis) : null;
    if (value === null) missing++; else current = current.plus(value);
    remainingBasis = plus(remainingBasis, basis); unrealised = plus(unrealised, gain);
    const original = new Map<string, { cost: Decimal; quantity: Decimal }>();
    for (const lot of lots.filter((l) => l.quantity.gt(0))) {
      const previous = original.get(lot.currency) ?? { cost: new D(0), quantity: new D(0) };
      original.set(lot.currency, { cost: previous.cost.plus(lot.cost), quantity: previous.quantity.plus(lot.quantity) });
    }
    return [{
      key, accountId, instrumentId, account: account.name, platform: account.platform, name: instrument.name,
      identifier: instrument.identifier, categoryId: instrument.categoryId, currency: instrument.currency,
      quantity: quantity.toString(), investedINR: text(basis), currentINR: value?.toString() ?? null, nativeValue: nativeValue?.toString() ?? null,
      price: quote?.price ?? null, priceDate: quote?.date ?? null, source: quote?.source ?? null,
      unrealisedINR: text(gain), returnPercent: basis && basis.gt(0) && gain ? gain.div(basis).times(100).toFixed(4) : null,
      originalCosts: [...original].map(([currency, lot]) => ({ currency, cost: lot.cost.toString(), average: lot.cost.div(lot.quantity).toSignificantDigits(18).toString() })),
      lots: lots.filter((l) => l.quantity.gt(0)).map((l) => ({ acquired: l.acquired, quantity: l.quantity.toString(), cost: l.cost.toString(), currency: l.currency, costINR: text(l.costINR), origin: l.origin }))
    }];
  });
  const cashPositions = data.accounts.map((a) => {
    const balance = cash.get(a.id)!; const value = convert(balance, a.currency, asOf);
    if (value === null) missing++; else current = current.plus(value);
    return { accountId: a.id, account: a.name, currency: a.currency, amount: balance.toString(), valueINR: value?.toString() ?? null };
  });
  const contributions = external.filter((f) => new D(f.amount).lt(0)).reduce((s, f) => s.minus(f.amount), new D(0));
  const withdrawals = external.filter((f) => new D(f.amount).gt(0)).reduce((s, f) => s.plus(f.amount), new D(0));
  const gain = historicalCoverage && !missing ? current.plus(withdrawals).minus(contributions) : null;
  const performance = !historicalCoverage || missing
    ? { status: "invalid" as const, reason: "Missing valuation or historical FX coverage; returns are withheld." }
    : xirr([...external, { date: asOf, amount: current.toString() }]);
  const instrumentReturns = data.instruments.map((i) => {
    const relevant = positions.filter((p) => p.instrumentId === i.id);
    const value = relevant.reduce<Decimal | null>((s, p) => plus(s, p.currentINR === null ? null : new D(p.currentINR)), new D(0));
    return { instrumentId: i.id, xirr: !historicalCoverage || value === null ? { status: "invalid" as const, reason: "Incomplete price/FX history." }
      : xirr([...(assetFlows.get(i.id) ?? []), { date: asOf, amount: value.toString() }]) };
  });
  return {
    positions, cash: cashPositions, currentINR: current.toFixed(2), missing, historicalCoverage,
    contributedINR: historicalCoverage ? contributions.toFixed(2) : null,
    withdrawnINR: historicalCoverage ? withdrawals.toFixed(2) : null,
    gainINR: text(gain), absolutePercent: gain !== null && contributions.gt(0) ? gain.div(contributions).times(100).toFixed(4) : null,
    realisedINR: text(realised), unrealisedINR: text(unrealised), incomeINR: text(income), feesINR: text(fees),
    networkFeeBasisINR: text(networkCost),
    weightedUnrealisedPercent: remainingBasis && remainingBasis.gt(0) && unrealised !== null ? unrealised.div(remainingBasis).times(100).toFixed(4) : null,
    xirr: performance, instrumentReturns, externalFlows: external, events
  };
}

export function accountProjection(data: LedgerData, account: Account, date: string) {
  const result = projectLedger(data, date);
  const values = [...result.positions.filter((p) => p.accountId === account.id).map((p) => p.currentINR), ...result.cash.filter((p) => p.accountId === account.id).map((p) => p.valueINR)];
  const value = values.some((v) => v === null) ? null : values.reduce((s, v) => s.plus(v!), new D(0));
  const flows: DatedFlow[] = []; let covered = value !== null;
  for (const e of result.events) {
    const source = data.accounts.find((a) => a.id === e.accountId)!;
    let flow: Decimal | null = new D(0);
    if (e.accountId === account.id && ["deposit", "withdrawal"].includes(e.kind)) {
      const rate = fxAt(data.rates, source.currency, e.date);
      flow = rate ? new D(e.amount).times(rate).times(e.kind === "deposit" ? -1 : 1) : null;
    }
    if (["cash_transfer", "fx"].includes(e.kind) && [e.accountId, e.toAccountId].includes(account.id)) {
      const rate = fxAt(data.rates, account.currency, e.date), outgoing = e.accountId === account.id;
      flow = rate ? new D(outgoing || e.kind === "cash_transfer" ? e.amount : e.receiveAmount).times(rate).times(outgoing ? 1 : -1) : null;
    }
    if (e.kind === "transfer" && [e.accountId, e.toAccountId].includes(account.id)) {
      const instrument = data.instruments.find((i) => i.id === e.instrumentId)!;
      const quote = priceAt(data.prices, instrument.id, e.date), rate = fxAt(data.rates, instrument.currency, e.date);
      flow = quote && rate ? new D(e.quantity).times(quote.price).times(rate).times(e.accountId === account.id ? 1 : -1) : null;
    }
    if (flow === null) covered = false; else if (!flow.isZero()) flows.push({ date: e.date, amount: flow.toString() });
  }
  return { ...account, currentINR: text(value), xirr: covered && value !== null ? xirr([...flows, { date, amount: value.toString() }])
    : { status: "invalid" as const, reason: "Account returns need historical FX and transfer-date market values." } };
}

export function periodPerformance(data: LedgerData, start: string, end: string) {
  if (daysBetween(start, end) <= 0) throw new Error("Performance period must end after it starts.");
  const opening = projectLedger(data, start), closing = projectLedger(data, end);
  const flows = closing.externalFlows.filter((f) => f.date > start);
  const covered = !opening.missing && !closing.missing && opening.historicalCoverage && closing.historicalCoverage;
  return {
    xirr: covered ? xirr([{ date: start, amount: new D(opening.currentINR).neg().toString() }, ...flows, { date: end, amount: closing.currentINR }])
      : { status: "invalid" as const, reason: "Period valuation/FX coverage is incomplete." },
    cagr: covered && !flows.length ? cagr(opening.currentINR, closing.currentINR, start, end)
      : { status: "invalid" as const, reason: "CAGR is not appropriate with intervening external flows or missing coverage." }
  };
}
