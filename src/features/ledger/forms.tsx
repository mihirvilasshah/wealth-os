"use client";

import { useActionState, useId } from "react";
import { FormFeedback, SubmitButton } from "@/components/form-feedback";
import type { FormState } from "@/features/portfolio/validation";
import type { ManualRecord } from "@/lib/finance/net-worth";
import type { LedgerData } from "./schema";
import { captureSnapshot, createAccount, createInstrument, postEvent, saveObservation, confirmImport } from "./actions";

type Action = (state: FormState, form: FormData) => Promise<FormState>;
export function LedgerForm({ action, portfolioId, title, children }: { action: Action; portfolioId: string; title: string; children: React.ReactNode }) {
  const [state, submit] = useActionState(action, {});
  return <form action={submit} className="space-y-4">
    <input type="hidden" name="portfolioId" value={portfolioId} />
    <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    <FormFeedback state={state} /><SubmitButton>{title}</SubmitButton>
  </form>;
}
export function SelectField({ label, name, children, required = false }: { label: string; name: string; children: React.ReactNode; required?: boolean }) {
  const id = useId();
  return <div><label htmlFor={id}>{label}</label><select className="mt-2" id={id} name={name} required={required}>{children}</select></div>;
}
const Input = ({ label, name, ...props }: { label: string; name: string } & React.ComponentProps<"input">) => <label>{label}<input name={name} {...props} /></label>;
const DateField = () => <Input label="Effective date (UTC)" name="date" type="date" required max={new Date().toISOString().slice(0, 10)} defaultValue={new Date().toISOString().slice(0, 10)} />;

export function AccountForm({ portfolioId, records }: { portfolioId: string; records: ManualRecord[] }) {
  return <LedgerForm action={createAccount} portfolioId={portfolioId} title="Create ledger account">
    <Input label="Account name" name="name" required maxLength={80} />
    <Input label="Platform (manual source, not a connection)" name="platform" required maxLength={80} />
    <Input label="Cash currency (ISO code)" name="currency" defaultValue="INR" pattern="[A-Z]{3}" required />
    <SelectField label="Explicitly replace and archive a manual aggregate" name="replacesAssetId">
      <option value="">None - separate, non-overlapping assets only</option>
      {records.filter((r) => r.kind === "asset" && !r.archivedAt).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
    </SelectField>
  </LedgerForm>;
}
export function InstrumentForm({ portfolioId, categories }: { portfolioId: string; categories: { id: string; label: string; kind: string; is_investment: boolean }[] }) {
  return <LedgerForm action={createInstrument} portfolioId={portfolioId} title="Create instrument">
    <Input label="Instrument name" name="name" required maxLength={100} />
    <Input label="Canonical identifier (ISIN or exchange:symbol)" name="identifier" required maxLength={100} />
    <Input label="Market-quote currency (ISO code)" name="currency" defaultValue="INR" pattern="[A-Z]{3}" required />
    <SelectField label="Asset class" name="categoryId" required>{categories.filter((c) => c.kind === "asset" && c.is_investment).map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</SelectField>
  </LedgerForm>;
}
export function EventForm({ portfolioId, data }: { portfolioId: string; data: LedgerData }) {
  return <LedgerForm action={postEvent} portfolioId={portfolioId} title="Record transaction">
    <SelectField label="Account" name="accountId" required>{data.accounts.map((a) => <option key={a.id} value={a.id}>{a.name} / {a.currency}</option>)}</SelectField>
    <SelectField label="Transaction type" name="kind">{["deposit", "withdrawal", "buy", "sell", "dividend", "interest", "fee", "transfer", "cash_transfer", "fx", "split", "void"].map((kind) => <option key={kind}>{kind}</option>)}</SelectField>
    <DateField />
    <Input label="Unique external ID / manual reference" name="externalId" required maxLength={160} />
    <SelectField label="Instrument (only when applicable)" name="instrumentId"><option value="">Not applicable</option>{data.instruments.map((i) => <option key={i.id} value={i.id}>{i.identifier} / {i.name}</option>)}</SelectField>
    <SelectField label="Destination account (transfers/FX only)" name="toAccountId"><option value="">Not applicable</option>{data.accounts.map((a) => <option key={a.id} value={a.id}>{a.name} / {a.currency}</option>)}</SelectField>
    <Input label="Quantity / signed split unit adjustment" name="quantity" defaultValue="0" inputMode="decimal" required />
    <Input label="Gross cash amount (account currency)" name="amount" defaultValue="0" inputMode="decimal" required />
    <Input label="Cash fee (account currency)" name="fee" defaultValue="0" inputMode="decimal" required />
    <Input label="FX destination receipt (destination currency)" name="receiveAmount" defaultValue="0" inputMode="decimal" required />
    <Input label="Transfer network-fee units (same instrument)" name="feeQuantity" defaultValue="0" inputMode="decimal" required />
    <SelectField label="Original event to void (corrections only)" name="reversesId"><option value="">Not applicable</option>{data.events.filter((e) => e.kind !== "void" && !data.events.some((v) => v.reversesId === e.id)).map((e) => <option key={e.id} value={e.id}>{e.date} / {e.externalId}</option>)}</SelectField>
    <Input label="Source / statement reference" name="source" required maxLength={120} />
  </LedgerForm>;
}
export function ObservationForm({ portfolioId, data, kind }: { portfolioId: string; data: LedgerData; kind: "price" | "fx" }) {
  return <LedgerForm action={saveObservation} portfolioId={portfolioId} title={kind === "price" ? "Save dated price" : "Save historical FX"}>
    <input type="hidden" name="kind" value={kind} />
    {kind === "price" ? <>
      <SelectField label="Priced instrument" name="instrumentId" required>{data.instruments.map((i) => <option key={i.id} value={i.id}>{i.identifier} / {i.currency}</option>)}</SelectField>
      <input type="hidden" name="currency" value="" />
    </> : <><Input label="Foreign currency (not INR)" name="currency" required pattern="[A-Z]{3}" /><input type="hidden" name="instrumentId" value="" /></>}
    <Input label={kind === "price" ? "Unit price (instrument quote currency)" : "INR per one foreign currency unit"} name="value" required inputMode="decimal" />
    <DateField /><Input label="Observation source" name="source" required maxLength={120} />
  </LedgerForm>;
}
export function SnapshotForm({ portfolioId }: { portfolioId: string }) {
  return <LedgerForm action={captureSnapshot} portfolioId={portfolioId} title="Capture stored-data snapshot"><DateField /></LedgerForm>;
}
export function ConfirmImportForm({ portfolioId, jobId }: { portfolioId: string; jobId: string }) {
  return <LedgerForm action={confirmImport} portfolioId={portfolioId} title="Confirm reviewed import">
    <input type="hidden" name="jobId" value={jobId} />
    <label className="flex items-start gap-3"><input className="mt-1" type="checkbox" name="confirmed" required />I verified every row, funding, identifier, currency and duplicate decision. Save these records.</label>
  </LedgerForm>;
}
