import Link from "next/link";
import { loadPortfolio } from "@/features/portfolio/data";
import { loadAlternatives } from "@/features/alternatives/data";
import { projectAlternatives,projectRetirement } from "@/features/alternatives/engine";
import { AlternativeForm,AlternativeEventForm,AlternativeValuationForm,RetirementForm,RetirementEventForm,RetirementBalanceForm } from "@/features/alternatives/forms";
import { formatINR } from "@/lib/finance/net-worth";

export default async function AlternativesPage(){
  const {portfolio}=await loadPortfolio();
  if(!portfolio)return <section className="panel"><h1>Create a portfolio first</h1><Link href="/">Overview</Link></section>;
  const {investments,events,valuations,accounts,accountEvents,balances}=await loadAlternatives(portfolio.id);
  const alternativeRows=investments.map((i)=>({id:i.id,kind:i.kind,name:i.name,issuer:i.issuer,currency:i.currency,commitment:i.commitment,source:i.source,status:i.status}));
  const alternativeEvents=events.map((e)=>({investmentId:e.investment_id,kind:e.kind,date:e.occurred_on,amount:e.amount,fee:e.fee}));
  const alternativeVals=valuations.map((v)=>({investmentId:v.investment_id,date:v.effective_on,amount:v.amount,source:v.source}));
  const retirementRows=accounts.map((a)=>({id:a.id,kind:a.kind,name:a.name,accountIdentifier:a.account_identifier,institution:a.institution,source:a.source,openedOn:a.opened_on,status:a.status}));
  const retirementEvents=accountEvents.map((e)=>({accountId:e.account_id,kind:e.kind,date:e.occurred_on,amount:e.amount,fee:e.fee}));
  const retirementBalances=balances.map((b)=>({accountId:b.account_id,date:b.effective_on,amount:b.amount,source:b.source}));
  const asOf=new Date().toISOString().slice(0,10);
  const alternatives=projectAlternatives(alternativeRows,alternativeEvents,alternativeVals,asOf);
  const retirement=projectRetirement(retirementRows,retirementEvents,retirementBalances,asOf);
  return <>
    <div><p className="eyebrow">Alternatives and retirement</p><h1 className="mt-3 text-3xl font-semibold">Private investments and retirement accounts</h1><p className="mt-3 max-w-3xl text-sm text-muted-foreground">No scraping, provider login, OTP, PIN or assumed balance. Add official statements and sourced valuations manually. Missing values remain unavailable.</p></div>
    <section className="panel space-y-3 text-sm"><h2 className="text-xl font-semibold">Accounting rules</h2>
      <p>Contributions/capital calls are invested cash flows. Distributions and income reduce cash but are not purchases. Fees are deducted separately and never silently folded into another source. Internal transfers require explicit source/destination records and must not create a second investment.</p>
      <p>EPF employee/employer/government contributions, interest, withdrawals and maturity are distinct event types. PPF/NPS may use other-contribution/distribution labels where no official component is available. A balance observation does not prove historical contributions; both may be recorded together for reconciliation.</p>
    </section>
    <div className="grid gap-5 xl:grid-cols-2">
      <AlternativeForm portfolioId={portfolio.id}/>
      {alternativeRows.length?<AlternativeEventForm portfolioId={portfolio.id} investments={investments}/>:<section className="panel"><p>Add an alternative first.</p></section>}
      {alternativeRows.length?<AlternativeValuationForm portfolioId={portfolio.id} investments={investments}/>:<section className="panel"><p>Add a valuation after creating an alternative.</p></section>}
      <RetirementForm portfolioId={portfolio.id}/>
      {retirementRows.length?<RetirementEventForm portfolioId={portfolio.id} accounts={accounts}/>:<section className="panel"><p>Add a retirement account first.</p></section>}
      {retirementRows.length?<RetirementBalanceForm portfolioId={portfolio.id} accounts={accounts}/>:<section className="panel"><p>Add a balance after creating a retirement account.</p></section>}
    </div>
    <section className="panel space-y-4"><h2 className="text-xl font-semibold">Alternative investments</h2>
      {alternatives.missing>0&&<p role="status" className="text-sm">Partial coverage: {alternatives.missing} active investment(s) have no dated valuation.</p>}
      <dl className="grid gap-4 sm:grid-cols-4 text-sm"><div><dt className="text-muted-foreground">Known value</dt><dd>{formatINR(alternatives.value)}</dd></div><div><dt className="text-muted-foreground">Contributions/calls</dt><dd>{formatINR(alternatives.contributions)}</dd></div><div><dt className="text-muted-foreground">Distributions</dt><dd>{formatINR(alternatives.distributions)}</dd></div><div><dt className="text-muted-foreground">Known gain</dt><dd>{alternatives.gain===null?"Unavailable":formatINR(alternatives.gain)}</dd></div></dl>
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Scrollable alternative investments"><table className="w-full text-left text-sm"><caption className="sr-only">Alternative investment summary</caption><thead><tr>{["Name","Type","Currency","Committed","Contributed/called","Distributed","Value","Valuation"].map((h)=><th key={h} className="p-3">{h}</th>)}</tr></thead><tbody>{alternatives.rows.map((r)=><tr key={r.investment.id} className="border-t"><td className="p-3">{r.investment.name}</td><td className="p-3">{r.investment.kind}</td><td className="p-3">{r.investment.currency}</td><td className="p-3">{formatINR(r.investment.commitment)}</td><td className="p-3">{formatINR(r.contributed)}</td><td className="p-3">{formatINR(r.distributed)}</td><td className="p-3">{r.current===null?"Unavailable":formatINR(r.current)}</td><td className="p-3">{r.valuationDate??"Unavailable"} / {r.valuationSource??"No source"}</td></tr>)}</tbody></table></div>
    </section>
    <section className="panel space-y-4"><h2 className="text-xl font-semibold">Retirement accounts</h2>
      {retirement.missingBalance&&<p role="status" className="text-sm">Partial coverage: {retirement.missing} active retirement account(s) have no dated balance.</p>}
      <dl className="grid gap-4 sm:grid-cols-4 text-sm"><div><dt className="text-muted-foreground">Known balance</dt><dd>{formatINR(retirement.known)}</dd></div><div><dt className="text-muted-foreground">Contributions</dt><dd>{formatINR(retirement.contributions)}</dd></div><div><dt className="text-muted-foreground">Interest</dt><dd>{formatINR(retirement.interest)}</dd></div><div><dt className="text-muted-foreground">Withdrawals/distributions</dt><dd>{formatINR(retirement.withdrawals)}</dd></div></dl>
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Scrollable retirement accounts"><table className="w-full text-left text-sm"><caption className="sr-only">Retirement account summary</caption><thead><tr>{["Account","Type","Institution","Balance","Balance date","Source"].map((h)=><th key={h} className="p-3">{h}</th>)}</tr></thead><tbody>{retirement.rows.map((r)=><tr key={r.account.id} className="border-t"><td className="p-3">{r.account.name}</td><td className="p-3">{r.account.kind}</td><td className="p-3">{r.account.institution}</td><td className="p-3">{r.current===null?"Unavailable":formatINR(r.current)}</td><td className="p-3">{r.balanceDate??"Unavailable"}</td><td className="p-3">{r.balanceSource??"No source"}</td></tr>)}</tbody></table></div>
    </section>
  </>;
}
