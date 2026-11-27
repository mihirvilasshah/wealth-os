import Decimal from "decimal.js";

const D=Decimal.clone({precision:48,rounding:Decimal.ROUND_HALF_EVEN});

export type Property={id:string;kind:string;name:string;address:string;city:string;state:string;area:string;areaUnit:"sqft"|"sqm"|"acre";acquisitionCost:string;acquiredOn:string|null;source:string;status:string};
export type PropertyLoan={id:string;propertyId:string;lender:string;accountIdentifier:string;principal:string;currentOutstanding:string;interestRate:string;emi:string;source:string;status:string};
export type LoanObservation={loanId:string;date:string;outstanding:string;source:string};
export type PropertyValuation={propertyId:string;date:string;amount:string;type:"manual"|"comparable"|"override";source:string;isOverride:boolean};
export type PropertyEvent={propertyId:string;kind:string;date:string;amount:string;fee:string};
export type Comparable={propertyId:string;name:string;address:string;area:string;areaUnit:"sqft"|"sqm"|"acre";transactionType:"asking"|"transacted";price:string;date:string;source:string};

export function areaSqft(area:string,unit:Comparable["areaUnit"]|Property["areaUnit"]){
  const factor=unit==="sqm"?new D("10.7639"):unit==="acre"?new D("43560"):new D(1);
  return new D(area).times(factor);
}
function median(values:ReturnType<typeof D>[]){
  const sorted=[...values].sort((a,b)=>a.cmp(b)); if(!sorted.length)return new D(0);
  const mid=Math.floor(sorted.length/2); return sorted.length%2?sorted[mid]:sorted[mid-1].plus(sorted[mid]).div(2);
}
function percentile(values:ReturnType<typeof D>[],q:number){
  if(!values.length)return new D(0);const sorted=[...values].sort((a,b)=>a.cmp(b));
  const position=q*(sorted.length-1),low=Math.floor(position),high=Math.ceil(position);
  return low===high?sorted[low]:sorted[low].plus(sorted[high].minus(sorted[low]).times(position-low));
}
export function comparableEstimate(property:Property,comparables:Comparable[],asOf:string){
  const eligible=comparables.filter((c)=>c.propertyId===property.id&&c.date<=asOf);
  if(!eligible.length)return {status:"missing" as const,reason:"No sourced comparable evidence."};
  const transacted=eligible.filter((c)=>c.transactionType==="transacted");
  const evidence=transacted.length>=3?transacted:eligible;
  const psf=evidence.map((c)=>new D(c.price).div(areaSqft(c.area,c.areaUnit)));
  const m=median(psf);
  const filtered=psf.filter((v)=>m.isZero()||v.div(m).gte(.7)&&v.div(m).lte(1.3));
  const used=filtered.length>=3?filtered:psf;
  const medianPsf=median(used),p10=percentile(used,.1),p90=percentile(used,.9);
  const area=areaSqft(property.area,property.areaUnit);
  const conservative=p10.times(area),mid=medianPsf.times(area),optimistic=p90.times(area);
  const variance=used.length>1?p90.minus(p10).div(p10.isZero()?new D(1):p10):new D(0);
  const confidence=used.length>=5&&variance.lte(.25)?"high":used.length>=3&&variance.lte(.5)?"medium":"low";
  return {status:"ok" as const,conservative:conservative.toFixed(2),median:mid.toFixed(2),optimistic:optimistic.toFixed(2),
    psfMedian:medianPsf.toFixed(2),count:evidence.length,used:evidence.length-filtered.length>=0?used.length:used.length,
    outliers:psf.length-used.length,confidence,method:"Medians of positive price/sqft evidence; transacted preferred; 30% median filter; P10/P90 range"};
}

function latest<T extends {date:string}>(rows:T[],date:string):T|null{
  return rows.filter((r)=>r.date<=date).sort((a,b)=>b.date.localeCompare(a.date))[0]??null;
}

export function projectRealEstate(properties:Property[],loans:PropertyLoan[],loanObservations:LoanObservation[],valuations:PropertyValuation[],events:PropertyEvent[],comparables:Comparable[],asOf:string){
  let gross=new D(0),liabilities=new D(0),rent=new D(0),expenses=new D(0),missing=0;
  const rows=properties.filter((p)=>p.status==="active").map((property)=>{
    const override=latest(valuations.filter((v)=>v.propertyId===property.id&&v.isOverride),asOf);
    const valuation=override??latest(valuations.filter((v)=>v.propertyId===property.id),asOf);
    const comparable=comparableEstimate(property,comparables,asOf);
    const grossValue=valuation?new D(valuation.amount):null;
    if(!grossValue)missing++;
    else gross=gross.plus(grossValue);
    const propertyLoans=loans.filter((l)=>l.propertyId===property.id&&l.status==="active");
    let loanBalance=new D(0);const loanMissing=0;
    for(const loan of propertyLoans){
      const observation=latest(loanObservations.filter((o)=>o.loanId===loan.id),asOf);
      if(observation)loanBalance=loanBalance.plus(observation.outstanding);
      else loanBalance=loanBalance.plus(loan.currentOutstanding);
    }
    liabilities=liabilities.plus(loanBalance);
    const tx=events.filter((e)=>e.propertyId===property.id&&e.date<=asOf);
    const received=tx.filter((e)=>["rent","other_income","sale"].includes(e.kind)).reduce((s,e)=>s.plus(e.amount).minus(e.fee),new D(0));
    const paid=tx.filter((e)=>["maintenance","improvement","emi_principal","emi_interest","other_expense"].includes(e.kind)).reduce((s,e)=>s.plus(e.amount).plus(e.fee),new D(0));
    rent=rent.plus(received);expenses=expenses.plus(paid);
    return {property,value:grossValue?.toFixed(2)??null,valuationDate:valuation?.date??null,valuationType:valuation?.type??null,
      valuationSource:valuation?.source??null,loanBalance:loanBalance.toFixed(2),loanMissing,missing: grossValue===null,
      equity:grossValue?grossValue.minus(loanBalance).toFixed(2):null,rent:received.toFixed(2),expenses:paid.toFixed(2),comparable};
  });
  return {rows,gross:gross.toFixed(2),liabilities:liabilities.toFixed(2),equity:gross.minus(liabilities).toFixed(2),
    rent:rent.toFixed(2),expenses:expenses.toFixed(2),missing};
}
