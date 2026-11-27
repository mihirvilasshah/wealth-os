import Link from "next/link";
import {loadPortfolio} from "@/features/portfolio/data";
import {loadAI} from "@/features/ai/data";
import {aiConfig} from "@/features/ai/config";
import {AIConsentForm,AIRevokeForm,AIChatForm} from "@/features/ai/forms";

export default async function AIPage(){
 const {portfolio}=await loadPortfolio();
 if(!portfolio)return <section className="panel"><h1>Create a portfolio first</h1><Link href="/">Overview</Link></section>;
 const {consent,usage}=await loadAI(portfolio.id);
 const config=aiConfig();
 const active=!!consent&&!consent.revoked_at;
 return <>
 <div><p className="eyebrow">Optional bounded assistant</p><h1 className="mt-3 text-3xl font-semibold">AI context assistant</h1><p className="mt-3 max-w-3xl text-sm text-muted-foreground">AI is optional/off by default. It receives only deterministic stored-data summaries and cannot execute trades or mutate financial records.</p></div>
 <section className="panel space-y-3 text-sm"><h2 className="text-xl font-semibold">Safety boundary</h2><p>No prompt is sent until server configuration is complete and consent is active. Tools are allowlisted: known net worth, ledger snapshot and coverage status. SQL, mutation, market lookup and direct transaction tools are unavailable.</p><p>Prompt text is sent to the configured provider only after consent. WEALTHOS stores prompt/response character counts, provider/model, tool names and status—not prompt or response contents.</p></section>
 <AIConsentForm portfolioId={portfolio.id} provider={config.provider} enabled={config.enabled} configured={!!config.key&&!!config.model}/>
 {active&&<section className="panel space-y-4"><h2 className="text-xl font-semibold">Active consent</h2><p className="text-sm">{consent.provider} / scope {consent.scope.join(", ")}</p><AIRevokeForm portfolioId={portfolio.id}/></section>}
 {active&&config.enabled&&config.key&&config.model&&<AIChatForm portfolioId={portfolio.id}/>}
 <section className="panel space-y-4"><h2 className="text-xl font-semibold">Redacted usage</h2>
 {!usage.length&&<p className="text-sm text-muted-foreground">No AI usage recorded.</p>}
 <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Scrollable AI usage history"><table className="w-full text-left text-sm"><caption className="sr-only">Redacted AI usage history</caption><thead><tr>{["Time","Provider","Model","Prompt chars","Response chars","Tools","Status","Error"].map((h)=><th className="p-3" key={h}>{h}</th>)}</tr></thead><tbody>{usage.map((u)=><tr key={u.id} className="border-t"><td className="p-3">{u.created_at}</td><td className="p-3">{u.provider}</td><td className="p-3">{u.model}</td><td className="p-3">{u.prompt_chars}</td><td className="p-3">{u.response_chars}</td><td className="p-3">{u.tool_names.join(", ")}</td><td className="p-3">{u.status}</td><td className="p-3">{u.error_code??"None"}</td></tr>)}</tbody></table></div>
 </section>
 </>;
}
