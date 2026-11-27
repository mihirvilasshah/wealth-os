"use client";

import { useActionState } from "react";
import { createMutualFundFolio, createMutualFundScheme, addMutualFundNav, recordMutualFundTransaction, stageMutualFundDocument } from "./actions";
import { FormFeedback, SubmitButton } from "@/components/form-feedback";
import type { MutualFundFolioRow, MutualFundSchemeRow } from "./data";

export function SchemeForm({ portfolioId }: { portfolioId: string }) {
  const [state, submit] = useActionState(createMutualFundScheme, {});
  return <form action={submit} className="panel space-y-4">
    <input type="hidden" name="portfolioId" value={portfolioId} />
    <h2 className="text-xl font-semibold">Add or reconcile mutual-fund scheme</h2>
    <div className="grid gap-4 sm:grid-cols-2">
      <label>Source<select name="source" required><option value="manual">Manual / statement</option><option value="cams">CAMS</option><option value="kfintech">KFintech</option><option value="mf_central">MF Central</option><option value="amfi">AMFI NAV</option><option value="groww">Groww Mutual Funds</option><option value="fundzbazar">FundzBazar</option></select></label>
      <label>AMFI scheme code<input name="amfiCode" maxLength={30} placeholder="Required if ISIN is unknown" /></label>
      <label>ISIN<input name="isin" maxLength={12} pattern="[A-Z0-9]{12}" placeholder="Required if AMFI code is unknown" /></label>
      <label>Scheme name<input name="name" required maxLength={160} /></label>
      <label>Fund house<input name="fundHouse" required maxLength={160} /></label>
      <label>Category<input name="category" required maxLength={80} placeholder="Equity / debt / hybrid" /></label>
      <label>Plan<select name="plan"><option>Regular</option><option>Direct</option></select></label>
    </div>
    <FormFeedback state={state} /><SubmitButton>Add/reconcile scheme</SubmitButton>
  </form>;
}

export function FolioForm({ portfolioId, schemes }: { portfolioId: string; schemes: MutualFundSchemeRow[] }) {
  const [state, submit] = useActionState(createMutualFundFolio, {});
  return <form action={submit} className="panel space-y-4">
    <input type="hidden" name="portfolioId" value={portfolioId} />
    <h2 className="text-xl font-semibold">Add or reconcile folio</h2>
    <div className="grid gap-4 sm:grid-cols-2">
      <label>Scheme<select name="schemeId" required>{schemes.map((s) => <option value={s.id} key={s.id}>{s.name} / {s.amfi_code ?? s.isin}</option>)}</select></label>
      <label>Folio number<input name="folioNumber" required maxLength={80} /></label>
      <label>Account/platform label<input name="accountLabel" required maxLength={100} /></label>
      <label>Statement source<input name="source" required maxLength={120} /></label>
    </div>
    <FormFeedback state={state} /><SubmitButton>Add/reconcile folio</SubmitButton>
  </form>;
}

export function NavForm({ portfolioId, schemes }: { portfolioId: string; schemes: MutualFundSchemeRow[] }) {
  const [state, submit] = useActionState(addMutualFundNav, {});
  return <form action={submit} className="panel space-y-4">
    <input type="hidden" name="portfolioId" value={portfolioId} />
    <h2 className="text-xl font-semibold">Add sourced NAV</h2>
    <div className="grid gap-4 sm:grid-cols-2">
      <label>Scheme<select name="schemeId" required>{schemes.map((s) => <option value={s.id} key={s.id}>{s.name}</option>)}</select></label>
      <label>Effective date<input name="date" type="date" required max={new Date().toISOString().slice(0,10)} /></label>
      <label>NAV per unit (INR)<input name="nav" inputMode="decimal" required /></label>
      <label>Source / URL / statement reference<input name="source" required maxLength={120} /></label>
    </div>
    <FormFeedback state={state} /><SubmitButton>Save NAV observation</SubmitButton>
  </form>;
}

export function TransactionForm({ portfolioId, folios, schemes }: { portfolioId: string; folios: MutualFundFolioRow[]; schemes: MutualFundSchemeRow[] }) {
  const [state, submit] = useActionState(recordMutualFundTransaction, {});
  return <form action={submit} className="panel space-y-4">
    <input type="hidden" name="portfolioId" value={portfolioId} />
    <h2 className="text-xl font-semibold">Record mutual-fund transaction</h2>
    <div className="grid gap-4 sm:grid-cols-2">
      <label>Folio<select name="folioId" required>{folios.map((f) => { const s=schemes.find((x)=>x.id===f.scheme_id); return <option value={f.id} key={f.id}>{f.folio_number} / {s?.name}</option>; })}</select></label>
      <label>Kind<select name="kind"><option>purchase</option><option>sip</option><option>redemption</option><option>dividend</option><option>switch_in</option><option>switch_out</option><option>corporate_action</option></select></label>
      <label>Transaction date<input name="date" type="date" required max={new Date().toISOString().slice(0,10)} /></label>
      <label>Stable external/reference ID<input name="externalId" required maxLength={160} /></label>
      <label>Units (negative for redemptions/switch-outs)<input name="units" required defaultValue="0" inputMode="decimal" /></label>
      <label>Gross amount (INR)<input name="amount" required defaultValue="0" inputMode="decimal" /></label>
      <label>NAV per unit (INR)<input name="nav" required inputMode="decimal" /></label>
      <label>Fee (INR)<input name="fee" required defaultValue="0" inputMode="decimal" /></label>
      <label>Source / statement reference<input name="source" required maxLength={120} /></label>
    </div>
    <FormFeedback state={state} /><SubmitButton>Save transaction</SubmitButton>
  </form>;
}

export function DocumentForm({ portfolioId }: { portfolioId: string }) {
  const [state, submit] = useActionState(stageMutualFundDocument, {});
  return <form action={submit} className="panel space-y-4">
    <input type="hidden" name="portfolioId" value={portfolioId} />
    <h2 className="text-xl font-semibold">Stage a private statement/document</h2>
    <label>Source<input name="source" required maxLength={120} placeholder="CAMS / KFintech / CAS / manual" /></label>
    <label>Document (PDF, CSV, XLSX, JPEG or PNG; 10 MB)<input name="file" type="file" required accept=".pdf,.csv,.xlsx,.jpg,.jpeg,.png" /></label>
    <p className="text-xs text-muted-foreground">PDF and image extraction is not implemented. They are stored private and marked unsupported/manual only. CSV/XLSX receive a bounded preview but no unreviewed financial write.</p>
    <FormFeedback state={state} /><SubmitButton>Upload for review</SubmitButton>
  </form>;
}
