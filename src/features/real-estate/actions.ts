"use server";

import {revalidatePath} from "next/cache";
import {z} from "zod";
import {requireAssuredUser} from "@/lib/auth";
import type {FormState} from "@/features/portfolio/validation";
import {dateSchema} from "@/features/portfolio/validation";

const decimal=z.string().regex(/^\d{1,18}(\.\d{1,18})?$/,"Use a bounded non-negative decimal string.");
function refresh(){revalidatePath("/real-estate");revalidatePath("/");}
function failure(error:{code?:string;message:string},operation:string):FormState{
  console.error("Real-estate operation failed",{operation,code:error.code??"UNKNOWN"});
  return {error:error.code==="P0001"?error.message:"The real-estate record could not be saved safely."};
}

export async function createProperty(_state:FormState,form:FormData):Promise<FormState>{
  const input=z.object({portfolioId:z.uuid(),kind:z.enum(["apartment","villa","plot","land","commercial","other"]),
    name:z.string().trim().min(1).max(160),address:z.string().trim().min(1).max(240),city:z.string().trim().min(1).max(80),
    state:z.string().trim().min(1).max(80),area:decimal,areaUnit:z.enum(["sqft","sqm","acre"]),
    acquisitionCost:decimal,acquiredOn:z.union([dateSchema,z.literal("")]).default(""),source:z.string().trim().min(1).max(120)})
    .safeParse(Object.fromEntries(form));
  if(!input.success)return {error:input.error.issues[0].message};
  const {supabase}=await requireAssuredUser(true);
  const {error}=await supabase.rpc("create_property",{target:input.data.portfolioId,kind:input.data.kind,name:input.data.name,
    address:input.data.address,city:input.data.city,state:input.data.state,area:input.data.area,area_unit:input.data.areaUnit,
    acquisition_cost:input.data.acquisitionCost,acquired_on:input.data.acquiredOn,source:input.data.source});
  if(error)return failure(error,"create_property");
  refresh();return {success:"Property reconciled. Evidence and valuation remain explicit."};
}

export async function createPropertyLoan(_state:FormState,form:FormData):Promise<FormState>{
  const input=z.object({portfolioId:z.uuid(),propertyId:z.uuid(),lender:z.string().trim().min(1).max(160),
    accountIdentifier:z.string().trim().min(1).max(160),principal:decimal,currentOutstanding:decimal,
    interestRate:decimal,emi:decimal,source:z.string().trim().min(1).max(120)}).safeParse(Object.fromEntries(form));
  if(!input.success)return {error:input.error.issues[0].message};
  const {supabase}=await requireAssuredUser(true);
  const {error}=await supabase.rpc("create_property_loan",{target:input.data.portfolioId,property:input.data.propertyId,
    lender:input.data.lender,account_identifier:input.data.accountIdentifier,principal:input.data.principal,
    current_outstanding:input.data.currentOutstanding,interest_rate:input.data.interestRate,emi:input.data.emi,source:input.data.source});
  if(error)return failure(error,"create_property_loan");
  refresh();return {success:"Property loan saved; gross property value remains separate from the liability."};
}

export async function recordPropertyLoanObservation(_state:FormState,form:FormData):Promise<FormState>{
  const input=z.object({portfolioId:z.uuid(),loanId:z.uuid(),date:dateSchema,outstanding:decimal,
    source:z.string().trim().min(1).max(160)}).safeParse(Object.fromEntries(form));
  if(!input.success)return {error:input.error.issues[0].message};
  const {supabase}=await requireAssuredUser(true);
  const {error}=await supabase.rpc("record_property_loan_observation",{target:input.data.portfolioId,loan:input.data.loanId,
    effective_on:input.data.date,outstanding:input.data.outstanding,source:input.data.source});
  if(error)return failure(error,"property_loan_observation");
  refresh();return {success:"Dated loan balance observation saved."};
}

export async function recordPropertyValuation(_state:FormState,form:FormData):Promise<FormState>{
  const input=z.object({portfolioId:z.uuid(),propertyId:z.uuid(),date:dateSchema,amount:decimal,
    valuationType:z.enum(["manual","comparable","override"]),source:z.string().trim().min(1).max(160),
    isOverride:z.union([z.literal("on"),z.literal("")]).default("")}).safeParse(Object.fromEntries(form));
  if(!input.success)return {error:input.error.issues[0].message};
  const {supabase}=await requireAssuredUser(true);
  const {error}=await supabase.rpc("record_property_valuation",{target:input.data.portfolioId,property:input.data.propertyId,
    effective_on:input.data.date,amount:input.data.amount,valuation_type:input.data.valuationType,
    source:input.data.source,is_override:input.data.isOverride==="on"});
  if(error)return failure(error,"property_valuation");
  refresh();return {success:"Append-only property valuation saved."};
}

export async function recordPropertyEvent(_state:FormState,form:FormData):Promise<FormState>{
  const input=z.object({portfolioId:z.uuid(),propertyId:z.uuid(),
    kind:z.enum(["rent","maintenance","improvement","acquisition","sale","emi_principal","emi_interest","other_income","other_expense"]),
    date:dateSchema,externalId:z.string().trim().min(1).max(160),amount:decimal,fee:decimal,
    source:z.string().trim().min(1).max(120)}).safeParse(Object.fromEntries(form));
  if(!input.success)return {error:input.error.issues[0].message};
  const {supabase}=await requireAssuredUser(true);
  const {error}=await supabase.rpc("record_property_event",{target:input.data.portfolioId,property:input.data.propertyId,
    kind:input.data.kind,occurred_on:input.data.date,external_id:input.data.externalId,amount:input.data.amount,
    fee:input.data.fee,source:input.data.source});
  if(error)return failure(error,"property_event");
  refresh();return {success:"Property event saved or matched to an identical reference."};
}

export async function recordPropertyComparable(_state:FormState,form:FormData):Promise<FormState>{
  const input=z.object({portfolioId:z.uuid(),propertyId:z.uuid(),name:z.string().trim().min(1).max(160),
    address:z.string().trim().min(1).max(240),area:decimal,areaUnit:z.enum(["sqft","sqm","acre"]),
    transactionType:z.enum(["asking","transacted"]),price:decimal,date:dateSchema,
    source:z.string().trim().min(1).max(160)}).safeParse(Object.fromEntries(form));
  if(!input.success)return {error:input.error.issues[0].message};
  const {supabase}=await requireAssuredUser(true);
  const {error}=await supabase.rpc("record_property_comparable",{target:input.data.portfolioId,property:input.data.propertyId,
    name:input.data.name,address:input.data.address,area:input.data.area,area_unit:input.data.areaUnit,
    transaction_type:input.data.transactionType,price:input.data.price,effective_on:input.data.date,source:input.data.source});
  if(error)return failure(error,"property_comparable");
  refresh();return {success:"Sourced comparable evidence added. Asking/transacted types remain disclosed."};
}
