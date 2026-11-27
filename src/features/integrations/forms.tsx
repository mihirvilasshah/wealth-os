"use client";

import { useActionState, useId } from "react";
import { createIntegration, disconnectIntegration, storeIntegrationSecret, syncIntegration } from "./actions";
import { providers, providerById, type ProviderId } from "./providers";
import { FormFeedback, SubmitButton } from "@/components/form-feedback";

type Row = { id: string; provider: string; mode: string; status: string; label: string; scopes: string[]; key_fingerprint: string | null; last_attempt_at: string | null; last_success_at: string | null; last_error_code: string | null; record_count: number; is_live_adapter: boolean };

export function CreateIntegrationForm({ portfolioId }: { portfolioId: string }) {
  const [state, submit] = useActionState(createIntegration, {});
  const id = useId();
  return <form action={submit} className="panel space-y-4">
    <input type="hidden" name="portfolioId" value={portfolioId} />
    <h2 className="text-xl font-semibold">Add source or credentialed adapter</h2>
    <div className="grid gap-4 sm:grid-cols-2">
      <div><label htmlFor={`${id}-provider`}>Provider</label><select id={`${id}-provider`} name="provider" required>{providers.map((p) => <option value={p.id} key={p.id}>{p.name} - {p.status === "live-adapter" ? "bounded live adapter" : p.status === "unverified" ? "unverified" : "import/manual"}</option>)}</select></div>
      <label>Connection label<input name="label" required maxLength={100} placeholder="Personal read-only account" /></label>
    </div>
    <label className="flex items-start gap-3"><input type="radio" name="mode" value="manual" defaultChecked className="mt-1" />Manual: no credential or network retrieval.</label>
    <label className="flex items-start gap-3"><input type="radio" name="mode" value="import" className="mt-1" />Import: reviewed statements/exports only.</label>
    <label className="flex items-start gap-3"><input type="radio" name="mode" value="api" className="mt-1" />API: only for a provider with a live-adapter designation.</label>
    <label className="flex items-start gap-3"><input type="checkbox" name="readOnly" className="mt-1" />I will use only read-only credentials with no trading, withdrawal or transfer permission.</label>
    <FormFeedback state={state} /><SubmitButton>Create source record</SubmitButton>
  </form>;
}

export function CredentialForm({ portfolioId, connection }: { portfolioId: string; connection: Row }) {
  const provider = providerById(connection.provider as ProviderId);
  const [state, submit] = useActionState(storeIntegrationSecret, {});
  const zerodha = provider?.id === "zerodha";
  return <form action={submit} className="space-y-3 rounded-lg border p-4">
    <input type="hidden" name="portfolioId" value={portfolioId} /><input type="hidden" name="connectionId" value={connection.id} />
    <p className="text-sm"><strong>Encrypted credential envelope</strong></p>
    <p className="text-xs text-muted-foreground">Create a provider key with read-only scopes only. Never enter account passwords, OTPs, PINs or private keys. WEALTHOS shows no credential values after storage.</p>
    <label>{zerodha ? "Kite API key" : "API key"}<input name="apiKey" type="password" autoComplete="off" required maxLength={512} /></label>
    <label>{zerodha ? "Kite access token" : "API secret"}<input name="secret" type="password" autoComplete="off" required maxLength={512} /></label>
    {zerodha && <label>Read-only access-token companion (optional)<input name="accessToken" type="password" autoComplete="off" maxLength={512} /></label>}
    <label className="flex items-start gap-3"><input type="checkbox" name="readOnly" required className="mt-1" />This key has no trading, withdrawal or transfer capability and may only read portfolio data.</label>
    <FormFeedback state={state} /><SubmitButton>Encrypt &amp; store credentials</SubmitButton>
  </form>;
}

export function SyncForm({ portfolioId, connection }: { portfolioId: string; connection: Row }) {
  const [state, submit] = useActionState(syncIntegration, {});
  return <form action={submit} className="flex flex-wrap items-end gap-3">
    <input type="hidden" name="portfolioId" value={portfolioId} /><input type="hidden" name="connectionId" value={connection.id} />
    <SubmitButton>Verify &amp; read balances</SubmitButton><FormFeedback state={state} />
  </form>;
}

export function DisconnectForm({ portfolioId, connection }: { portfolioId: string; connection: Row }) {
  const [state, submit] = useActionState(disconnectIntegration, {});
  return <form action={submit} className="space-y-3">
    <input type="hidden" name="portfolioId" value={portfolioId} /><input type="hidden" name="connectionId" value={connection.id} />
    <FormFeedback state={state} /><SubmitButton>Disconnect &amp; erase credential</SubmitButton>
  </form>;
}
