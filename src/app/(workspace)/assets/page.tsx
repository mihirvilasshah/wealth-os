import Link from "next/link";
import { loadPortfolio } from "@/features/portfolio/data";
import { ManualAssetForm, RecordEditor } from "@/features/portfolio/forms";
import { formatINR } from "@/lib/finance/net-worth";

export default async function AssetsPage() {
  const { portfolio, records, categories } = await loadPortfolio();
  if (!portfolio) return <section className="panel space-y-4"><h1 className="text-2xl font-semibold">Create a portfolio first</h1><Link href="/" className="text-primary underline">Go to overview</Link></section>;
  const categoryNames = new Map(categories.map((category) => [category.id, category.label]));
  return <>
    <div><p className="eyebrow">Your financial records</p><h1 className="mt-3 text-3xl font-semibold">Assets &amp; liabilities</h1><p className="mt-3 text-sm text-muted-foreground">Dated manual records, with source evidence and retained valuation history.</p></div>
    <section className="panel space-y-5"><h2 className="text-xl font-semibold">Add a record</h2><ManualAssetForm portfolioId={portfolio.id} categories={categories} /></section>
    <section className="space-y-4" aria-label="Stored records"><h2 className="text-xl font-semibold">Stored records ({records.length})</h2>
      {!records.length && <div className="panel text-sm text-muted-foreground">No records yet. Add an actual asset or liability above.</div>}
      {records.map((record) => <article key={record.id} className="panel" aria-label={record.name}>
        <div className="flex flex-wrap justify-between gap-4">
          <div className="min-w-0"><p className="eyebrow">{record.kind}{record.archivedAt ? " / archived" : ""}</p><h3 className="mt-2 break-words text-lg font-semibold">{record.name}</h3><p className="mt-1 break-words text-sm text-muted-foreground">{categoryNames.get(record.categoryId)} / {record.sourceLabel}</p></div>
          <div><p className="text-xl font-semibold">{record.valuation ? formatINR(record.valuation.amount) : "Value unavailable"}</p><p className="mt-1 text-xs text-muted-foreground">INR / manual {record.valuation ? `/ as of ${record.valuation.effectiveOn}` : ""}</p></div>
        </div>
        {record.valuation && <p className="mt-3 break-words text-xs text-muted-foreground">Evidence: {record.valuation.source} / recorded {new Date(record.valuation.recordedAt).toISOString()}</p>}
        <details className="mt-4"><summary className="cursor-pointer rounded-lg py-2 text-sm font-medium text-primary">Manage record</summary><RecordEditor record={record} portfolioId={portfolio.id} /></details>
      </article>)}
    </section>
  </>;
}
