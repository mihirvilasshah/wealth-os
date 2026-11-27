"use client";

import {useActionState} from "react";
import {grantAIConsent,revokeAIConsent,sendAIQuestion} from "./actions";
import {FormFeedback,SubmitButton} from "@/components/form-feedback";

export function AIConsentForm({portfolioId,provider,enabled,configured}:{portfolioId:string;provider:"gemini"|"groq"|null;enabled:boolean;configured:boolean}){
 const [state,submit]=useActionState(grantAIConsent,{});
 return <form action={submit} className="panel space-y-4"><input type="hidden" name="portfolioId" value={portfolioId}/>
 <h2 className="text-xl font-semibold">Explicit provider consent</h2>
 {!enabled||!provider||!configured?<p role="status" className="text-sm">AI is off or server configuration is incomplete. Core finance remains fully usable without an external provider.</p>:<>
 <label>Provider<select name="provider" required><option value={provider}>{provider==="groq"?"Groq":"Gemini"}</option></select></label>
 <label className="flex items-start gap-3"><input type="checkbox" name="confirmed" required className="mt-1"/>I consent to sending a bounded deterministic portfolio summary and my question to this configured provider. No prompts or financial totals are sent before I submit.</label>
 </>}<FormFeedback state={state}/>{enabled&&provider&&configured&&<SubmitButton>Grant AI consent</SubmitButton>}</form>;
}

export function AIRevokeForm({portfolioId}:{portfolioId:string}){const [state,submit]=useActionState(revokeAIConsent,{});
return <form action={submit} className="space-y-3"><input type="hidden" name="portfolioId" value={portfolioId}/><FormFeedback state={state}/><SubmitButton>Revoke consent</SubmitButton></form>;
}

export function AIChatForm({portfolioId}:{portfolioId:string}){const [state,submit]=useActionState(sendAIQuestion,{});
return <form action={submit} className="panel space-y-4"><input type="hidden" name="portfolioId" value={portfolioId}/>
<h2 className="text-xl font-semibold">Ask about known stored data</h2><label>Question<textarea name="prompt" required maxLength={4000} rows={5} placeholder="Summarise known allocation and highlight missing coverage." /></label>
<p className="text-xs text-muted-foreground">The assistant receives only deterministic known totals/coverage from allowlisted tools, never SQL or mutation tools. It cannot invent missing values or execute trades.</p>
<FormFeedback state={state}/>{state.answer&&<div className="rounded-xl border p-4 whitespace-pre-wrap text-sm" role="status">{state.answer}</div>}<SubmitButton>Send bounded prompt</SubmitButton></form>;
}
