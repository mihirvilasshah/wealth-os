import Link from "next/link";
import { loadPortfolio } from "@/features/portfolio/data";
import { loadMutualFunds } from "@/features/mutual-funds/data";
import { SchemeForm, FolioForm, NavForm, TransactionForm, DocumentForm } from "@/features/mutual-funds/forms";
import { projectMutualFunds } from "@/features/mutual-funds/engine";
import { formatINR } from "@/lib/finance/net-worth";

export default async function MutualFundsPage() {
  const { portfolio } = await loadPortfolio();
  if (!portfolio) return <section className="panel"><h1>Create a portfolio first</h1><Link href="/">Overview</Link></section>;
  const { schemes: schemeRows, folios: folioRows, navs: navRows, transactions: transactionRows, documents } = await loadMutualFunds(portfolio.id);
  const schemes = schemeRows.map((s) => ({ id:s.id, amfiCode:s.amfi_code, isin:s.isin, name:s.name, fundHouse:s.fund_house, category:s.category, plan:s.plan }));
  const folios = folioRows.map((f) => ({ id:f.id, schemeId:f.scheme_id, folioNumber:f.folio_number, accountLabel:f.account_label, source:f.source, status:f.status }));
  const navs = navRows.map((n) => ({ schemeId:n.schemeId, date:n.date, nav:n.nav, source:n.source }));
  const transactions = transactionRows.map((t) => ({ id:t.id, folioId:t.folioId, kind:t.kind, date:t.date, externalId:t.externalId, units:t.units, amount:t.amount, nav:t.nav, fee:t.fee }));
  const asOf = new Date().toISOString().slice(0,10);
  const projection = projectMutualFunds(schemes,folios,navs,transactions,asOf);
  return <>
    <div><p className="eyebrow">Mutual funds / statements</p><h1 className="mt-3 text-3xl font-semibold">Schemes, folios, NAV and documents</h1><p className="mt-3 max-w-3xl text-sm text-muted-foreground">MF Central access remains consent/partner-gated. CAMS, KFintech and CAS statements use review/manual mapping; AMFI NAV entries must be sourced observations. This phase never claims PDF/OCR extraction or live NAV retrieval.</p></div>
    <section className="panel space-y-3 text-sm"><h2 className="text-xl font-semibold">Deduplication and return rules</h2>
      <p>Schemes reconcile by AMFI code first, then ISIN. Folios reconcile by portfolio + scheme + folio number. Identical external transaction IDs are reused; conflicting content is not silently replaced.</p>
      <p>Purchase/SIP/switch-in units are positive; redemptions/switch-outs are negative. Dividends and corporate actions preserve units/cash exactly as entered. NAV is the latest stored observation on/before the as-of date; missing NAV is omitted, never zero.</p>
    </section>
    <div className="grid gap-5 xl:grid-cols-2">
      <SchemeForm portfolioId={portfolio.id} />
      {schemes.length ? <FolioForm portfolioId={portfolio.id} schemes={schemeRows} /> : <section className="panel"><p>Create a scheme first.</p></section>}
      {schemes.length ? <NavForm portfolioId={portfolio.id} schemes={schemeRows} /> : <section className="panel"><p>Add NAV after creating a scheme.</p></section>}
      {folios.length ? <TransactionForm portfolioId={portfolio.id} folios={folioRows} schemes={schemeRows} /> : <section className="panel"><p>Create a folio first.</p></section>}
    </div>
    <section className="panel space-y-4"><h2 className="text-xl font-semibold">Known mutual-fund position summary</h2>
      <p className="text-sm">{projection.missing ? `Partial coverage: ${projection.missing} active folio(s) have no NAV on/before ${asOf}.` : "All active folios have a stored NAV on/before the as-of date."}</p>
      <dl className="grid gap-4 sm:grid-cols-4 text-sm"><div><dt className="text-muted-foreground">Known units</dt><dd>{projection.units}</dd></div><div><dt className="text-muted-foreground">Known value</dt><dd>{formatINR(projection.knownValue)}</dd></div><div><dt className="text-muted-foreground">Recorded cost basis</dt><dd>{formatINR(projection.knownBasis)}</dd></div><div><dt className="text-muted-foreground">Known unrealised gain</dt><dd>{projection.gain===null?"Unavailable":formatINR(projection.gain)}</dd></div></dl>
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Scrollable mutual fund positions"><table className="w-full text-left text-sm"><caption className="sr-only">Mutual fund folio values</caption><thead><tr>{["Folio","Scheme","Units","Basis","NAV","Value","Unrealised"].map((h)=><th key={h} className="p-3">{h}</th>)}</tr></thead><tbody>{projection.rows.map((r)=><tr key={r.folio.id} className="border-t"><td className="p-3">{r.folio.folioNumber}</td><td className="p-3">{r.scheme.name}</td><td className="p-3">{r.units}</td><td className="p-3">{formatINR(r.basis)}</td><td className="p-3">{r.nav??"Unavailable"}</td><td className="p-3">{r.value===null?"Unavailable":formatINR(r.value)}</td><td className="p-3">{r.unrealised===null?"Unavailable":formatINR(r.unrealised)}</td></tr>)}</tbody></table></div>
    </section>
    <DocumentForm portfolioId={portfolio.id} />
    <section className="panel space-y-4"><h2 className="text-xl font-semibold">Private statement/document history</h2>
      {!documents.length && <p className="text-sm text-muted-foreground">No document staged.</p>}
      <ul className="space-y-3">{documents.map((d)=><li key={d.id} className="border-t pt-3 text-sm"><strong>{d.original_name}</strong><p>{d.source} / {d.mime_type} / {d.byte_size} bytes / {d.status}</p><p className="break-all text-xs text-muted-foreground">{d.extraction_method} / {d.extraction_error_code??"No extraction error"} / SHA-256 {d.sha256}</p></li>)}</ul>
    </section>
  </>;
}
