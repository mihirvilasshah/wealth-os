import "server-only";
import {requireAssuredUser} from "@/lib/auth";
import {allRows} from "@/features/portfolio/data";

export type AIConsentRow={provider:string;consented_at:string;revoked_at:string|null;scope:string[]};
export type AIUsageRow={id:string;provider:string;model:string;prompt_chars:number;response_chars:number;tool_names:string[];status:string;error_code:string|null;created_at:string};
export async function loadAI(portfolioId:string){
 const {supabase}=await requireAssuredUser();
 const [consents,usage]=await Promise.all([
  allRows<AIConsentRow>((a,b)=>supabase.from("ai_consent").select("*").eq("portfolio_id",portfolioId).range(a,b)),
  allRows<AIUsageRow>((a,b)=>supabase.from("ai_usage").select("*").eq("portfolio_id",portfolioId).order("created_at",{ascending:false}).range(a,b))
 ]);
 return {consent:consents[0]??null,usage};
}
