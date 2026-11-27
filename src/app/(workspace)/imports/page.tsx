import Link from "next/link";
import { z } from "zod";
import { loadPortfolio } from "@/features/portfolio/data";
import { loadLedger } from "@/features/ledger/data";
import { eventSchema } from "@/features/ledger/schema";
import { ImportReview } from "@/features/imports/review";
import { ConfirmImportForm } from "@/features/ledger/forms";

export default async function ImportsPage() {
  const { portfolio } = await loadPortfolio();
  if (!portfolio) return <section className="panel"><h1>Create a portfolio first</h1><Link href="/">Overview</Link></section>;
  const { data, imports } = await loadLedger(portfolio.id);
  return <>
    <div><p className="eyebrow">Review before financial writes</p><h1 className="mt-3 text-3xl font-semibold">Transaction imports</h1></div>
    <section className="panel space-y-3 text-sm">
      <p>Normalised CSV/XLSX only: this is not a broker-specific statement, CAS, PDF or OCR parser. Create accounts/instruments in the ledger first. Preserve stable broker references; never invent a different ID just to bypass a conflict.</p>
      <p>Maximum 200 data rows / 50 columns. XLSX uses its first worksheet; formula/encrypted files are rejected. Export values-only before importing. Raw uploads are processed in memory and not retained; reviewed normalised rows remain in import history.</p>
      <p>Funding must precede purchases on the same day. Sort the source rows into the correct transaction order. Review every row, currency and duplication decision before the separate confirmation.</p>
      <a href="/imports/template" className="font-medium text-primary underline" download>Download empty CSV header template</a>
    </section>
    <ImportReview portfolioId={portfolio.id} data={data} />
    <section className="space-y-4"><h2 className="text-xl font-semibold">Stored reviews &amp; import history</h2>
      {!imports.length && <p className="panel text-sm">No stored import reviews or manual events.</p>}
      {imports.map((job) => {
        const parsed = z.array(eventSchema).safeParse(job.draft);
        if (!parsed.success) return <article className="panel" key={job.id} role="alert">Invalid stored review ({job.created_at}). It cannot be confirmed here. Stage a corrected review; no financial records were added by staging.</article>;
        const rows = parsed.data;
        return <article className="panel space-y-4" key={job.id}><h3 className="font-semibold">{job.source} / {job.status}</h3><p className="text-sm text-muted-foreground">{job.created_at} / {rows.length} reviewed / {job.imported_count} added</p>
          <details open={job.status === "review"}><summary className="cursor-pointer py-2 text-sm text-primary">Inspect stored normalised rows</summary><ul className="space-y-3 break-words text-sm">{rows.map((row, i) => <li className="border-t pt-2" key={i}><strong>{row.date} / {row.kind} / {row.externalId}</strong><p>Account: {data.accounts.find((a) => a.id === row.accountId)?.name}; instrument: {data.instruments.find((v) => v.id === row.instrumentId)?.identifier ?? "N/A"}; destination: {data.accounts.find((a) => a.id === row.toAccountId)?.name ?? "N/A"}</p><p>Quantity {row.quantity}; {data.accounts.find((a) => a.id === row.accountId)?.currency} gross {row.amount}; fee {row.fee}; received {row.receiveAmount}; network units {row.feeQuantity}; source {row.source}; correction {row.reversesId || "N/A"}</p></li>)}</ul></details>
          {job.status === "review" && <><p className="text-sm">Drafts are immutable. If anything is incorrect, leave this unconfirmed and stage a corrected review.</p><ConfirmImportForm portfolioId={portfolio.id} jobId={job.id} /></>}
        </article>;
      })}
    </section>
  </>;
}
