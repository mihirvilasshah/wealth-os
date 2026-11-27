"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAssuredUser } from "@/lib/auth";
import type { FormState } from "@/features/portfolio/validation";
import { dateSchema } from "@/features/portfolio/validation";

const decimal=z.string().regex(/^\d{1,18}(\.\d{1,18})?$/,"Use a bounded non-negative decimal string.");
function refresh(){revalidatePath("/alternatives");revalidatePath("/");}
function failure(error:{code?:string;message:string},operation:string):FormState{
  console.error("Phase 5 operation failed",{operation,code:error.code??"UNKNOWN"});
  return {error:error.code==="P0001"?error.message:"The record could not be saved safely."};
}

export async function createAlternative(_state:FormState,form:FormData):Promise<FormState>{
  const input=z.object({portfolioId:z.uuid(),kind:z.enum(["aif","private_equity","venture_debt","asset_backed","unlisted","other"]),
    name:z.string().trim().min(1).max(160),issuer:z.string().trim().min(1).max(160),currency:z.string().regex(/^[A-Z]{3}$/),
    commitment:decimal,source:z.string().trim().min(1).max(120)}).safeParse(Object.fromEntries(form));
  if(!input.success)return {error:input.error.issues[0].message};
  const {supabase}=await requireAssuredUser(true);
  const {error}=await supabase.rpc("create_alternative_investment",{target:input.data.portfolioId,kind:input.data.kind,name:input.data.name,
    issuer:input.data.issuer,currency:input.data.currency,commitment:input.data.commitment,source:input.data.source});
  if(error)return failure(error,"create_alternative");
  refresh();return {success:"Alternative investment reconciled. No return or valuation was assumed."};
}

export async function recordAlternativeEvent(_state:FormState,form:FormData):Promise<FormState>{
  const input=z.object({portfolioId:z.uuid(),investmentId:z.uuid(),kind:z.enum(["contribution","capital_call","distribution","income","fee","transfer"]),
    date:dateSchema,externalId:z.string().trim().min(1).max(160),amount:decimal,fee:decimal,source:z.string().trim().min(1).max(120)})
    .safeParse(Object.fromEntries(form));
  if(!input.success)return {error:input.error.issues[0].message};
  const {supabase}=await requireAssuredUser(true);
  const {error}=await supabase.rpc("record_alternative_event",{target:input.data.portfolioId,investment:input.data.investmentId,
    kind:input.data.kind,occurred_on:input.data.date,external_id:input.data.externalId,amount:input.data.amount,fee:input.data.fee,source:input.data.source});
  if(error)return failure(error,"alternative_event");
  refresh();return {success:"Alternative event saved atomically or matched to an identical external reference."};
}

export async function recordAlternativeValuation(_state:FormState,form:FormData):Promise<FormState>{
  const input=z.object({portfolioId:z.uuid(),investmentId:z.uuid(),date:dateSchema,amount:decimal,
    source:z.string().trim().min(1).max(160)}).safeParse(Object.fromEntries(form));
  if(!input.success)return {error:input.error.issues[0].message};
  const {supabase}=await requireAssuredUser(true);
  const {error}=await supabase.rpc("record_alternative_valuation",{target:input.data.portfolioId,investment:input.data.investmentId,
    effective_on:input.data.date,amount:input.data.amount,source:input.data.source});
  if(error)return failure(error,"alternative_valuation");
  refresh();return {success:"Append-only alternative valuation saved."};
}

export async function createRetirementAccount(_state:FormState,form:FormData):Promise<FormState>{
  const input=z.object({portfolioId:z.uuid(),kind:z.enum(["epf","nps","ppf","other"]),
    name:z.string().trim().min(1).max(160),accountIdentifier:z.string().trim().min(1).max(160),
    institution:z.string().trim().min(1).max(160),source:z.string().trim().min(1).max(120),
    openedOn:z.union([dateSchema,z.literal("")]).default("")}).safeParse(Object.fromEntries(form));
  if(!input.success)return {error:input.error.issues[0].message};
  const {supabase}=await requireAssuredUser(true);
  const {error}=await supabase.rpc("create_retirement_account",{target:input.data.portfolioId,kind:input.data.kind,name:input.data.name,
    account_identifier:input.data.accountIdentifier,institution:input.data.institution,source:input.data.source,
    opened_on:input.data.openedOn||""});
  if(error)return failure(error,"retirement_account");
  refresh();return {success:"Retirement account reconciled. No passbook login or balance was inferred."};
}

export async function recordRetirementEvent(_state:FormState,form:FormData):Promise<FormState>{
  const input=z.object({portfolioId:z.uuid(),accountId:z.uuid(),
    kind:z.enum(["employee_contribution","employer_contribution","government_contribution","interest","withdrawal","maturity","other_contribution","other_distribution"]),
    date:dateSchema,externalId:z.string().trim().min(1).max(160),amount:decimal,fee:decimal,
    source:z.string().trim().min(1).max(120)}).safeParse(Object.fromEntries(form));
  if(!input.success)return {error:input.error.issues[0].message};
  const {supabase}=await requireAssuredUser(true);
  const {error}=await supabase.rpc("record_retirement_event",{target:input.data.portfolioId,account:input.data.accountId,
    kind:input.data.kind,occurred_on:input.data.date,external_id:input.data.externalId,amount:input.data.amount,
    fee:input.data.fee,source:input.data.source});
  if(error)return failure(error,"retirement_event");
  refresh();return {success:"Retirement event saved or matched to an identical reference."};
}

export async function recordRetirementBalance(_state:FormState,form:FormData):Promise<FormState>{
  const input=z.object({portfolioId:z.uuid(),accountId:z.uuid(),date:dateSchema,amount:decimal,
    source:z.string().trim().min(1).max(160)}).safeParse(Object.fromEntries(form));
  if(!input.success)return {error:input.error.issues[0].message};
  const {supabase}=await requireAssuredUser(true);
  const {error}=await supabase.rpc("record_retirement_balance",{target:input.data.portfolioId,account:input.data.accountId,
    effective_on:input.data.date,amount:input.data.amount,source:input.data.source});
  if(error)return failure(error,"retirement_balance");
  refresh();return {success:"Dated retirement balance observation saved."};
}
