import Link from "next/link";
import {loadPortfolio} from "@/features/portfolio/data";
import {loadLedger} from "@/features/ledger/data";
import {projectLedger} from "@/lib/finance/ledger";
import {loadMutualFunds} from "@/features/mutual-funds/data";
import {projectMutualFunds} from "@/features/mutual-funds/engine";
import {loadAlternatives} from "@/features/alternatives/data";
import {projectAlternatives,projectRetirement} from "@/features/alternatives/engine";
import {loadRealEstate} from "@/features/real-estate/data";
import {projectRealEstate} from "@/features/real-estate/engine";
import {loadOtherAssets} from "@/features/other-assets/data";
import {projectOtherAssets,allocationSummary} from "@/features/other-assets/engine";
import {summarizeNetWorth,formatINR} from "@/lib/finance/net-worth";

export default async function AnalyticsPage(){
 const {portfolio,records}=await loadPortfolio();
 if(!portfolio)return <section className="panel"><h1>Create a portfolio first</h1><Link href="/">Overview</Link></section>;
 const asOf=new Date().toISOString().slice(0,10);
 const [ledgerResult,mf,alt,re,loadedOther]=await Promise.all([
  loadLedger(portfolio.id),loadMutualFunds(portfolio.id),loadAlternatives(portfolio.id),loadRealEstate(portfolio.id),loadOtherAssets(portfolio.id)
 ]);
 const ledger=projectLedger(ledgerResult.data,asOf);
 const manual=summarizeNetWorth(records,asOf);
 const mfSchemes=mf.schemes.map((s)=>({id:s.id,amfiCode:s.amfi_code,isin:s.isin,name:s.name,fundHouse:s.fund_house,category:s.category,plan:s.plan}));
 const mfFolios=mf.folios.map((f)=>({id:f.id,schemeId:f.scheme_id,folioNumber:f.folio_number,accountLabel:f.account_label,source:f.source,status:f.status}));
 const mfNavs=mf.navs.map((n)=>({schemeId:n.schemeId,date:n.date,nav:n.nav,source:n.source}));
 const mfTx=mf.transactions.map((t)=>({id:t.id,folioId:t.folioId,kind:t.kind,date:t.date,externalId:t.externalId,units:t.units,amount:t.amount,nav:t.nav,fee:t.fee}));
 const mutual=projectMutualFunds(mfSchemes,mfFolios,mfNavs,mfTx,asOf);
 const alternatives=projectAlternatives(alt.investments.map((i)=>({id:i.id,kind:i.kind,name:i.name,issuer:i.issuer,currency:i.currency,commitment:i.commitment,source:i.source,status:i.status})),
  alt.events.map((e)=>({investmentId:e.investment_id,kind:e.kind,date:e.occurred_on,amount:e.amount,fee:e.fee})),
  alt.valuations.map((v)=>({investmentId:v.investment_id,date:v.effective_on,amount:v.amount,source:v.source})),asOf);
 const retirement=projectRetirement(alt.accounts.map((a)=>({id:a.id,kind:a.kind,name:a.name,accountIdentifier:a.account_identifier,institution:a.institution,source:a.source,openedOn:a.opened_on,status:a.status})),
  alt.accountEvents.map((e)=>({accountId:e.account_id,kind:e.kind,date:e.occurred_on,amount:e.amount,fee:e.fee})),
  alt.balances.map((b)=>({accountId:b.account_id,date:b.effective_on,amount:b.amount,source:b.source})),asOf);
 const realEstate=projectRealEstate(re.properties.map((p)=>({id:p.id,kind:p.kind,name:p.name,address:p.address,city:p.city,state:p.state,area:p.area,areaUnit:p.area_unit as "sqft"|"sqm"|"acre",acquisitionCost:p.acquisition_cost,acquiredOn:p.acquired_on,source:p.source,status:p.status})),
  re.loans.map((l)=>({id:l.id,propertyId:l.property_id,lender:l.lender,accountIdentifier:l.account_identifier,principal:l.principal,currentOutstanding:l.current_outstanding,interestRate:l.interest_rate,emi:l.emi,source:l.source,status:l.status})),
  re.loanObservations.map((o)=>({loanId:o.loan_id,date:o.effective_on,outstanding:o.outstanding,source:o.source})),
  re.valuations.map((v)=>({propertyId:v.property_id,date:v.effective_on,amount:v.amount,type:v.valuation_type as "manual"|"comparable"|"override",source:v.source,isOverride:v.is_override})),
  re.events.map((e)=>({propertyId:e.property_id,kind:e.kind,date:e.occurred_on,amount:e.amount,fee:e.fee})),
  re.comparables.map((c)=>({propertyId:c.property_id,name:c.name,address:c.address,area:c.area,areaUnit:c.area_unit as "sqft"|"sqm"|"acre",transactionType:c.transaction_type as "asking"|"transacted",price:c.price,date:c.effective_on,source:c.source})),asOf);
 const other=projectOtherAssets(loadedOther.positions.map((p)=>({id:p.id,kind:p.kind,name:p.name,institution:p.institution,currency:p.currency,quantity:p.quantity,principal:p.principal,interestRate:p.interest_rate,maturityOn:p.maturity_on,source:p.source,status:p.status})),
  loadedOther.observations.map((o)=>({positionId:o.positionId,date:o.date,value:o.value,source:o.source})),
  loadedOther.events.map((e)=>({positionId:e.positionId,kind:e.kind,date:e.date,amount:e.amount,fee:e.fee})),asOf,
  {maturityDays:loadedOther.preferences.maturity_days,valuationStaleDays:loadedOther.preferences.valuation_stale_days,syncStaleHours:loadedOther.preferences.sync_stale_hours,enabled:loadedOther.preferences.enabled});
 const allocation=allocationSummary([
  {kind:"Manual/asset",value:manual.assets},{kind:"Ledger",value:ledger.currentINR},{kind:"Mutual funds",value:mutual.knownValue},
  {kind:"Alternatives",value:alternatives.value},{kind:"Retirement",value:retirement.known},{kind:"Real estate",value:realEstate.gross},{kind:"Other assets",value:other.known}
 ]);
 const passive=Number(ledger.incomeINR??"0")+Number(mutual.income)+Number(alternatives.income)+Number(retirement.interest)+Number(realEstate.rent)+Number(other.income);
 const concentration=allocation[0]??null;
 return <>
 <div><p className="eyebrow">Consolidated analytics</p><h1 className="mt-3 text-3xl font-semibold">Allocation, growth and income</h1><p className="mt-3 text-sm text-muted-foreground">Stored-data summary only. Missing valuations are excluded and labelled; no forecast, guaranteed FI ratio or investment advice is generated.</p></div>
 <section className="panel space-y-4"><h2 className="text-xl font-semibold">Known allocation</h2>{allocation.length?<div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Scrollable consolidated allocation"><table className="w-full text-left text-sm"><caption className="sr-only">Known allocation by class</caption><thead><tr>{["Class","Known value","Allocation"].map((h)=><th className="p-3" key={h}>{h}</th>)}</tr></thead><tbody>{allocation.map((r)=><tr key={r.kind} className="border-t"><td className="p-3">{r.kind}</td><td className="p-3">{formatINR(r.amount)}</td><td className="p-3">{r.percent}%</td></tr>)}</tbody></table></div>:<p>No known assets.</p>}<p className="text-xs text-muted-foreground">{concentration?`Highest known class: ${concentration.kind} at ${concentration.percent}%.`:"No concentration metric; no known values."}</p></section>
 <div className="grid gap-5 md:grid-cols-3"><article className="panel"><h2 className="text-sm text-muted-foreground">Stored passive income</h2><p className="mt-4 text-2xl font-semibold">{formatINR(passive.toFixed(2))}</p><p className="mt-2 text-xs text-muted-foreground">Ledger income + MF dividends + alternative income + retirement interest + property rent + other interest/dividends.</p></article><article className="panel"><h2 className="text-sm text-muted-foreground">Known liabilities</h2><p className="mt-4 text-2xl font-semibold">{formatINR(realEstate.liabilities)}</p><p className="mt-2 text-xs text-muted-foreground">Known property loan balances in this phase; debt tables elsewhere remain labelled.</p></article><article className="panel"><h2 className="text-sm text-muted-foreground">FI/retirement target</h2><p className="mt-4 text-2xl font-semibold">Not set</p><p className="mt-2 text-xs text-muted-foreground">A real FI ratio requires a user-entered annual spending target and complete passive-income coverage. Neither is fabricated here.</p></article></div>
 <section className="panel space-y-3"><h2 className="text-xl font-semibold">Coverage and projections</h2><ul className="space-y-2 text-sm"><li>Ledger missing coverage: {ledger.missing}</li><li>Mutual-fund missing NAV folios: {mutual.missing}</li><li>Alternative missing valuations: {alternatives.missing}</li><li>Retirement missing balances: {retirement.missing}</li><li>Real-estate missing valuations: {realEstate.missing}</li><li>Other assets missing observations: {other.missing}</li></ul><p className="text-xs text-muted-foreground">Forward projections and target-fire dates require user assumptions and complete coverage. This version reports known stored values only.</p></section>
 </>;
}
