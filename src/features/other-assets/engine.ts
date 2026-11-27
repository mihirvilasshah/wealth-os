import Decimal from "decimal.js";
const D=Decimal.clone({precision:48,rounding:Decimal.ROUND_HALF_EVEN});

export type OtherPosition={id:string;kind:string;name:string;institution:string;currency:string;quantity:string;principal:string;interestRate:string;maturityOn:string|null;source:string;status:string};
export type OtherObservation={positionId:string;date:string;value:string;source:string};
export type OtherEvent={positionId:string;kind:string;date:string;amount:string;fee:string};
export type AlertPreference={maturityDays:number;valuationStaleDays:number;syncStaleHours:number;enabled:boolean};

export function latestObservation(rows:OtherObservation[],positionId:string,date:string){
 return rows.filter((r)=>r.positionId===positionId&&r.date<=date).sort((a,b)=>b.date.localeCompare(a.date))[0]??null;
}
export function projectOtherAssets(positions:OtherPosition[],observations:OtherObservation[],events:OtherEvent[],asOf:string,preferences:AlertPreference){
 let known=new D(0),missing=0,income=new D(0),fees=new D(0);const rows:unknown[]=[];
 for(const p of positions.filter((p)=>p.status==="active")){
  const obs=latestObservation(observations,p.id,asOf);const current=obs?new D(obs.value):null;
  if(!current)missing++;else known=known.plus(current);
  const tx=events.filter((e)=>e.positionId===p.id&&e.date<=asOf);
  income=income.plus(tx.filter((e)=>["interest","dividend"].includes(e.kind)).reduce((s,e)=>s.plus(e.amount).minus(e.fee),new D(0)));
  fees=fees.plus(tx.reduce((s,e)=>s.plus(e.fee),new D(0)));
  rows.push({position:p,current:current?.toFixed(2)??null,currentDate:obs?.date??null,currentSource:obs?.source??null,
   maturityOn:p.maturityOn});
 }
 const alerts:string[]=[];
 if(preferences.enabled){
  const threshold=new Date(asOf+"T00:00:00Z");threshold.setUTCDate(threshold.getUTCDate()+preferences.maturityDays);
  for(const p of positions.filter((p)=>p.status==="active")){
   if(p.maturityOn&&p.maturityOn<=threshold.toISOString().slice(0,10))alerts.push(`${p.name} matures on or before ${p.maturityOn}`);
  }
 }
 return {rows,known:known.toFixed(2),missing,income:income.toFixed(2),fees:fees.toFixed(2),alerts};
}

export function allocationSummary(items:{kind:string;value:string}[]){
 const map=new Map<string,ReturnType<typeof D>>();
 for(const item of items){
  const value=new D(item.value);if(value.isFinite()&&value.gt(0))map.set(item.kind,(map.get(item.kind)??new D(0)).plus(value));
 }
 const total=[...map.values()].reduce((s,v)=>s.plus(v),new D(0));
 return [...map].map(([kind,value])=>({kind,amount:value.toFixed(2),percent:total.isZero()?"0.00":value.div(total).times(100).toFixed(2)})).sort((a,b)=>new D(b.amount).cmp(new D(a.amount)));
}
