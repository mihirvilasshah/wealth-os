"use client";

import { useActionState, useState } from "react";
import { addValuation, createManualAsset, createPortfolio, setArchived, updateMetadata } from "./actions";
import { FormFeedback, SubmitButton } from "@/components/form-feedback";
import type { ManualRecord } from "@/lib/finance/net-worth";
import type { Database } from "@/lib/supabase/database.types";
import type { FormState } from "./validation";

const initialState: FormState = {};
type Category = Database["public"]["Tables"]["asset_categories"]["Row"];

export function PortfolioForm() {
  const [state, action] = useActionState(createPortfolio, initialState);
  return <form action={action} className="space-y-4">
    <label>Portfolio name<input name="name" required maxLength={80} placeholder="My portfolio" /></label>
    <FormFeedback state={state} /><SubmitButton>Create private portfolio</SubmitButton>
  </form>;
}

function ValuationFields({ required = true }: { required?: boolean }) {
  return <>
    <label>Value in INR{!required && " (optional)"}<input name="amount" inputMode="decimal" required={required} pattern="[0-9]{1,16}(\.[0-9]{1,2})?" placeholder={required ? "Enter amount" : "Leave blank if unknown"} /></label>
    <label>Valuation date<input name="effectiveOn" type="date" required defaultValue={new Date().toISOString().slice(0, 10)} max={new Date().toISOString().slice(0, 10)} /></label>
    <label>Valuation evidence<input name="source" required maxLength={120} placeholder="e.g. statement date or personal estimate" /></label>
  </>;
}

export function ManualAssetForm({ portfolioId, categories }: { portfolioId: string; categories: Category[] }) {
  const [state, action] = useActionState(createManualAsset, initialState);
  const [kind, setKind] = useState("asset");
  return <form action={action} className="space-y-4">
    <input type="hidden" name="portfolioId" value={portfolioId} />
    <div className="grid gap-4 sm:grid-cols-2">
      <div><label htmlFor="record-kind">Record type</label><select className="mt-2" id="record-kind" name="kind" value={kind} onChange={(event) => setKind(event.target.value)}><option value="asset">Asset</option><option value="liability">Liability</option></select></div>
      <div><label htmlFor="record-category">Category</label><select className="mt-2" id="record-category" name="categoryId" required key={kind}>{categories.filter((category) => category.kind === kind).map((category) => <option key={category.id} value={category.id}>{category.label}</option>)}</select></div>
      <label>Name<input name="name" required maxLength={100} placeholder="Asset or liability name" /></label>
      <label>Platform or source<input name="sourceLabel" required maxLength={80} placeholder="e.g. bank, broker or personal record" /></label>
      <ValuationFields required={false} />
    </div>
    <p className="text-sm text-muted-foreground">INR manual balances only in Phase 1. Enter gross property value and its outstanding loan separately. Do not add a consolidated statement total alongside its individual holdings.</p>
    <FormFeedback state={state} /><SubmitButton>Save record</SubmitButton>
  </form>;
}

function IdentityFields({ record, portfolioId }: { record: ManualRecord; portfolioId: string }) {
  return <><input type="hidden" name="assetId" value={record.id} /><input type="hidden" name="portfolioId" value={portfolioId} /></>;
}

export function RecordEditor({ record, portfolioId }: { record: ManualRecord; portfolioId: string }) {
  const [valuationState, valuationAction] = useActionState(addValuation, initialState);
  const [metadataState, metadataAction] = useActionState(updateMetadata, initialState);
  const [archiveState, archiveAction] = useActionState(setArchived, initialState);
  return <div className="mt-4 space-y-6 border-t pt-5">
    {!record.archivedAt && <form action={valuationAction} className="space-y-4">
      <h3 className="font-semibold">Add or correct a dated valuation</h3>
      <p className="text-sm text-muted-foreground">The latest effective date wins. A correction on the same date supersedes its earlier entry; history is retained. An older date does not replace a newer valuation.</p>
      <IdentityFields record={record} portfolioId={portfolioId} />
      <div className="grid gap-4 sm:grid-cols-3"><ValuationFields /></div>
      <FormFeedback state={valuationState} /><SubmitButton>Save valuation</SubmitButton>
    </form>}
    <form action={metadataAction} className="space-y-4">
      <h3 className="font-semibold">Edit details</h3>
      <IdentityFields record={record} portfolioId={portfolioId} />
      <div className="grid gap-4 sm:grid-cols-2">
        <label>Name<input name="name" defaultValue={record.name} required maxLength={100} /></label>
        <label>Platform or source<input name="sourceLabel" defaultValue={record.sourceLabel} required maxLength={80} /></label>
      </div>
      <FormFeedback state={metadataState} /><SubmitButton variant="outline">Update details</SubmitButton>
    </form>
    <form action={archiveAction} className="space-y-3">
      <IdentityFields record={record} portfolioId={portfolioId} />
      <input type="hidden" name="archive" value={record.archivedAt ? "no" : "yes"} />
      <p className="text-sm text-muted-foreground">Archiving excludes this record from current totals without deleting its history.</p>
      <FormFeedback state={archiveState} /><SubmitButton variant="outline">{record.archivedAt ? "Restore record" : "Archive record"}</SubmitButton>
    </form>
  </div>;
}
