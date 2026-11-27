"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { parseImport, stageImport } from "@/features/ledger/actions";
import { eventSchema, type LedgerData } from "@/features/ledger/schema";
import { eventFingerprint, mappedDate, SpreadsheetError, type Grid } from "./parser";
import { FormFeedback } from "@/components/form-feedback";
import type { FormState } from "@/features/portfolio/validation";

const fields = ["externalId", "date", "kind", "accountId", "instrumentId", "toAccountId", "quantity", "amount", "fee", "receiveAmount", "feeQuantity", "reversesId"] as const;
type Field = typeof fields[number];
export function ImportReview({ portfolioId, data }: { portfolioId: string; data: LedgerData }) {
  const router = useRouter(), [pending, transition] = useTransition();
  const [grid, setGrid] = useState<Grid | null>(null), [mapping, setMapping] = useState<Partial<Record<Field, string>>>({});
  const [decisions, setDecisions] = useState<Record<number, string>>({}), [source, setSource] = useState("Reviewed spreadsheet");
  const [state, setState] = useState<FormState>({});
  const parsed = grid?.rows.map((row) => {
    const raw = Object.fromEntries(fields.map((f) => [f, mapping[f] ? row[grid.headers.indexOf(mapping[f]!)]?.trim() ?? "" : ""]));
    for (const f of ["quantity", "amount", "fee", "receiveAmount", "feeQuantity"]) if (!raw[f]) raw[f] = "0";
    for (const f of ["accountId", "toAccountId"]) raw[f] = data.accounts.find((a) => a.id === raw[f] || a.name === raw[f])?.id ?? raw[f];
    raw.instrumentId = data.instruments.find((i) => i.id === raw.instrumentId || i.identifier === raw.instrumentId.toUpperCase())?.id ?? raw.instrumentId;
    try { raw.date = mappedDate(raw.date, grid.dateSystem); }
    catch (error) { if (!(error instanceof SpreadsheetError)) throw error; return { error: error.message }; }
    const result = eventSchema.safeParse({ ...raw, source });
    return result.success ? { event: result.data } : { error: result.error.issues[0].message };
  }) ?? [];
  const seen = new Map<string, string>(data.events.map((e) => [`${e.accountId}:${e.externalId}`, eventFingerprint(e)]));
  const signatures = new Set(data.events.map(eventFingerprint));
  const reviewed = parsed.map((p, index) => {
    if (!p.event) return { ...p, skip: decisions[index] === "skip", message: p.error, ambiguous: false, conflict: false };
    const signature = eventFingerprint(p.event), key = `${p.event.accountId}:${p.event.externalId}`;
    const existing = seen.get(key), duplicate = existing === signature, conflict = existing !== undefined && !duplicate;
    const ambiguous = !duplicate && !conflict && signatures.has(signature);
    if (decisions[index] !== "skip") { seen.set(key, signature); signatures.add(signature); }
    return { ...p, skip: decisions[index] === "skip" || duplicate,
      message: conflict ? "Conflicting external ID: correct or skip." : duplicate ? "Matching stable ID already present: skipped." : ambiguous ? "Same financial contents under a different ID: explicitly keep or skip." : "New reference.",
      ambiguous, conflict };
  });
  return <section className="panel space-y-5">
    <h2 className="text-xl font-semibold">Upload, map and review</h2>
    <form action={(form) => transition(async () => {
      setState({});
      const result = await parseImport(form);
      if (result.error) { setState({ error: result.error }); return; }
      if (!result.grid) throw new Error("Import parser returned no result.");
      setGrid(result.grid); setDecisions({});
      setMapping(Object.fromEntries(fields.map((f) => [f, result.grid.headers.find((h) => h.replace(/_/g, "").toLowerCase() === f.toLowerCase()) ?? ""])));
      setState({ success: "Parsed only. No transactions have been saved. Map fields and correct the preview." });
    })} className="space-y-4">
      <label>CSV or XLSX file (maximum 2 MB)<input type="file" name="file" accept=".csv,.xlsx" required /></label>
      <button disabled={pending} className="min-h-11 rounded-lg bg-primary px-4 font-medium text-primary-foreground disabled:opacity-50">{pending ? "Working..." : "Parse file for review"}</button>
    </form>
    {grid && <>
      <label>Statement / evidence source<input value={source} onChange={(e) => setSource(e.target.value)} maxLength={120} required /></label>
      <div className="grid gap-3 sm:grid-cols-3">{fields.map((field) => <div key={field}>
        <label htmlFor={`map-${field}`}>Map {field}</label><select className="mt-2" id={`map-${field}`} value={mapping[field] ?? ""} onChange={(e) => { setMapping({ ...mapping, [field]: e.target.value }); setDecisions({}); }}>
          <option value="">Not mapped{["quantity", "amount", "fee", "receiveAmount", "feeQuantity"].includes(field) ? " (zero)" : ""}</option>{grid.headers.map((h) => <option key={h}>{h}</option>)}
        </select>
      </div>)}</div>
      <p className="text-sm text-muted-foreground">Account fields accept exact account names or IDs; instrument fields accept canonical identifiers or IDs. Dates are ISO YYYY-MM-DD or workbook-system Excel serials. Monetary cells remain decimal text: no currency symbols, grouping separators or locale inference. Unmapped numeric fields are zero and must still satisfy transaction validation.</p>
      <div className="max-h-[36rem] overflow-auto"><table className="w-full text-left text-sm"><caption className="sr-only">Editable source rows and duplicate decisions</caption><thead><tr><th className="p-2">Review</th>{grid.headers.map((h) => <th className="p-2" key={h}>{h}</th>)}</tr></thead><tbody>
        {grid.rows.map((row, index) => <tr key={index} className="border-t align-top"><td className="min-w-60 p-2"><p className="mb-2">Row {index + 1}: {reviewed[index].message}</p><select aria-label={`Decision row ${index + 1}`} value={decisions[index] ?? ""} onChange={(e) => setDecisions({ ...decisions, [index]: e.target.value })}><option value="">Review decision</option><option value="keep">Keep this distinct event</option><option value="skip">Skip this row</option></select></td>
          {row.map((cell, column) => <td key={column} className="min-w-48 p-2"><input aria-label={`Row ${index + 1} ${grid.headers[column]}`} value={cell} onChange={(e) => { setGrid({ ...grid, rows: grid.rows.map((r, i) => i === index ? r.map((v, j) => j === column ? e.target.value : v) : r) }); setDecisions({}); }} /></td>)}
        </tr>)}
      </tbody></table></div>
      <button disabled={pending} className="min-h-11 rounded-lg bg-primary px-4 font-medium text-primary-foreground disabled:opacity-50" onClick={() => transition(async () => {
        const invalid = reviewed.find((r, i) => !r.skip && (!r.event || r.conflict || (r.ambiguous && decisions[i] !== "keep")));
        if (invalid) { setState({ error: "Correct invalid/conflicting rows and decide every ambiguous duplicate, or skip those rows." }); return; }
        const rows = reviewed.flatMap((r) => !r.skip && r.event ? [r.event] : []);
        if (!rows.length) { setState({ error: "No new rows remain after duplicate/skip decisions." }); return; }
        const result = await stageImport(portfolioId, rows); setState(result);
        if (result.jobId) { setGrid(null); router.refresh(); }
      })}>Store reviewed draft (not yet confirmed)</button>
    </>}
    <FormFeedback state={state} />
  </section>;
}
