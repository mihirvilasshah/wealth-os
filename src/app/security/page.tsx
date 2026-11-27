import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { MfaForm } from "@/features/security/mfa-form";
import { ThemeControls } from "@/components/theme-provider";
import { signOut } from "@/app/login/actions";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function SecurityPage() {
  const { supabase } = await requireUser();
  const [factors, assurance] = await Promise.all([
    supabase.auth.mfa.listFactors(), supabase.auth.mfa.getAuthenticatorAssuranceLevel()
  ]);
  if (factors.error || assurance.error) {
    console.error("Security settings read failed", { code: factors.error?.code ?? assurance.error?.code });
    throw new Error("Unable to load session security.");
  }
  const factorId = factors.data.totp.find((factor) => factor.status === "verified")?.id ?? null;
  const assured = assurance.data.currentLevel === "aal2";
  return <main className="mx-auto max-w-2xl space-y-6 px-6 py-12">
    <div className="flex flex-wrap items-center justify-between gap-4"><Link href="/" className="font-bold tracking-widest">WEALTHOS</Link><ThemeControls /><form action={signOut}><Button variant="outline">Sign out</Button></form></div>
    <h1 className="text-3xl font-semibold">Account security</h1>
    <section className="panel space-y-5"><h2 className="text-xl font-semibold">Two-factor authentication</h2><MfaForm factorId={factorId} assured={assured} /></section>
    <section className="panel space-y-3"><h2 className="font-semibold">Privacy boundaries</h2><p className="text-sm text-muted-foreground">Portfolio access is enforced by database membership policies. No broker credentials, financial-account passwords, external AI or financial document uploads are used in Phase 1.</p><Link className="text-sm text-primary underline" href="/auth/password">Change WEALTHOS password</Link></section>
    {(!factorId || assured) && <Link href="/" className="inline-block py-3 text-primary underline">Back to overview</Link>}
  </main>;
}
