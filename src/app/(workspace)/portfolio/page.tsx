import Link from "next/link";
import { loadPortfolio } from "@/features/portfolio/data";
import { loadLedger } from "@/features/ledger/data";
import { Explorer } from "@/features/ledger/explorer";
import { dateSchema } from "@/features/portfolio/validation";
import { accountProjection, periodPerformance, projectLedger } from "@/lib/finance/ledger";
import { D, type RateResult } from "@/lib/finance/returns";
import { formatINR } from "@/lib/finance/net-worth";

const rateLabel = (rate: RateResult) => rate.status === "ok" ? `${new D(rate.rate).times(100).toFixed(4)}%` : rate.reason;
export default async function PortfolioPage({ searchParams }: { searchParams: Promise<{ asOf?: string; start?: string }> }) {
  const { portfolio } = await loadPortfolio();
  if (!portfolio) return <section className="panel"><h1>Create a portfolio first</h1><Link href="/">Overview</Link></section>;
  const params = await searchParams;
  const date = dateSchema.safeParse(params.asOf ?? new Date().toISOString().slice(0, 10));
  const start = params.start ? dateSchema.safeParse(params.start) : null;
  if (!date.success || (start && (!start.success || start.data >= date.data))) return <section className="panel" role="alert">Invalid date range. <Link href="/portfolio" className="underline">Reset filters</Link></section>;
  const { data } = await loadLedger(portfolio.id);
  const projection = projectLedger(data, date.data);
  const period = start?.success ? periodPerformance(data, start.data, date.data) : null;
  return <>
    <div><p className="eyebrow">Consolidated / platform views</p><h1 className="mt-3 text-3xl font-semibold">Portfolio explorer</h1><p className="mt-3 text-sm text-muted-foreground">Ledger investments only; manual aggregate records are not treated as costed lots. All observations are manual/imported, not live feeds.</p></div>
    <form className="panel flex flex-wrap items-end gap-4"><label>As of date<input name="asOf" type="date" defaultValue={date.data} required /></label><label>Performance start (optional)<input name="start" type="date" defaultValue={start?.success ? start.data : ""} /></label><button className="min-h-11 rounded-lg bg-primary px-4 font-medium text-primary-foreground">Apply date range</button></form>
    <section className="panel space-y-3 text-sm"><h2 className="text-xl font-semibold">Deterministic performance</h2>
      {projection.missing > 0 && <p role="status">Partial value: {projection.missing} positions/cash balances lack price or FX coverage.</p>}
      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          ["Known current value", formatINR(projection.currentINR)], ["Contributed capital (external)", projection.contributedINR],
          ["Withdrawals (external)", projection.withdrawnINR], ["Realised trading P&L (INR)", projection.realisedINR],
          ["Unrealised P&L (INR)", projection.unrealisedINR], ["Net income (INR)", projection.incomeINR],
          ["Cash fees (INR)", projection.feesINR], ["Network-fee FIFO basis expensed (INR)", projection.networkFeeBasisINR],
          ["Total gain incl. cash/income/FX (INR)", projection.gainINR], ["Gain / contributed capital (%)", projection.absolutePercent],
          ["Cost-weighted unrealised return (%)", projection.weightedUnrealisedPercent],
          ["Annualised portfolio XIRR", rateLabel(projection.xirr)],
          ...(period ? [["Period XIRR", rateLabel(period.xirr)], ["Period CAGR (only without flows)", rateLabel(period.cagr)]] : [])
        ].map(([label, value]) => <div key={label}><dt className="text-muted-foreground">{label}</dt><dd className="mt-1 break-words font-medium">{value ?? "Unavailable: incomplete coverage"}</dd></div>)}
      </dl><p className="text-xs text-muted-foreground">FIFO includes buy/sale fees. Realised trading and unrealised P&amp;L exclude separately reported income, account fees and network-fee basis. Total gain/XIRR include cash and all internal effects. No return uses AI arithmetic. Reporting is not a tax calculation.</p>
    </section>
    <section className="panel space-y-3"><h2 className="text-xl font-semibold">Account comparison</h2><ul className="space-y-3 text-sm">{data.accounts.map((a) => { const p = accountProjection(data, a, date.data); return <li key={a.id}>{p.platform} / {p.name}: {p.currentINR === null ? "Value unavailable" : formatINR(p.currentINR)}; annualised XIRR: {rateLabel(p.xirr)}</li>; })}</ul><p className="text-xs text-muted-foreground">Account returns treat internal boundary transfers at sourced transfer-date market values. Consolidated returns exclude those movements. Missing transfer valuations withhold account XIRR.</p></section>
    <Explorer data={data} asOf={date.data} />
  </>;
}
