import Decimal from "decimal.js";
import { D } from "@/lib/finance/returns";

export type MutualFundScheme = { id: string; amfiCode: string | null; isin: string | null; name: string; fundHouse: string; category: string; plan: string };
export type MutualFundFolio = { id: string; schemeId: string; folioNumber: string; accountLabel: string; source: string; status: string };
export type MutualFundNav = { schemeId: string; date: string; nav: string; source: string };
export type MutualFundTransaction = { id: string; folioId: string; kind: string; date: string; externalId: string; units: string; amount: string; nav: string; fee: string };

export function navAt(navs: MutualFundNav[], schemeId: string, date: string): Decimal | null {
  const nav = navs.filter((n) => n.schemeId === schemeId && n.date <= date).sort((a, b) => b.date.localeCompare(a.date))[0];
  return nav ? new D(nav.nav) : null;
}

export function projectMutualFunds(schemes: MutualFundScheme[], folios: MutualFundFolio[], navs: MutualFundNav[], transactions: MutualFundTransaction[], asOf: string) {
  let knownValue = new D(0), knownBasis = new D(0), missing = 0, unitsAll = new D(0), income = new D(0), fees = new D(0);
  const rows = folios.filter((f) => f.status === "active").map((folio) => {
    const scheme = schemes.find((s) => s.id === folio.schemeId);
    if (!scheme) throw new Error("Mutual fund scheme is missing.");
    const tx = transactions.filter((t) => t.folioId === folio.id && t.date <= asOf).sort((a, b) => a.date.localeCompare(b.date));
    const units = tx.reduce((sum, t) => sum.plus(t.units), new D(0));
    if (units.lt(0)) throw new Error("Mutual fund units cannot become negative.");
    const basis = tx.reduce((sum, t) => {
      if (["purchase", "sip", "switch_in"].includes(t.kind)) return sum.plus(new D(t.amount).plus(t.fee));
      if (t.kind === "redemption" || t.kind === "switch_out") return sum;
      return sum;
    }, new D(0));
    const nav = navAt(navs, scheme.id, asOf);
    const value = nav ? units.times(nav) : null;
    if (value === null) missing++; else knownValue = knownValue.plus(value);
    knownBasis = knownBasis.plus(basis);
    unitsAll = unitsAll.plus(units);
    income = income.plus(tx.filter((t) => t.kind === "dividend").reduce((sum, t) => sum.plus(t.amount).minus(t.fee), new D(0)));
    fees = fees.plus(tx.reduce((sum, t) => sum.plus(t.fee), new D(0)));
    return { folio, scheme, units: units.toString(), basis: basis.toFixed(2), nav: nav?.toString() ?? null,
      value: value?.toFixed(2) ?? null, unrealised: value ? value.minus(basis).toFixed(2) : null };
  });
  const currentBasis = knownBasis;
  return {
    rows, units: unitsAll.toString(), knownValue: knownValue.toFixed(2), knownBasis: currentBasis.toFixed(2),
    gain: rows.every((r) => r.value !== null) ? knownValue.minus(knownBasis).toFixed(2) : null,
    income: income.toFixed(2), fees: fees.toFixed(2), missing
  };
}
