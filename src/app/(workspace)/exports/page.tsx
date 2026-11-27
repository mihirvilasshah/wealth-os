import Link from "next/link";
import {loadPortfolio} from "@/features/portfolio/data";

export default async function ExportsPage(){
 const {portfolio}=await loadPortfolio();
 if(!portfolio)return <section className="panel"><h1>Create a portfolio first</h1><Link href="/">Overview</Link></section>;
 return <>
 <div><p className="eyebrow">Backup and export</p><h1 className="mt-3 text-3xl font-semibold">Your financial data</h1><p className="mt-3 max-w-3xl text-sm text-muted-foreground">Download a JSON snapshot of owned stored financial records. Provider credentials and private document passwords are never included.</p></div>
 <section className="panel space-y-4"><h2 className="text-xl font-semibold">Local JSON backup</h2>
 <p className="text-sm">The export includes portfolio metadata, manual records, raw ledger events, mutual funds, alternatives, retirement, real estate and other assets. It does not include encrypted provider credentials or raw private document files.</p>
 <a className="inline-flex min-h-11 items-center rounded-lg bg-primary px-4 font-medium text-primary-foreground" href="/api/export" download>Download WEALTHOS JSON export</a>
 <p className="text-xs text-muted-foreground">Treat exports as sensitive financial data. Store encrypted/controlled copies. Delete temporary browser downloads when no longer needed.</p>
 </section>
 <section className="panel space-y-3 text-sm"><h2 className="text-xl font-semibold">Restore limitations</h2><p>This UI cannot restore from arbitrary JSON. Restore requires a reviewed migration/database process by a trusted administrator. Never import a backup into production without authorising exact data and RLS/ownership checks.</p></section>
 </>;
}
