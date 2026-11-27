import "server-only";
import {requireAssuredUser} from "@/lib/auth";
import {allRows} from "@/features/portfolio/data";

export type OtherPositionRow={id:string;kind:string;name:string;institution:string;currency:string;quantity:string;principal:string;interest_rate:string;maturity_on:string|null;source:string;status:string};
export type OtherObservationRaw={position_id:string;effective_on:string;value:string|null;source:string};
export type OtherEventRaw={position_id:string;kind:string;occurred_on:string;amount:string|null;fee:string|null};
export type AlertPreferenceRow={maturity_days:number;valuation_stale_days:number;sync_stale_hours:number;enabled:boolean};
export type AlertRow={id:string;kind:string;severity:string;title:string;message:string;effective_on:string;source_ref:string|null;acknowledged_at:string|null};
type OtherPositionRaw={id:string;kind:string;name:string;institution:string;currency:string;quantity:string|null;principal:string|null;interest_rate:string|null;maturity_on:string|null;source:string;status:string};

export async function loadOtherAssets(portfolioId:string){
 const {supabase}=await requireAssuredUser();
 const [positions,rawObservations,rawEvents,preferences,alerts]=await Promise.all([
  allRows<OtherPositionRaw>((a,b)=>supabase.from("other_asset_position_entries").select("*").eq("portfolio_id",portfolioId).order("name").range(a,b)),
  allRows<OtherObservationRaw>((a,b)=>supabase.from("other_asset_observation_entries").select("*").eq("portfolio_id",portfolioId).order("effective_on",{ascending:false}).range(a,b)),
  allRows<OtherEventRaw>((a,b)=>supabase.from("other_asset_event_entries").select("*").eq("portfolio_id",portfolioId).order("occurred_on").range(a,b)),
  allRows<AlertPreferenceRow>((a,b)=>supabase.from("portfolio_alert_preferences").select("*").eq("portfolio_id",portfolioId).range(a,b)),
  allRows<AlertRow>((a,b)=>supabase.from("portfolio_alerts").select("*").eq("portfolio_id",portfolioId).order("created_at",{ascending:false}).range(a,b))
 ]);
 const observations=observationsRawMap(rawObservations);
 const events=eventsRawMap(rawEvents);
 const positionRows:OtherPositionRow[]=positions.map((p)=>{if(!p.quantity||!p.principal||!p.interest_rate)throw new Error("Stored other-asset position is incomplete.");return {id:p.id,kind:p.kind,name:p.name,institution:p.institution,currency:p.currency,quantity:p.quantity,principal:p.principal,interest_rate:p.interest_rate,maturity_on:p.maturity_on,source:p.source,status:p.status};});
 return {positions:positionRows,observations,events,preferences:preferences[0]??{maturity_days:60,valuation_stale_days:30,sync_stale_hours:24,enabled:true},alerts};
}
function observationsRawMap(raw:OtherObservationRaw[]){
 return raw.map((o)=>{if(!o.value)throw new Error("Stored other-asset observation is incomplete.");return {positionId:o.position_id,date:o.effective_on,value:o.value,source:o.source};});
}
function eventsRawMap(raw:OtherEventRaw[]){
 return raw.map((e)=>{if(!e.amount||!e.fee)throw new Error("Stored other-asset event is incomplete.");return {positionId:e.position_id,kind:e.kind,date:e.occurred_on,amount:e.amount,fee:e.fee};});
}
