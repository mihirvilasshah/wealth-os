"use server";

import {revalidatePath} from "next/cache";
import {z} from "zod";
import {requireAssuredUser} from "@/lib/auth";
import type {FormState} from "@/features/portfolio/validation";
import {dateSchema} from "@/features/portfolio/validation";

const signedDecimal=z.string().regex(/^[-]?\d{1,18}(\.\d{1,18})?$/,"Use a bounded decimal string.");
function refresh(){revalidatePath("/other-assets");revalidatePath("/analytics");revalidatePath("/");}
function failure(error:{code?:string;message:string},operation:string):FormState{
 console.error("Other-asset operation failed",{operation,code:error.code??"UNKNOWN"});
 return {error:error.code==="P0001"?error.message:"The record could not be saved safely."};
}

export async function createOtherAsset(_state:FormState,form:FormData):Promise<FormState>{
 const input=z.object({portfolioId:z.uuid(),kind:z.enum(["gold","silver","sgb","fd","rd","govt_security","corporate_bond","banking","cash","insurance","business","art","collectible","vehicle","personal_use","other"]),
 name:z.string().trim().min(1).max(160),institution:z.string().trim().min(1).max(160),currency:z.string().regex(/^[A-Z]{3}$/),
 quantity:signedDecimal,principal:z.string().regex(/^\d{1,18}(\.\d{1,18})?$/),interestRate:z.string().regex(/^\d{1,18}(\.\d{1,18})?$/),
 maturityOn:z.union([dateSchema,z.literal("")]).default(""),source:z.string().trim().min(1).max(160)}).safeParse(Object.fromEntries(form));
 if(!input.success)return {error:input.error.issues[0].message};
 const {supabase}=await requireAssuredUser(true);
 const {error}=await supabase.rpc("create_other_asset_position",{target:input.data.portfolioId,kind:input.data.kind,name:input.data.name,
 institution:input.data.institution,currency:input.data.currency,quantity:input.data.quantity,principal:input.data.principal,
 interest_rate:input.data.interestRate,maturity_on:input.data.maturityOn,source:input.data.source});
 if(error)return failure(error,"create_other_asset");
 refresh();return {success:"Other asset/banking position reconciled. Personal-use and investment classes remain distinct."};
}

export async function recordOtherAssetObservation(_state:FormState,form:FormData):Promise<FormState>{
 const input=z.object({portfolioId:z.uuid(),positionId:z.uuid(),date:dateSchema,value:z.string().regex(/^\d{1,18}(\.\d{1,18})?$/),
 source:z.string().trim().min(1).max(160)}).safeParse(Object.fromEntries(form));
 if(!input.success)return {error:input.error.issues[0].message};
 const {supabase}=await requireAssuredUser(true);
 const {error}=await supabase.rpc("record_other_asset_observation",{target:input.data.portfolioId,position_id:input.data.positionId,effective_on:input.data.date,value:input.data.value,source:input.data.source});
 if(error)return failure(error,"other_asset_observation");
 refresh();return {success:"Dated other-asset observation saved."};
}

export async function recordOtherAssetEvent(_state:FormState,form:FormData):Promise<FormState>{
 const input=z.object({portfolioId:z.uuid(),positionId:z.uuid(),kind:z.enum(["deposit","withdrawal","interest","dividend","purchase","sale","maturity","fee","other"]),
 date:dateSchema,externalId:z.string().trim().min(1).max(160),amount:z.string().regex(/^\d{1,18}(\.\d{1,18})?$/),
 fee:z.string().regex(/^\d{1,18}(\.\d{1,18})?$/),source:z.string().trim().min(1).max(120)}).safeParse(Object.fromEntries(form));
 if(!input.success)return {error:input.error.issues[0].message};
 const {supabase}=await requireAssuredUser(true);
 const {error}=await supabase.rpc("record_other_asset_event",{target:input.data.portfolioId,position_id:input.data.positionId,kind:input.data.kind,
 occurred_on:input.data.date,external_id:input.data.externalId,amount:input.data.amount,fee:input.data.fee,source:input.data.source});
 if(error)return failure(error,"other_asset_event");
 refresh();return {success:"Other-asset event saved or matched to an identical reference."};
}

export async function saveAlertPreferences(_state:FormState,form:FormData):Promise<FormState>{
 const input=z.object({portfolioId:z.uuid(),maturityDays:z.coerce.number().int().min(1).max(365),
 valuationStaleDays:z.coerce.number().int().min(1).max(365),syncStaleHours:z.coerce.number().int().min(1).max(720),
 enabled:z.union([z.literal("on"),z.literal("")]).default("")}).safeParse(Object.fromEntries(form));
 if(!input.success)return {error:input.error.issues[0].message};
 const {supabase}=await requireAssuredUser(true);
 const {error}=await supabase.rpc("save_alert_preferences",{target:input.data.portfolioId,maturity_days:input.data.maturityDays,
 valuation_stale_days:input.data.valuationStaleDays,sync_stale_hours:input.data.syncStaleHours,enabled:input.data.enabled==="on"});
 if(error)return failure(error,"alert_preferences");
 refresh();return {success:"In-app alert preferences saved."};
}
