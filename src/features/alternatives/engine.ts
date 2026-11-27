import { D, xirr, type DatedFlow } from "@/lib/finance/returns";

export type Alternative = { id:string; kind:string; name:string; issuer:string; currency:string; commitment:string; source:string; status:string };
export type AlternativeEvent = { investmentId:string; kind:string; date:string; amount:string; fee:string };
export type AlternativeValuation = { investmentId:string; date:string; amount:string; source:string };
export type RetirementAccount = { id:string; kind:string; name:string; accountIdentifier:string; institution:string; source:string; openedOn:string|null; status:string };
export type RetirementEvent = { accountId:string; kind:string; date:string; amount:string; fee:string };
export type RetirementBalance = { accountId:string; date:string; amount:string; source:string };

function latest<T extends {date:string}>(rows:T[], date:string):T|null {
  return rows.filter((r)=>r.date<=date).sort((a,b)=>b.date.localeCompare(a.date))[0] ?? null;
}

export function projectAlternatives(investments:Alternative[], events:AlternativeEvent[], valuations:AlternativeValuation[], asOf:string) {
  let valueKnown=new D(0), contributions=new D(0), distributions=new D(0), income=new D(0), fees=new D(0), missing=0;
  const rows=investments.filter((i)=>i.status==="active").map((investment)=>{
    const tx=events.filter((e)=>e.investmentId===investment.id && e.date<=asOf);
    const contributed=tx.filter((e)=>["contribution","capital_call"].includes(e.kind)).reduce((s,e)=>s.plus(e.amount),new D(0));
    const distributed=tx.filter((e)=>["distribution"].includes(e.kind)).reduce((s,e)=>s.plus(e.amount),new D(0));
    const earned=tx.filter((e)=>e.kind==="income").reduce((s,e)=>s.plus(e.amount).minus(e.fee),new D(0));
    const charged=tx.reduce((s,e)=>s.plus(e.fee),new D(0));
    const valuation=latest(valuations.filter((v)=>v.investmentId===investment.id),asOf);
    const current=valuation?new D(valuation.amount):null;
    if(!current) missing++;
    else valueKnown=valueKnown.plus(current);
    contributions=contributions.plus(contributed); distributions=distributions.plus(distributed); income=income.plus(earned); fees=fees.plus(charged);
    return {investment,contributed:contributed.toFixed(2),distributed:distributed.toFixed(2),income:earned.toFixed(2),
      current:current?.toFixed(2)??null,valuationDate:valuation?.date??null,valuationSource:valuation?.source??null,
      unrealised:current?current.minus(contributed).plus(distributed).toFixed(2):null};
  });
  const flows: DatedFlow[]=[];
  for(const row of rows){
    for(const e of events.filter((e)=>e.investmentId===row.investment.id && e.date<=asOf)){
      if(["contribution","capital_call","fee"].includes(e.kind)) flows.push({date:e.date,amount:new D(e.amount).neg().toString()});
      if(["distribution","income"].includes(e.kind)) flows.push({date:e.date,amount:new D(e.amount).minus(e.fee).toString()});
    }
  }
  const gain=valueKnown.plus(distributions).minus(contributions);
  return {rows,value:valueKnown.toFixed(2),contributions:contributions.toFixed(2),distributions:distributions.toFixed(2),
    income:income.toFixed(2),fees:fees.toFixed(2),gain:missing?null:gain.toFixed(2),missing,
    xirr:missing?{status:"invalid" as const,reason:"Alternative valuations are incomplete."}:xirr([...flows,{date:asOf,amount:valueKnown.toString()}])};
}

export function projectRetirement(accounts:RetirementAccount[], events:RetirementEvent[], balances:RetirementBalance[], asOf:string) {
  let known=new D(0), contributions=new D(0), interest=new D(0), withdrawals=new D(0), fees=new D(0), missing=0;
  const rows=accounts.filter((a)=>a.status==="active").map((account)=>{
    const tx=events.filter((e)=>e.accountId===account.id && e.date<=asOf);
    const contributed=tx.filter((e)=>["employee_contribution","employer_contribution","government_contribution","other_contribution"].includes(e.kind)).reduce((s,e)=>s.plus(e.amount).minus(e.fee),new D(0));
    const earned=tx.filter((e)=>e.kind==="interest").reduce((s,e)=>s.plus(e.amount).minus(e.fee),new D(0));
    const withdrawn=tx.filter((e)=>["withdrawal","maturity","other_distribution"].includes(e.kind)).reduce((s,e)=>s.plus(e.amount).plus(e.fee),new D(0));
    const charged=tx.reduce((s,e)=>s.plus(e.fee),new D(0));
    const balance=latest(balances.filter((b)=>b.accountId===account.id),asOf);
    const current=balance?new D(balance.amount):null;
    if(!current) missing++; else known=known.plus(current);
    contributions=contributions.plus(contributed); interest=interest.plus(earned); withdrawals=withdrawals.plus(withdrawn); fees=fees.plus(charged);
    return {account,contributions:contributed.toFixed(2),interest:earned.toFixed(2),withdrawals:withdrawn.toFixed(2),
      current:current?.toFixed(2)??null,balanceDate:balance?.date??null,balanceSource:balance?.source??null};
  });
  return {rows,known:known.toFixed(2),contributions:contributions.toFixed(2),interest:interest.toFixed(2),
    withdrawals:withdrawals.toFixed(2),fees:fees.toFixed(2),missing,
    missingBalance:missing>0};
}
