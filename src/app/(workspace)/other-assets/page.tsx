import Link from "next/link";
import {loadPortfolio} from "@/features/portfolio/data";
import {loadOtherAssets} from "@/features/other-assets/data";
import {projectOtherAssets} from "@/features/other-assets/engine";
import {OtherAssetForm,OtherObservationForm,OtherEventForm,AlertPreferenceForm} from "@/features/other-assets/forms";
import {formatINR} from "@/lib/finance/net-worth";

export default async function OtherAssetsPage(){
 const {portfolio}=await loadPortfolio();
 if(!portfolio)return <section className="panel"><h1>Create a portfolio first</h1><Link href="/">Overview</Link></section>;
 const {positions,observations,events,preferences,alerts}=await loadOtherAssets(portfolio.id);
 const pos=positions.map((p)=>({id:p.id,kind:p.kind,name:p.name,institution:p.institution,currency:p.currency,quantity:p.quantity,principal:p.principal,interestRate:p.interest_rate,maturityOn:p.maturity_on,source:p.source,status:p.status}));
 const obs=observations.map((o)=>({positionId:o.positionId,date:o.date,value:o.value,source:o.source}));
 const ev=events.map((e)=>({positionId:e.positionId,kind:e.kind,date:e.date,amount:e.amount,fee:e.fee}));
 const asOf=new Date().toISOString().slice(0,10);
 const projection=projectOtherAssets(pos,obs,ev,asOf,{maturityDays:preferences.maturity_days,valuationStaleDays:preferences.valuation_stale_days,syncStaleHours:preferences.sync_stale_hours,enabled:preferences.enabled});
 return <>
 <div><p className="eyebrow">Other assets and fixed income</p><h1 className="mt-3 text-3xl font-semibold">Gold, banking, bonds and personal-use assets</h1><p className="mt-3 max-w-3xl text-sm text-muted-foreground">Investments and depreciating personal-use assets are classified separately. Missing valuations are not replaced with zero or an assumed yield.</p></div>
 <section className="panel space-y-3 text-sm"><h2 className="text-xl font-semibold">Position rules</h2><p>FD/RD/bond/SGB values use sourced observations and maturity dates. Personal-use vehicles, art and collectibles are visible assets but may not represent investable returns. Interest/dividend events are income; deposits/purchases and withdrawals/sales remain explicit movements.</p></section>
 <div className="grid gap-5 xl:grid-cols-2"><OtherAssetForm portfolioId={portfolio.id}/>{positions.length?<OtherObservationForm portfolioId={portfolio.id} positions={positions}/>:<section className="panel"><p>Add a position first.</p></section>}<OtherEventForm portfolioId={portfolio.id} positions={positions}/><AlertPreferenceForm portfolioId={portfolio.id} preferences={preferences}/></div>
 <section className="panel space-y-4"><h2 className="text-xl font-semibold">Known other-asset value</h2>
 {projection.missing>0&&<p role="status" className="text-sm">Partial coverage: {projection.missing} active position(s) have no dated observation.</p>}
 <dl className="grid gap-4 sm:grid-cols-3 text-sm"><div><dt className="text-muted-foreground">Known value</dt><dd>{formatINR(projection.known)}</dd></div><div><dt className="text-muted-foreground">Stored income</dt><dd>{formatINR(projection.income)}</dd></div><div><dt className="text-muted-foreground">Fees</dt><dd>{formatINR(projection.fees)}</dd></div></dl>
 <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Scrollable other asset positions"><table className="w-full text-left text-sm"><caption className="sr-only">Other assets and fixed income positions</caption><thead><tr>{["Position","Class","Institution","Value","Observation","Maturity"].map((h)=><th className="p-3" key={h}>{h}</th>)}</tr></thead><tbody>{(projection.rows as {position:typeof pos[number];current:string|null;currentDate:string|null;currentSource:string|null;maturityOn:string|null}[]).map((r)=><tr key={r.position.id} className="border-t"><td className="p-3">{r.position.name}</td><td className="p-3">{r.position.kind}</td><td className="p-3">{r.position.institution}</td><td className="p-3">{r.current===null?"Unavailable":formatINR(r.current)}</td><td className="p-3">{r.currentDate??"Unavailable"} / {r.currentSource??"No source"}</td><td className="p-3">{r.maturityOn??"Not set"}</td></tr>)}</tbody></table></div>
 </section>
 <section className="panel space-y-3"><h2 className="text-xl font-semibold">Deterministic maturity alerts</h2>{projection.alerts.length?<ul className="space-y-2 text-sm">{projection.alerts.map((a)=><li key={a} className="border-t pt-2">{a}</li>)}</ul>:<p className="text-sm text-muted-foreground">No maturity warning based on the saved preference/window.</p>}{alerts.map((a)=><article key={a.id} className="border-t pt-3 text-sm"><strong>{a.title}</strong><p>{a.message}</p></article>)}</section>
 </>;
}
