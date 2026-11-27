import Link from "next/link";
import { loadPortfolio } from "@/features/portfolio/data";
import { loadLedger } from "@/features/ledger/data";
import { AccountForm, EventForm, InstrumentForm, ObservationForm, SnapshotForm } from "@/features/ledger/forms";
import { HistoryChart } from "@/features/ledger/history-chart";
import { formatINR } from "@/lib/finance/net-worth";
import { projectLedger } from "@/lib/finance/ledger";

export default async function LedgerPage() {
  const { portfolio, records, categories } = await loadPortfolio();
  if (!portfolio) return <section className="panel"><h1>Create a portfolio first</h1><Link href="/" className="text-primary underline">Overview</Link></section>;
  const { data, snapshots } = await loadLedger(portfolio.id);
  const projection = projectLedger(data, new Date().toISOString().slice(0, 10));
  const history = new Map(snapshots.map((s) => [s.date, s]));
  return <>
    <div><p className="eyebrow">Portfolio engine / manual source data</p><h1 className="mt-3 text-3xl font-semibold">Ledger &amp; market observations</h1><p className="mt-3 text-sm text-muted-foreground">This records history; it does not place trades or connect to financial accounts.</p></div>
    <section className="panel space-y-3 text-sm"><h2 className="text-lg font-semibold">Accounting rules</h2>
      <p>Deposit actual funding before buys. Purchases move cash into securities, not new contributions. Sales use FIFO, including fees. Record SIPs as funding plus purchases, reinvested income as dividend/interest plus purchase, and withdrawals separately.</p>
      <p>Internal security transfers preserve acquisition dates/costs. Quantity is received units; network-fee units are additional source units consumed. Cash transfer requires matching currencies; FX requires actual source amount and destination receipt. A split is the signed change in units, preserving cost, not a ratio.</p>
      <p>Correct an event by voiding it, then recording the replacement with a new reference. Corrections that invalidate later cash/holdings are rejected atomically. Historical backfills are checked across the entire chronological ledger.</p>
      <p><strong>Reconciliation:</strong> select a matching manual aggregate when creating an account to archive it explicitly. Never keep a second record of the same wealth. A replaced aggregate cannot be restored while linked.</p>
    </section>
    <div className="grid gap-5 xl:grid-cols-2">
      <section className="panel space-y-5"><h2 className="text-xl font-semibold">Add account</h2><AccountForm portfolioId={portfolio.id} records={records} /><ul className="space-y-2 text-sm">{data.accounts.map((a) => <li key={a.id} className="break-words border-t pt-2">{a.name} / {a.platform} / {a.currency}<code className="mt-1 block break-all text-xs text-muted-foreground">{a.id}</code>{a.replacesAssetId && <span className="text-xs">Manual aggregate replaced; history retained.</span>}</li>)}</ul></section>
      <section className="panel space-y-5"><h2 className="text-xl font-semibold">Add canonical instrument</h2><p className="text-sm text-muted-foreground">Use the same identifier across platforms. The quote currency need not match every transaction&apos;s original currency.</p><InstrumentForm portfolioId={portfolio.id} categories={categories} /><ul className="space-y-2 text-sm">{data.instruments.map((i) => <li key={i.id} className="border-t pt-2">{i.identifier} / {i.name} / {i.currency}</li>)}</ul></section>
    </div>
    <section className="panel space-y-5"><h2 className="text-xl font-semibold">Record a dated transaction</h2>{data.accounts.length ? <EventForm portfolioId={portfolio.id} data={data} /> : <p>Create an account first.</p>}</section>
    <div className="grid gap-5 xl:grid-cols-2">
      <section className="panel space-y-5"><h2 className="text-xl font-semibold">Manual market price</h2>{data.instruments.length ? <ObservationForm portfolioId={portfolio.id} data={data} kind="price" /> : <p>Create an instrument first.</p>}</section>
      <section className="panel space-y-5"><h2 className="text-xl font-semibold">Historical FX observation</h2><p className="text-sm text-muted-foreground">INR identity is exact. Other rates use the nearest prior stored observation within 7 calendar days. Missing historical rates withhold affected returns; current rates never substitute for acquisition dates.</p><ObservationForm portfolioId={portfolio.id} data={data} kind="fx" /></section>
    </div>
    <section className="panel space-y-5"><h2 className="text-xl font-semibold">Cash balances</h2>{projection.cash.length ? <ul className="space-y-2 text-sm">{projection.cash.map((c) => <li key={c.accountId}>{c.account}: {c.currency} {c.amount} / {c.valueINR === null ? "INR value unavailable" : formatINR(c.valueINR)}</li>)}</ul> : <p>No ledger accounts.</p>}</section>
    <section className="panel space-y-5"><h2 className="text-xl font-semibold">Historical net-worth snapshots</h2><p className="text-sm text-muted-foreground">Immutable observations include non-overlapping manual assets/liabilities and ledger cash/positions. New captures on a date retain older versions. Partial snapshots are never plotted as complete history.</p><SnapshotForm portfolioId={portfolio.id} /><HistoryChart points={[...history.values()].filter((s) => !s.missing).map((s) => ({ date: s.date, value: s.netWorth }))} /><ul className="space-y-2 text-sm">{snapshots.map((s) => <li key={s.id}>{s.date}: {formatINR(s.netWorth)} {s.missing ? `(partial: ${s.missing} missing)` : "(covered)"} / recorded {s.recordedAt}</li>)}</ul></section>
    <section className="panel space-y-5"><h2 className="text-xl font-semibold">Transaction history</h2><div className="overflow-x-auto"><table className="w-full text-left text-sm"><caption className="sr-only">Immutable ledger transaction history, including corrections</caption><thead><tr>{["Date", "Reference", "Type", "Quantity", "Gross amount", "Fee", "Source"].map((h) => <th className="p-3" key={h}>{h}</th>)}</tr></thead><tbody>{data.events.map((e) => <tr key={e.id} className="border-t"><td className="p-3">{e.date}</td><td className="p-3">{e.externalId}<code className="block text-xs text-muted-foreground">{e.id}</code></td><td className="p-3">{e.kind}{data.events.some((v) => v.reversesId === e.id) ? " (voided)" : ""}</td><td className="p-3">{e.quantity}</td><td className="p-3">{data.accounts.find((a) => a.id === e.accountId)?.currency} {e.amount}</td><td className="p-3">{e.fee}</td><td className="p-3">{e.source}</td></tr>)}</tbody></table></div></section>
  </>;
}
