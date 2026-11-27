"use server";

import {revalidatePath} from "next/cache";
import {z} from "zod";
import {requireAssuredUser} from "@/lib/auth";
import type {FormState} from "@/features/portfolio/validation";
import {loadPortfolio} from "@/features/portfolio/data";
import {summarizeNetWorth} from "@/lib/finance/net-worth";
import {loadLedger} from "@/features/ledger/data";
import {projectLedger} from "@/lib/finance/ledger";
import {aiConfig} from "./config";
import {chatCompletion,AIAdapterError} from "./adapters";

function refresh(){revalidatePath("/ai");revalidatePath("/");}

export async function grantAIConsent(_state:FormState,form:FormData):Promise<FormState>{
 const input=z.object({portfolioId:z.uuid(),provider:z.enum(["gemini","groq"]),confirmed:z.literal("on")}).safeParse(Object.fromEntries(form));
 if(!input.success)return {error:"Confirm provider consent explicitly."};
 const config=aiConfig();
 if(!config.enabled||config.provider!==input.data.provider)return {error:"This provider is not enabled by server configuration."};
 const {supabase}=await requireAssuredUser(true);
 const {error}=await supabase.rpc("grant_ai_consent",{target:input.data.portfolioId,provider:input.data.provider});
 if(error)return {error:"Consent could not be saved safely."};
 refresh();return {success:`Consent saved for ${input.data.provider}. No prompt is sent until you submit a question.`};
}

export async function revokeAIConsent(_state:FormState,form:FormData):Promise<FormState>{
 const input=z.object({portfolioId:z.uuid()}).safeParse(Object.fromEntries(form));
 if(!input.success)return {error:"Invalid portfolio."};
 const {supabase}=await requireAssuredUser(true);
 const {error}=await supabase.rpc("revoke_ai_consent",{target:input.data.portfolioId});
 if(error)return {error:"Consent could not be revoked safely."};
 refresh();return {success:"AI consent revoked. Future prompts will be blocked."};
}

export async function sendAIQuestion(_state:FormState,form:FormData):Promise<FormState&{answer?:string}>{
 const input=z.object({portfolioId:z.uuid(),prompt:z.string().trim().min(1).max(4000)}).safeParse(Object.fromEntries(form));
 if(!input.success)return {error:"Enter a 1-4000 character question."};
 const config=aiConfig();
 if(!config.enabled||!config.provider||!config.key||!config.model)return {error:"AI is disabled or missing server configuration. Core finance features remain available."};
 if(input.data.prompt.length>config.maxPrompt)return {error:`Prompt exceeds the server limit of ${config.maxPrompt} characters.`};
 const {supabase}=await requireAssuredUser(true);
 const consent=await supabase.from("ai_consent").select("provider,revoked_at").eq("portfolio_id",input.data.portfolioId).maybeSingle();
 if(consent.error||!consent.data||consent.data.revoked_at||consent.data.provider!==config.provider)return {error:"Explicit provider consent is required before any prompt leaves the server."};
 const allowed=await supabase.rpc("ai_usage_allowed",{target:input.data.portfolioId,request_limit:config.maxRequests});
 if(allowed.error||allowed.data!==true)return {error:"Daily AI request limit reached. No provider call was made."};
 const {portfolio,records}=await loadPortfolio();
 if(!portfolio||portfolio.id!==input.data.portfolioId)return {error:"Portfolio context unavailable."};
 const asOf=new Date().toISOString().slice(0,10);
 const summary=summarizeNetWorth(records,asOf);
 const ledger=projectLedger((await loadLedger(portfolio.id)).data,asOf);
 const tools=["known_net_worth","ledger_snapshot","coverage_status"];
 const context={
  asOf,portfolioName:portfolio.name,
  toolsUsed:tools,
  knownNetWorth:summary.netWorth,knownAssets:summary.assets,knownLiabilities:summary.liabilities,
  manualCoverage:{valued:summary.valued,total:summary.total,missing:summary.missing},
  ledger:{knownCurrent:ledger.currentINR,missing:ledger.missing,historicalCoverage:ledger.historicalCoverage,income:ledger.incomeINR,fees:ledger.feesINR},
  disclosure:"Known stored values only. Missing/partial coverage must not be presented as complete."
 };
 const system=`You are WEALTHOS's optional explanatory assistant. You may interpret only the supplied deterministic JSON context. Never calculate or rewrite financial totals, invent missing values, recommend trades, claim current rates, or claim complete wealth. No tools beyond the named allowlisted context are available. No mutation or SQL is permitted. State missing coverage explicitly.`;
 try{
  const answer=await chatCompletion(config.baseUrl,config.key,config.model,input.data.prompt,`${system}\nDeterministic context:\n${JSON.stringify(context)}`,config.maxTokens);
  await supabase.rpc("record_ai_usage",{target:input.data.portfolioId,provider:config.provider,model:config.model,
   prompt_chars:input.data.prompt.length,response_chars:answer.length,tool_names:tools,status:"succeeded",error_code:""});
  refresh();return {success:"AI response received. It was based only on deterministic stored-data context.",answer};
 }catch(error){
  const code=error instanceof AIAdapterError?error.code:"UNEXPECTED";
  await supabase.rpc("record_ai_usage",{target:input.data.portfolioId,provider:config.provider,model:config.model,
   prompt_chars:input.data.prompt.length,response_chars:0,tool_names:tools,status:"failed",error_code:code});
  if(error instanceof AIAdapterError){
   if(error.code==="RATE_LIMITED")return {error:"The AI provider rate limit was reached. No fallback provider was used."};
   if(error.code==="AUTH_FAILED")return {error:"The AI provider rejected the server key. Check configuration off-browser."};
  }
  return {error:"AI response unavailable; deterministic finance features remain available."};
 }
}
