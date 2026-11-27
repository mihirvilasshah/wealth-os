import Decimal from "decimal.js";

export const D = Decimal.clone({ precision: 128, rounding: Decimal.ROUND_HALF_EVEN });
export type DatedFlow = { date: string; amount: string };
export type RateResult = { status: "ok"; rate: string } | { status: "invalid" | "no-root" | "multiple-roots" | "limit"; reason: string };
const day = (date: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("Invalid financial date.");
  const timestamp = Date.parse(`${date}T00:00:00Z`);
  if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0, 10) !== date) throw new Error("Invalid financial date.");
  return timestamp / 86400000;
};
export const daysBetween = (start: string, end: string) => day(end) - day(start);

export function cagr(start: string, end: string, startDate: string, endDate: string): RateResult {
  const a = new D(start), b = new D(end), days = daysBetween(startDate, endDate);
  if (!a.isFinite() || !b.isFinite() || a.lte(0) || b.lte(0) || days <= 0) return { status: "invalid", reason: "CAGR requires positive endpoints and elapsed days." };
  return { status: "ok", rate: b.div(a).pow(new D(365).div(days)).minus(1).toFixed(12) };
}

class SolverLimit extends Error {}
type Term = { c: Decimal; t: Decimal };

export function xirr(flows: DatedFlow[]): RateResult {
  if (!flows.length) return { status: "invalid", reason: "Dated positive and negative cash flows are required." };
  const grouped = new Map<string, Decimal>();
  for (const flow of flows) {
    day(flow.date);
    const amount = new D(flow.amount);
    if (!amount.isFinite()) return { status: "invalid", reason: "Cash flows must be finite." };
    grouped.set(flow.date, (grouped.get(flow.date) ?? new D(0)).plus(amount));
  }
  const dates = [...grouped].filter(([, value]) => !value.isZero()).sort(([a], [b]) => a.localeCompare(b));
  if (!dates.length) return { status: "multiple-roots", reason: "Cash flows cancel on every date; no unique rate exists." };
  if (!dates.some(([, a]) => a.gt(0)) || !dates.some(([, a]) => a.lt(0)) || dates[0][0] === dates.at(-1)![0]) {
    return { status: "invalid", reason: "Opposite-sign cash flows on different dates are required." };
  }
  const terms = dates.map(([date, c]) => ({ c, t: new D(daysBetween(dates[0][0], date)).div(365) }));
  const low = new D("0.000001").ln(), high = new D("1000001").ln();
  let evaluations = 0;
  const evaluate = (values: Term[], y: Decimal) => {
    if (++evaluations > 20000) throw new SolverLimit();
    return values.reduce((sum, term) => {
      const value = term.c.times(term.t.times(y).neg().exp());
      return { value: sum.value.plus(value), magnitude: sum.magnitude.plus(value.abs()) };
    }, { value: new D(0), magnitude: new D(0) });
  };
  const isolate = (input: Term[], depth: number): Decimal[] => {
    if (depth > 64) throw new SolverLimit();
    const scale = input.reduce((s, v) => s.plus(v.c.abs()), new D(0));
    const baseTime = input[0].t;
    const values = input.map((v) => ({ c: v.c.div(scale), t: v.t.minus(baseTime) }));
    const changes = values.slice(1).filter((v, i) => v.c.isPositive() !== values[i].c.isPositive()).length;
    if (!changes) return [];
    // Factoring out the earliest exponential makes the derivative have one fewer term.
    // Its roots partition the function into monotone intervals, including tangent roots.
    const critical = changes === 1 ? [] : isolate(values.slice(1).map((v) => ({ c: v.c.times(v.t).neg(), t: v.t })), depth + 1);
    const points = [low, ...critical, high];
    const roots: Decimal[] = [];
    for (let i = 0; i < points.length; i++) {
      const evaluated = evaluate(values, points[i]), value = evaluated.value;
      if (value.abs().lte(evaluated.magnitude.times("1e-24"))) roots.push(points[i]);
      if (i === points.length - 1) continue;
      let a = points[i], b = points[i + 1], fa = value;
      const fb = evaluate(values, b).value;
      if (fa.isZero() || fb.isZero() || fa.isPositive() === fb.isPositive()) continue;
      for (let iteration = 0; iteration < 120; iteration++) {
        const mid = a.plus(b).div(2), tested = evaluate(values, mid), fm = tested.value;
        if (fm.abs().lte(tested.magnitude.times("1e-28")) || b.minus(a).abs().lt("1e-24")) { a = mid; b = mid; break; }
        if (fm.isPositive() === fa.isPositive()) { a = mid; fa = fm; } else b = mid;
      }
      roots.push(a.plus(b).div(2));
    }
    return roots.sort((a, b) => a.cmp(b)).filter((v, i, all) => !i || v.minus(all[i - 1]).abs().gt("1e-12"));
  };
  try {
    const roots = isolate(terms, 0);
    if (!roots.length) return { status: "no-root", reason: "No rate found in the disclosed -99.9999% to 100,000,000% search interval." };
    if (roots.length > 1) return { status: "multiple-roots", reason: "These cash flows have multiple valid rates; no single XIRR is reported." };
    return { status: "ok", rate: roots[0].exp().minus(1).toFixed(12) };
  } catch (error) {
    if (!(error instanceof SolverLimit)) throw error;
    return { status: "limit", reason: "The bounded solver could not certify a unique rate within its work limit." };
  }
}
