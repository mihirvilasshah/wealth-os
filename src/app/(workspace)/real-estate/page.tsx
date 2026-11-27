import Link from "next/link";
import {loadPortfolio} from "@/features/portfolio/data";
import {loadRealEstate} from "@/features/real-estate/data";
import {projectRealEstate} from "@/features/real-estate/engine";
import {PropertyForm,LoanForm,LoanObservationForm,ValuationForm,EventForm,ComparableForm} from "@/features/real-estate/forms";
import {formatINR} from "@/lib/finance/net-worth";

export default async function RealEstatePage(){
 const {portfolio}=await loadPortfolio();
 if(!portfolio)return <section className="panel"><h1>Create a portfolio first</h1><Link href="/">Overview</Link></section>;
 const {properties,loans,loanObservations,valuations,events,comparables}=await loadRealEstate(portfolio.id);
 const propertyRows=properties.map((p)=>({id:p.id,kind:p.kind,name:p.name,address:p.address,city:p.city,state:p.state,area:p.area,areaUnit:p.area_unit as "sqft"|"sqm"|"acre",acquisitionCost:p.acquisition_cost,acquiredOn:p.acquired_on,source:p.source,status:p.status}));
 const loanRows=loans.map((l)=>({id:l.id,propertyId:l.property_id,lender:l.lender,accountIdentifier:l.account_identifier,principal:l.principal,currentOutstanding:l.current_outstanding,interestRate:l.interest_rate,emi:l.emi,source:l.source,status:l.status}));
 const loanObs=loanObservations.map((o)=>({loanId:o.loan_id,date:o.effective_on,outstanding:o.outstanding,source:o.source}));
 const vals=valuations.map((v)=>({propertyId:v.property_id,date:v.effective_on,amount:v.amount,type:v.valuation_type as "manual"|"comparable"|"override",source:v.source,isOverride:v.is_override}));
 const ev=events.map((e)=>({propertyId:e.property_id,kind:e.kind,date:e.occurred_on,amount:e.amount,fee:e.fee}));
 const comps=comparables.map((c)=>({propertyId:c.property_id,name:c.name,address:c.address,area:c.area,areaUnit:c.area_unit as "sqft"|"sqm"|"acre",transactionType:c.transaction_type as "asking"|"transacted",price:c.price,date:c.effective_on,source:c.source}));
 const asOf=new Date().toISOString().slice(0,10);
 const projection=projectRealEstate(propertyRows,loanRows,loanObs,vals,ev,comps,asOf);
 return <>
 <div><p className="eyebrow">Real estate / liability equity</p><h1 className="mt-3 text-3xl font-semibold">Property, loans and comparable evidence</h1><p className="mt-3 max-w-3xl text-sm text-muted-foreground">Gross property value and outstanding loan are separate liabilities. No unauthorised scraping, paid comparable feed or invented confidence is used.</p></div>
 <section className="panel space-y-3 text-sm"><h2 className="text-xl font-semibold">Valuation and liability rules</h2>
 <p>Keep asking and transacted comparables distinct. Calculation normalises sqft/sqm/acre, converts prices to INR/sqft, prefers transacted evidence, removes evidence more than 30% from the median, and reports P10/median/P90. A manually verified override supersedes the latest normal valuation only on/before the as-of date.</p>
 <p>Each loan liability is counted once through the latest dated loan balance, or the opening/outstanding balance in the loan record until a newer observation exists. Gross property value excludes its loan; property equity equals gross value less debt.</p>
 </section>
 <div className="grid gap-5 xl:grid-cols-2">
  <PropertyForm portfolioId={portfolio.id}/>
  {propertyRows.length?<LoanForm portfolioId={portfolio.id} properties={properties}/>:<section className="panel"><p>Add a property first.</p></section>}
  {loans.length?<LoanObservationForm portfolioId={portfolio.id} loans={loans}/>:<section className="panel"><p>Add a loan first.</p></section>}
  {propertyRows.length?<ValuationForm portfolioId={portfolio.id} properties={properties}/>:<section className="panel"><p>Add a property first.</p></section>}
  {propertyRows.length?<EventForm portfolioId={portfolio.id} properties={properties}/>:<section className="panel"><p>Add a property first.</p></section>}
  {propertyRows.length?<ComparableForm portfolioId={portfolio.id} properties={properties}/>:<section className="panel"><p>Add a property first.</p></section>}
 </div>
 <section className="panel space-y-4"><h2 className="text-xl font-semibold">Known property position</h2>
 {projection.missing>0&&<p role="status" className="text-sm">Partial coverage: {projection.missing} active property/properties have no dated valuation.</p>}
 <dl className="grid gap-4 sm:grid-cols-5 text-sm"><div><dt className="text-muted-foreground">Gross value</dt><dd>{formatINR(projection.gross)}</dd></div><div><dt className="text-muted-foreground">Loans/liabilities</dt><dd>{formatINR(projection.liabilities)}</dd></div><div><dt className="text-muted-foreground">Property equity</dt><dd>{formatINR(projection.equity)}</dd></div><div><dt className="text-muted-foreground">Rent/income</dt><dd>{formatINR(projection.rent)}</dd></div><div><dt className="text-muted-foreground">Maintenance/expense</dt><dd>{formatINR(projection.expenses)}</dd></div></dl>
 <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Scrollable real-estate property positions"><table className="w-full text-left text-sm"><caption className="sr-only">Property values, loans and equity</caption><thead><tr>{["Property","Gross value","Valuation","Loan","Equity","Rent","Expenses","Comparable"].map((h)=><th key={h} className="p-3">{h}</th>)}</tr></thead><tbody>{projection.rows.map((r)=><tr key={r.property.id} className="border-t"><td className="p-3">{r.property.name}<span className="block text-xs text-muted-foreground">{r.property.city}</span></td><td className="p-3">{r.value===null?"Unavailable":formatINR(r.value)}</td><td className="p-3">{r.valuationDate??"Unavailable"} / {r.valuationSource??"No source"}</td><td className="p-3">{formatINR(r.loanBalance)}</td><td className="p-3">{r.equity===null?"Unavailable":formatINR(r.equity)}</td><td className="p-3">{formatINR(r.rent)}</td><td className="p-3">{formatINR(r.expenses)}</td><td className="p-3">{r.comparable.status==="ok"?`${r.comparable.confidence} / ${formatINR(r.comparable.median)} median (${r.comparable.count} evidence)`:"Unavailable"}</td></tr>)}</tbody></table></div>
 </section>
 </>;
}
