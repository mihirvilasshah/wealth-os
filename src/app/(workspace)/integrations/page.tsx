import Link from "next/link";
import { loadPortfolio } from "@/features/portfolio/data";
import { loadIntegrations } from "@/features/integrations/data";
import { providerById, providers } from "@/features/integrations/providers";
import { CreateIntegrationForm, CredentialForm, DisconnectForm, SyncForm } from "@/features/integrations/forms";
import type { ProviderId } from "@/features/integrations/providers";

export default async function IntegrationsPage() {
  const { portfolio } = await loadPortfolio();
  if (!portfolio) return <section className="panel"><h1>Create a portfolio first</h1><Link href="/">Overview</Link></section>;
  const { connections, attempts, observations } = await loadIntegrations(portfolio.id);
  return <>
    <div><p className="eyebrow">Integration centre</p><h1 className="mt-3 text-3xl font-semibold">Provider access and source status</h1><p className="mt-3 max-w-3xl text-sm text-muted-foreground">WEALTHOS never trades, cancels, transfers or withdraws. A live badge is set only after an actual authenticated provider read. Observations are reconciled evidence, not automatic purchases or holdings.</p></div>
    <section className="panel space-y-4"><h2 className="text-xl font-semibold">Provider gates</h2>
      <div className="grid gap-4 lg:grid-cols-2">{providers.map((provider) => <article key={provider.id} className="rounded-xl border p-4">
        <div className="flex flex-wrap justify-between gap-3"><h3 className="font-semibold">{provider.name}</h3><span className="rounded-full bg-muted px-2 py-1 text-xs">{provider.status === "live-adapter" ? "Live adapter, approval-gated" : provider.status}</span></div>
        <p className="mt-2 text-sm"><strong>{provider.assetClass}</strong> / {provider.mode} / {provider.cost}</p>
        <p className="mt-2 text-sm">{provider.scope}</p><p className="mt-2 text-xs text-muted-foreground">{provider.limits}</p>
      </article>)}</div>
      <p className="text-xs text-muted-foreground">Official research snapshot, not an endorsement or proof of key permission. Recheck terms/pricing/scopes before changing credentials. No WazirX source, integration or sample record is supported.</p>
    </section>
    <CreateIntegrationForm portfolioId={portfolio.id} />
    <section className="space-y-4"><h2 className="text-xl font-semibold">Connections</h2>
      {!connections.length && <p className="panel text-sm">No provider or source record exists. Manual/import sources do not imply that account data was fetched.</p>}
      {connections.map((connection) => {
        const provider = providerById(connection.provider as ProviderId);
        const live = connection.mode === "api" && provider?.status === "live-adapter";
        return <article className="panel space-y-4" key={connection.id}>
          <div className="flex flex-wrap justify-between gap-3"><div><h3 className="font-semibold">{connection.label}</h3><p className="text-sm text-muted-foreground">{provider?.name ?? connection.provider} / {connection.mode} / {connection.status}</p></div><span className={`rounded-full px-3 py-1 text-xs ${connection.status === "connected" ? "bg-primary/15 text-foreground" : "bg-muted"}`}>{connection.status === "connected" ? "Live verified" : connection.status === "manual_ready" ? "Manual source" : connection.status === "import_ready" ? "Import source" : "Not live verified"}</span></div>
          {live && <><div className="grid gap-3 text-sm sm:grid-cols-3"><div><strong>Scopes</strong><p>{connection.scopes.join(", ") || "Not declared"}</p></div><div><strong>Last attempt</strong><p>{connection.last_attempt_at ?? "Never"}</p></div><div><strong>Last success</strong><p>{connection.last_success_at ?? "Never"}</p></div><div><strong>Fingerprint</strong><p className="break-all">{connection.key_fingerprint ?? "No credential"}</p></div><div><strong>Records</strong><p>{connection.record_count}</p></div><div><strong>Last error</strong><p>{connection.last_error_code ?? "None"}</p></div></div>
            {connection.status !== "disconnected" && <CredentialForm portfolioId={portfolio.id} connection={connection} />}
            {connection.status !== "disconnected" && <SyncForm portfolioId={portfolio.id} connection={connection} />}
            {connection.status !== "disconnected" && <DisconnectForm portfolioId={portfolio.id} connection={connection} />}
          </>}
          {!live && <p className="text-sm">This source does not perform live retrieval. Use **Imports** or **Ledger** for review and explicit financial writes. No live connection status is implied.</p>}
        </article>;
      })}
    </section>
    <section className="panel space-y-4"><h2 className="text-xl font-semibold">Sync attempts</h2>
      {!attempts.length && <p className="text-sm text-muted-foreground">No retrieval attempts.</p>}
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Scrollable provider sync attempt history"><table className="w-full text-left text-sm"><caption className="sr-only">Provider sync attempt history</caption><thead><tr>{["Started", "Status", "Error", "Records", "Cursor"].map((h) => <th className="p-3" key={h}>{h}</th>)}</tr></thead><tbody>{attempts.map((attempt) => <tr className="border-t" key={attempt.id}><td className="p-3">{attempt.started_at}</td><td className="p-3">{attempt.status}</td><td className="p-3">{attempt.error_code ?? "None"}</td><td className="p-3">{attempt.record_count}</td><td className="p-3 break-all">{attempt.cursor_value ?? "No cursor"}</td></tr>)}</tbody></table></div>
    </section>
    <section className="panel space-y-4"><h2 className="text-xl font-semibold">Observed balances and holdings</h2>
      {!observations.length && <p className="text-sm text-muted-foreground">No provider observations. These records remain separate from ledger transactions and snapshots until a reviewed reconciliation writes ledger events.</p>}
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Scrollable provider observations awaiting reconciliation"><table className="w-full text-left text-sm"><caption className="sr-only">Provider observations awaiting reconciliation</caption><thead><tr>{["Observed", "Provider", "Kind", "Reference", "Payload"].map((h) => <th className="p-3" key={h}>{h}</th>)}</tr></thead><tbody>{observations.map((observation) => <tr className="border-t" key={observation.id}><td className="p-3">{observation.observed_on}</td><td className="p-3">{observation.provider}</td><td className="p-3">{observation.kind}</td><td className="p-3">{observation.external_id}</td><td className="max-w-xl break-all p-3 text-xs">{JSON.stringify(observation.payload)}</td></tr>)}</tbody></table></div>
    </section>
  </>;
}
