import Link from "next/link";
import { ArrowRight, Database, Landmark, Scale, Wallet } from "lucide-react";
import { loadPortfolio } from "@/features/portfolio/data";
import { PortfolioForm } from "@/features/portfolio/forms";
import { AllocationChart } from "@/features/portfolio/allocation-chart";
import { formatINR, summarizeNetWorth } from "@/lib/finance/net-worth";
import { Button } from "@/components/ui/button";
import { loadLedger } from "@/features/ledger/data";
import { projectLedger } from "@/lib/finance/ledger";
import type { ManualRecord } from "@/lib/finance/net-worth";

export default async function OverviewPage() {
  const { portfolio, records, categories } = await loadPortfolio();
  const asOf = new Date().toISOString().slice(0, 10);
  const ledgerData = portfolio ? (await loadLedger(portfolio.id)).data : null;
  const ledger = ledgerData ? projectLedger(ledgerData, asOf) : null;
  const replacements = new Set(ledgerData?.accounts.map((a) => a.replacesAssetId) ?? []);
  const derived: ManualRecord[] = [
    ...(ledger?.positions.map((p) => ({
      id: p.key, name: p.name, kind: "asset" as const, categoryId: p.categoryId, sourceLabel: p.source ?? "Ledger",
      archivedAt: null, valuation: p.currentINR === null ? null : { amount: p.currentINR, effectiveOn: p.priceDate!, source: p.source!, recordedAt: "" }
    })) ?? []),
    ...(ledger?.cash.filter((c) => c.amount !== "0").map((c) => ({
      id: c.accountId, name: c.account, kind: "asset" as const, categoryId: "cash", sourceLabel: "Ledger cash",
      archivedAt: null, valuation: c.valueINR === null ? null : { amount: c.valueINR, effectiveOn: asOf, source: "Stored cash and eligible FX", recordedAt: "" }
    })) ?? [])
  ];
  const summary = summarizeNetWorth([...records.filter((r) => !replacements.has(r.id)), ...derived], asOf);
  const categoryNames = new Map(categories.map((category) => [category.id, category.label]));
  const allocation = summary.allocation.map((item) => ({ ...item, name: categoryNames.get(item.categoryId) ?? "Unclassified" }));
  return <>
    <section className="flex flex-wrap items-end justify-between gap-5">
      <div><p className="eyebrow">Wealth overview / INR</p><h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{portfolio ? portfolio.name : "A clearer view starts here."}</h1><p className="mt-3 text-sm text-muted-foreground">One private view. Your records. Transparent calculations.</p></div>
      {portfolio && <Button asChild><Link href="/assets">Manage records <ArrowRight aria-hidden="true" /></Link></Button>}
    </section>
    {!portfolio ? <section className="panel max-w-xl space-y-5"><Database className="text-primary" aria-hidden="true" /><h2 className="text-xl font-semibold">Create your first portfolio</h2><p className="text-sm text-muted-foreground">There are no holdings or demo balances. Start a private portfolio, then add your actual assets and liabilities.</p><PortfolioForm /></section> : <>
      {summary.missing > 0 && <div role="status" className="rounded-xl border border-amber-600/50 bg-amber-500/10 p-4 text-sm"><strong>Incomplete coverage:</strong> {summary.missing} of {summary.total} active records have no eligible valuation. Known subtotals below exclude them; net worth is not a complete financial position.</div>}
      {summary.stale > 0 && <p role="status" className="rounded-xl border p-4 text-sm">{summary.stale} valued records are more than 30 days old. These are stored estimates, not current market quotes.</p>}
      <section aria-label="Wealth summary" className="grid gap-5 md:grid-cols-3">
        {[
          { title: summary.missing ? "Known net worth (partial)" : "Recorded net worth", value: summary.netWorth, icon: Scale, featured: true },
          { title: summary.missing ? "Known assets (partial)" : "Recorded assets", value: summary.assets, icon: Wallet, featured: false },
          { title: summary.missing ? "Known liabilities (partial)" : "Recorded liabilities", value: summary.liabilities, icon: Landmark, featured: false }
        ].map((metric) => <article key={metric.title} className={`panel min-w-0 ${metric.featured ? "border-primary/40 bg-primary/5" : ""}`}>
          <div className="flex items-center justify-between gap-2"><h2 className="text-sm font-medium text-muted-foreground">{metric.title}</h2><metric.icon size={20} className="shrink-0 text-primary" aria-hidden="true" /></div>
          <p className="mt-5 break-words text-2xl font-semibold tracking-tight xl:text-3xl">{formatINR(metric.value)}</p>
          <p className="mt-3 text-xs text-muted-foreground">{summary.total ? "Manual values + non-overlapping ledger holdings/cash" : "No active records yet"}</p>
        </article>)}
      </section>
      <div className="grid gap-5 xl:grid-cols-[1.2fr_1fr]">
        <section className="panel min-w-0 space-y-4"><div><p className="eyebrow">Composition</p><h2 className="mt-2 text-xl font-semibold">Asset allocation</h2></div>
          {allocation.length && summary.assets !== "0.00" ? <>
            <AllocationChart items={allocation} />
            <ul className="space-y-3">{allocation.map((item) => <li key={item.categoryId} className="flex flex-wrap justify-between gap-2 border-t pt-3 text-sm"><span>{item.name}</span><span className="font-medium">{formatINR(item.amount)} / {item.percent}%</span></li>)}</ul>
          </> : <p className="py-12 text-center text-sm text-muted-foreground">Add valued assets to see their allocation.</p>}
          <p className="text-xs text-muted-foreground">Known gross assets only; liabilities excluded from allocation.</p>
        </section>
        <section className="panel space-y-5"><div><p className="eyebrow">Evidence &amp; coverage</p><h2 className="mt-2 text-xl font-semibold">Know what your numbers mean</h2></div>
          <dl className="space-y-4 text-sm">
            <div className="flex justify-between gap-4 border-b pb-3"><dt>Valued active records</dt><dd className="font-semibold">{summary.valued} / {summary.total}</dd></div>
            <div className="flex justify-between gap-4 border-b pb-3"><dt>Reporting date (UTC)</dt><dd>{asOf}</dd></div>
            <div className="flex justify-between gap-4 border-b pb-3"><dt>Oldest included valuation</dt><dd>{summary.oldestDate ?? "Not available"}</dd></div>
            <div className="flex justify-between gap-4 border-b pb-3"><dt>Source</dt><dd>Manual / user-verified</dd></div>
          </dl>
          <p className="text-sm text-muted-foreground">Values use each record&apos;s latest dated valuation, which may differ across records. Recheck older estimates before making decisions.</p>
          <div className="rounded-xl bg-muted p-4 text-sm"><strong>Returns cover the transaction ledger, not manual aggregate records.</strong><p className="mt-2 text-muted-foreground">Explore costed holdings, FIFO realised/unrealised P&amp;L, income, XIRR and dated performance where historical prices/FX exist. Manual balances alone do not establish invested capital or past returns.</p><Link className="mt-3 inline-block font-medium text-primary underline" href="/portfolio">Open portfolio explorer</Link></div>
        </section>
      </div>
    </>}
  </>;
}
