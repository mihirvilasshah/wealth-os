import "server-only";
import { requireAssuredUser } from "@/lib/auth";
import { allRows } from "@/features/portfolio/data";

export type AlternativeInvestmentRow={id:string;kind:string;name:string;issuer:string;currency:string;commitment:string;source:string;status:string};
export type AlternativeEventRow={investment_id:string;kind:string;occurred_on:string;amount:string;fee:string};
export type AlternativeValuationRow={investment_id:string;effective_on:string;amount:string;source:string};
export type RetirementAccountRow={id:string;kind:string;name:string;account_identifier:string;institution:string;source:string;opened_on:string|null;status:string};
export type RetirementEventRow={account_id:string;kind:string;occurred_on:string;amount:string;fee:string};
export type RetirementBalanceRow={account_id:string;effective_on:string;amount:string;source:string};

type AlternativeEventRaw={investment_id:string;kind:string;occurred_on:string;amount:string|null;fee:string|null};
type AlternativeInvestmentRaw={id:string;kind:string;name:string;issuer:string;currency:string;commitment:string|null;source:string;status:string};
type AlternativeValuationRaw={investment_id:string;effective_on:string;amount:string|null;source:string};
type RetirementEventRaw={account_id:string;kind:string;occurred_on:string;amount:string|null;fee:string|null};
type RetirementBalanceRaw={account_id:string;effective_on:string;amount:string|null;source:string};

export async function loadAlternatives(portfolioId:string){
  const {supabase}=await requireAssuredUser();
  const [investments,events,valuations,accounts,accountEvents,balances]=await Promise.all([
    allRows<AlternativeInvestmentRaw>((a,b)=>supabase.from("alternative_investment_entries").select("*").eq("portfolio_id",portfolioId).order("name").range(a,b)),
    allRows<AlternativeEventRaw>((a,b)=>supabase.from("alternative_event_entries").select("investment_id,kind,occurred_on,amount,fee").eq("portfolio_id",portfolioId).order("occurred_on").range(a,b)),
    allRows<AlternativeValuationRaw>((a,b)=>supabase.from("alternative_valuation_entries").select("investment_id,effective_on,amount,source").eq("portfolio_id",portfolioId).order("effective_on",{ascending:false}).range(a,b)),
    allRows<RetirementAccountRow>((a,b)=>supabase.from("retirement_accounts").select("*").eq("portfolio_id",portfolioId).order("name").range(a,b)),
    allRows<RetirementEventRaw>((a,b)=>supabase.from("retirement_event_entries").select("account_id,kind,occurred_on,amount,fee").eq("portfolio_id",portfolioId).order("occurred_on").range(a,b)),
    allRows<RetirementBalanceRaw>((a,b)=>supabase.from("retirement_balance_entries").select("account_id,effective_on,amount,source").eq("portfolio_id",portfolioId).order("effective_on",{ascending:false}).range(a,b))
  ]);
  const validatedInvestments:AlternativeInvestmentRow[]=investments.map((i)=>{
    if(!i.commitment)throw new Error("Stored alternative commitment is incomplete.");
    return {id:i.id,kind:i.kind,name:i.name,issuer:i.issuer,currency:i.currency,commitment:i.commitment,source:i.source,status:i.status};
  });
  const validatedEvents:AlternativeEventRow[]=events.map((e)=>{
    if(!e.amount||!e.fee)throw new Error("Stored alternative event is incomplete.");
    return {investment_id:e.investment_id,kind:e.kind,occurred_on:e.occurred_on,amount:e.amount,fee:e.fee};
  });
  const validatedValuations:AlternativeValuationRow[]=valuations.map((v)=>{
    if(!v.amount)throw new Error("Stored alternative valuation is incomplete.");
    return {investment_id:v.investment_id,effective_on:v.effective_on,amount:v.amount,source:v.source};
  });
  const validatedAccountEvents:RetirementEventRow[]=accountEvents.map((e)=>{
    if(!e.amount||!e.fee)throw new Error("Stored retirement event is incomplete.");
    return {account_id:e.account_id,kind:e.kind,occurred_on:e.occurred_on,amount:e.amount,fee:e.fee};
  });
  const validatedBalances:RetirementBalanceRow[]=balances.map((b)=>{
    if(!b.amount)throw new Error("Stored retirement balance is incomplete.");
    return {account_id:b.account_id,effective_on:b.effective_on,amount:b.amount,source:b.source};
  });
  return {investments:validatedInvestments,events:validatedEvents,valuations:validatedValuations,accounts,accountEvents:validatedAccountEvents,balances:validatedBalances};
}
