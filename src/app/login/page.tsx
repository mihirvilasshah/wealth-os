import { redirect } from "next/navigation";
import { ArrowUpRight, LockKeyhole } from "lucide-react";
import { readPublicEnvironment } from "@/lib/env";
import { LoginForm, PasswordResetForm } from "./forms";
import { ThemeControls } from "@/components/theme-provider";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  if (!readPublicEnvironment().success) redirect("/setup");
  const { notice } = await searchParams;
  return <main className="mx-auto grid min-h-screen max-w-6xl items-center gap-12 px-6 py-12 lg:grid-cols-2 lg:gap-24">
    <section className="space-y-7"><p className="flex items-center gap-3 text-xl font-extrabold tracking-widest"><ArrowUpRight className="text-primary" aria-hidden="true" />WEALTHOS</p><h1 className="max-w-lg text-4xl leading-tight font-semibold tracking-tight sm:text-5xl">Your financial world.<br /><span className="text-primary">In one clear view.</span></h1><p className="max-w-md leading-relaxed text-muted-foreground">A private home for your assets, liabilities and the evidence behind every number.</p><p className="flex items-center gap-2 text-sm text-muted-foreground"><LockKeyhole size={16} aria-hidden="true" />Invite-only access. No public registration.</p><ThemeControls /></section>
    <section className="panel space-y-6"><div><h2 className="text-2xl font-semibold">Welcome back</h2><p className="mt-2 text-sm text-muted-foreground">Sign in to your private WEALTHOS workspace.</p></div>
      {notice === "invalid-link" && <p role="alert" className="text-sm text-destructive">This invitation or reset link is invalid or expired. Request a fresh link.</p>}
      <LoginForm />
      <details className="border-t pt-4"><summary className="cursor-pointer py-2 text-sm font-medium">Forgot your password?</summary><div className="pt-4"><PasswordResetForm /></div></details>
      <p className="text-xs leading-relaxed text-muted-foreground">Use only your WEALTHOS account password here. Never enter a bank, broker or exchange password, PIN or OTP.</p>
    </section>
  </main>;
}
