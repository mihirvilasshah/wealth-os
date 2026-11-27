import "server-only";
import {requireAssuredUser} from "@/lib/auth";
import {allRows} from "@/features/portfolio/data";

export type PropertyRow={id:string;kind:string;name:string;address:string;city:string;state:string;area:string;area_unit:string;acquisition_cost:string;acquired_on:string|null;source:string;status:string};
export type LoanRow={id:string;property_id:string;lender:string;account_identifier:string;principal:string;current_outstanding:string;interest_rate:string;emi:string;source:string;status:string};
export type LoanObservationRow={loan_id:string;effective_on:string;outstanding:string;source:string};
export type PropertyValuationRow={property_id:string;effective_on:string;amount:string;valuation_type:string;source:string;is_override:boolean};
export type PropertyEventRow={property_id:string;kind:string;occurred_on:string;amount:string;fee:string};
export type ComparableRow={property_id:string;name:string;address:string;area:string;area_unit:string;transaction_type:string;price:string;effective_on:string;source:string};

type PropertyRaw={id:string;kind:string;name:string;address:string;city:string;state:string;area:string|null;area_unit:string;acquisition_cost:string|null;acquired_on:string|null;source:string;status:string};
type LoanRaw={id:string;property_id:string;lender:string;account_identifier:string;principal:string|null;current_outstanding:string|null;interest_rate:string|null;emi:string|null;source:string;status:string};
type LoanObservationRaw={loan_id:string;effective_on:string;outstanding:string|null;source:string};
type PropertyValuationRaw={property_id:string;effective_on:string;amount:string|null;valuation_type:string;source:string;is_override:boolean};
type PropertyEventRaw={property_id:string;kind:string;occurred_on:string;amount:string|null;fee:string|null};
type ComparableRaw={property_id:string;name:string;address:string;area:string|null;area_unit:string;transaction_type:string;price:string|null;effective_on:string;source:string};

export async function loadRealEstate(portfolioId:string){
  const {supabase}=await requireAssuredUser();
  const [properties,loans,loanObservations,valuations,events,comparables]=await Promise.all([
    allRows<PropertyRaw>((a,b)=>supabase.from("property_entries").select("*").eq("portfolio_id",portfolioId).order("name").range(a,b)),
    allRows<LoanRaw>((a,b)=>supabase.from("property_loan_entries").select("*").eq("portfolio_id",portfolioId).order("lender").range(a,b)),
    allRows<LoanObservationRaw>((a,b)=>supabase.from("property_loan_observation_entries").select("*").eq("portfolio_id",portfolioId).order("effective_on",{ascending:false}).range(a,b)),
    allRows<PropertyValuationRaw>((a,b)=>supabase.from("property_valuation_entries").select("*").eq("portfolio_id",portfolioId).order("effective_on",{ascending:false}).range(a,b)),
    allRows<PropertyEventRaw>((a,b)=>supabase.from("property_event_entries").select("property_id,kind,occurred_on,amount,fee").eq("portfolio_id",portfolioId).order("occurred_on").range(a,b)),
    allRows<ComparableRaw>((a,b)=>supabase.from("property_comparable_entries").select("*").eq("portfolio_id",portfolioId).order("effective_on",{ascending:false}).range(a,b))
  ]);
  const validatedProperties:PropertyRow[]=properties.map((p)=>{
    if(!p.area||!p.acquisition_cost)throw new Error("Stored property is incomplete."); return {id:p.id,kind:p.kind,name:p.name,address:p.address,city:p.city,state:p.state,area:p.area,area_unit:p.area_unit,acquisition_cost:p.acquisition_cost,acquired_on:p.acquired_on,source:p.source,status:p.status};
  });
  const validatedLoans:LoanRow[]=loans.map((l)=>{
    if(!l.principal||!l.current_outstanding||!l.interest_rate||!l.emi)throw new Error("Stored property loan is incomplete."); return {id:l.id,property_id:l.property_id,lender:l.lender,account_identifier:l.account_identifier,principal:l.principal,current_outstanding:l.current_outstanding,interest_rate:l.interest_rate,emi:l.emi,source:l.source,status:l.status};
  });
  const validatedLoanObs:LoanObservationRow[]=loanObservations.map((o)=>{if(!o.outstanding)throw new Error("Stored loan balance is incomplete.");return {loan_id:o.loan_id,effective_on:o.effective_on,outstanding:o.outstanding,source:o.source};});
  const validatedVals:PropertyValuationRow[]=valuations.map((v)=>{if(!v.amount)throw new Error("Stored property valuation is incomplete.");return {property_id:v.property_id,effective_on:v.effective_on,amount:v.amount,valuation_type:v.valuation_type,source:v.source,is_override:v.is_override};});
  const validatedEvents:PropertyEventRow[]=events.map((e)=>{if(!e.amount||!e.fee)throw new Error("Stored property event is incomplete.");return {property_id:e.property_id,kind:e.kind,occurred_on:e.occurred_on,amount:e.amount,fee:e.fee};});
  const validatedComparables:ComparableRow[]=comparables.map((c)=>{if(!c.area||!c.price)throw new Error("Stored comparable is incomplete.");return {property_id:c.property_id,name:c.name,address:c.address,area:c.area,area_unit:c.area_unit,transaction_type:c.transaction_type,price:c.price,effective_on:c.effective_on,source:c.source};});
  return {properties:validatedProperties,loans:validatedLoans,loanObservations:validatedLoanObs,valuations:validatedVals,events:validatedEvents,comparables:validatedComparables};
}
