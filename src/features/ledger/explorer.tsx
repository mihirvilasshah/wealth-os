"use client";

import { useMemo, useState } from "react";
import { D, daysBetween } from "@/lib/finance/returns";
import { formatINR } from "@/lib/finance/net-worth";
import { projectLedger } from "@/lib/finance/ledger";
import type { LedgerData } from "./schema";
import { HistoryChart } from "./history-chart";

export function Explorer({ data, asOf }: { data: LedgerData; asOf: string }) {
  const [search, setSearch] = useState(""), [platform, setPlatform] = useState(""), [currency, setCurrency] = useState("");
  const [category, setCategory] = useState(""), [sort, setSort] = useState("name"), [group, setGroup] = useState("platform");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const projection = useMemo(() => projectLedger(data, asOf), [data, asOf]);
  const rows = projection.positions.filter((p) => `${p.name} ${p.identifier} ${p.platform}`.toLowerCase().includes(search.toLowerCase())
    && (!platform || p.platform === platform) && (!currency || p.currency === currency) && (!category || p.categoryId === category))
    .sort((a, b) => sort === "name" ? a.name.localeCompare(b.name) : new D(b.currentINR ?? "-1").cmp(a.currentINR ?? "-1"));
  const groups = new Map<string, typeof rows>();
  for (const row of rows) {
    const key = group === "currency" ? row.currency : group === "category" ? row.categoryId : group === "none" ? "All positions" : row.platform;
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }
  return <section className="space-y-5">
    <div className="panel grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <label>Search holdings<input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name, identifier, platform" /></label>
      <label>Platform filter<select value={platform} onChange={(e) => setPlatform(e.target.value)} aria-label="Platform filter"><option value="">All platforms</option>{[...new Set(data.accounts.map((a) => a.platform))].map((p) => <option key={p}>{p}</option>)}</select></label>
      <label>Quote currency filter<select value={currency} onChange={(e) => setCurrency(e.target.value)} aria-label="Quote currency filter"><option value="">All currencies</option>{[...new Set(data.instruments.map((i) => i.currency))].map((c) => <option key={c}>{c}</option>)}</select></label>
      <label>Asset class filter<select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Asset class filter"><option value="">All categories</option>{[...new Set(data.instruments.map((i) => i.categoryId))].map((c) => <option key={c}>{c}</option>)}</select></label>
      <label>Sort holdings<select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort holdings"><option value="name">Name</option><option value="value">INR value descending (unknown last)</option></select></label>
      <label>Group holdings<select value={group} onChange={(e) => setGroup(e.target.value)} aria-label="Group holdings"><option value="platform">Platform</option><option value="currency">Quote currency</option><option value="category">Asset class</option><option value="none">None</option></select></label>
    </div>
    {!rows.length && <div className="panel">No matching open positions. Cash and closed-position transactions remain in the ledger.</div>}
    {[...groups].map(([name, positions]) => <section key={name} className="space-y-3"><h2 className="text-xl font-semibold">{name}</h2>{positions.map((p) => <article key={p.key} className="panel space-y-4">
      <div className="flex flex-wrap justify-between gap-3"><div><h3 className="font-semibold">{p.name}</h3><p className="text-sm text-muted-foreground">{p.identifier} / {p.account} / {p.categoryId}</p></div><strong>{p.currentINR === null ? "INR value unavailable" : formatINR(p.currentINR)}</strong></div>
      <dl className="grid gap-3 text-sm sm:grid-cols-3">
        <div><dt className="text-muted-foreground">Quantity</dt><dd>{p.quantity}</dd></div>
        <div><dt className="text-muted-foreground">Remaining FIFO basis (INR)</dt><dd>{p.investedINR === null ? "Unavailable" : formatINR(p.investedINR)}</dd></div>
        <div><dt className="text-muted-foreground">Unrealised P&amp;L</dt><dd>{p.unrealisedINR === null ? "Unavailable" : formatINR(p.unrealisedINR)} / {p.returnPercent ?? "N/A"}%</dd></div>
        <div><dt className="text-muted-foreground">Price / quote currency</dt><dd>{p.price ?? "Unavailable"} {p.currency}</dd></div>
        <div><dt className="text-muted-foreground">Original quote value</dt><dd>{p.nativeValue ?? "Unavailable"} {p.currency}</dd></div>
        <div><dt className="text-muted-foreground">Observation date / source</dt><dd>{p.priceDate ?? "Unavailable"} / {p.source ?? "No quote"}</dd></div>
      </dl>
      {p.priceDate && daysBetween(p.priceDate, asOf) > 30 && <p role="status" className="text-sm">Stale price: over 30 days old. This is a stored valuation, not a current quote.</p>}
      <p className="text-sm">Original remaining costs / average per unit within each origin currency: {p.originalCosts.map((c) => `${c.currency} ${c.cost} / ${c.average}`).join("; ")}. Mixed-origin lots retain their acquisition currencies.</p>
      <details onToggle={(e) => { const open = e.currentTarget.open; setExpanded((old) => { const next = new Set(old); if (open) next.add(p.key); else next.delete(p.key); return next; }); }}><summary className="cursor-pointer py-2 text-sm font-medium text-primary">Asset details, lots and history</summary>
        <div className="space-y-4 pt-3">
          <ul className="space-y-2 text-sm">{p.lots.map((lot, index) => <li key={`${lot.origin}:${index}`}>{lot.acquired}: {lot.quantity} units / {lot.currency} {lot.cost}; INR basis {lot.costINR ?? "unavailable"}</li>)}</ul>
          <p className="text-sm">Consolidated asset XIRR: {(() => { const r = projection.instrumentReturns.find((r) => r.instrumentId === p.instrumentId)?.xirr; return r?.status === "ok" ? `${new D(r.rate).times(100).toFixed(4)}%` : r?.reason ?? "Unavailable"; })()}</p>
          {expanded.has(p.key) && <PositionHistory data={data} instrumentId={p.instrumentId} accountId={p.accountId} asOf={asOf} />}
          <ul className="space-y-2 text-sm">{data.events.filter((e) => e.instrumentId === p.instrumentId && (e.accountId === p.accountId || e.toAccountId === p.accountId) && e.date <= asOf).map((e) => <li key={e.id}>{e.date} / {e.kind} / {e.externalId} / quantity {e.quantity} / gross {data.accounts.find((a) => a.id === e.accountId)?.currency} {e.amount}</li>)}</ul>
        </div>
      </details>
    </article>)}</section>)}
  </section>;
}
function PositionHistory({ data, instrumentId, accountId, asOf }: { data: LedgerData; instrumentId: string; accountId: string; asOf: string }) {
  const dates = [...new Set(data.prices.filter((p) => p.instrumentId === instrumentId && p.date <= asOf).map((p) => p.date))].sort().slice(-60);
  const history = dates.map((date) => {
    const position = projectLedger(data, date).positions.find((p) => p.instrumentId === instrumentId && p.accountId === accountId);
    return { date, value: position?.currentINR ?? null };
  }).filter((p): p is { date: string; value: string } => p.value !== null);
  return <div className="space-y-3"><p className="text-xs text-muted-foreground">Last 60 observed price dates: position value, including contributions/disposals, not an investment-return index. Missing coverage is omitted, never zero-filled.</p><HistoryChart points={history} /><ul className="text-xs">{history.map((p) => <li key={p.date}>{p.date}: {formatINR(p.value)}</li>)}</ul></div>;
}
