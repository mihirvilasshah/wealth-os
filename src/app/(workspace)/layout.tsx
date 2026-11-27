import Link from "next/link";
import { ArrowUpRight, LayoutDashboard, ShieldCheck, WalletCards, BookOpen, ChartNoAxesCombined, FileInput, PlugZap, Landmark, Boxes, House, Gauge, Sparkles, Download } from "lucide-react";
import { requireAssuredUser } from "@/lib/auth";
import { ThemeControls } from "@/components/theme-provider";
import { signOut } from "@/app/login/actions";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  await requireAssuredUser();
  return <div className="min-h-screen lg:grid lg:grid-cols-[244px_1fr]">
    <a href="#main" className="sr-only z-50 bg-card p-4 focus:not-sr-only focus:fixed">Skip to main content</a>
    <aside className="border-b bg-card p-5 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto lg:border-r lg:border-b-0 lg:p-7">
      <Link href="/" className="flex items-center gap-3 text-xl font-extrabold tracking-widest"><span className="rounded-lg bg-primary p-2 text-primary-foreground"><ArrowUpRight aria-hidden="true" size={20} /></span>WEALTHOS</Link>
      <p className="mt-2 text-xs text-muted-foreground">Your wealth, in focus.</p>
      <nav aria-label="Main navigation" className="mt-6 flex flex-wrap gap-2 lg:mt-12 lg:flex-col lg:gap-3">
        <Link href="/" className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 font-medium hover:bg-muted"><LayoutDashboard size={18} aria-hidden="true" />Overview</Link>
        <Link href="/assets" className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 font-medium hover:bg-muted"><WalletCards size={18} aria-hidden="true" />Assets &amp; liabilities</Link>
        <Link href="/portfolio" className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 font-medium hover:bg-muted"><ChartNoAxesCombined size={18} aria-hidden="true" />Portfolio</Link>
        <Link href="/ledger" className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 font-medium hover:bg-muted"><BookOpen size={18} aria-hidden="true" />Ledger</Link>
        <Link href="/imports" className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 font-medium hover:bg-muted"><FileInput size={18} aria-hidden="true" />Imports</Link>
        <Link href="/integrations" className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 font-medium hover:bg-muted"><PlugZap size={18} aria-hidden="true" />Integrations</Link>
        <Link href="/mutual-funds" className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 font-medium hover:bg-muted"><Landmark size={18} aria-hidden="true" />Mutual funds</Link>
        <Link href="/alternatives" className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 font-medium hover:bg-muted"><Boxes size={18} aria-hidden="true" />Alternatives</Link>
        <Link href="/real-estate" className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 font-medium hover:bg-muted"><House size={18} aria-hidden="true" />Real estate</Link>
        <Link href="/other-assets" className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 font-medium hover:bg-muted"><WalletCards size={18} aria-hidden="true" />Other assets</Link>
        <Link href="/analytics" className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 font-medium hover:bg-muted"><Gauge size={18} aria-hidden="true" />Analytics</Link>
        <Link href="/ai" className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 font-medium hover:bg-muted"><Sparkles size={18} aria-hidden="true" />AI assistant</Link>
        <Link href="/exports" className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 font-medium hover:bg-muted"><Download size={18} aria-hidden="true" />Export</Link>
        <Link href="/security" className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 font-medium hover:bg-muted"><ShieldCheck size={18} aria-hidden="true" />Security</Link>
      </nav>
      <div className="mt-8 hidden space-y-3 rounded-xl bg-muted p-4 text-xs text-muted-foreground lg:block">
        <p className="font-semibold text-foreground">Private by design</p>
        <p>Manual, dated valuations. No broker connection or live market feed is active.</p>
        <p>Phase 3 / Integration centre</p>
      </div>
    </aside>
    <div className="min-w-0">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3 lg:px-10">
        <p className="text-sm text-muted-foreground">Personal wealth workspace <span className="ml-2 rounded-full bg-primary/10 px-2 py-1 text-xs text-foreground">Private</span></p>
        <div className="flex items-center gap-3"><ThemeControls /><form action={signOut}><Button variant="outline" type="submit">Sign out</Button></form></div>
      </header>
      <main id="main" className="mx-auto max-w-7xl space-y-8 px-5 py-8 lg:px-10 lg:py-10">{children}</main>
      <footer className="px-5 pb-8 text-xs text-muted-foreground lg:px-10">Values reflect your records, not investment advice. Estimates are not guaranteed outcomes.</footer>
    </div>
  </div>;
}
