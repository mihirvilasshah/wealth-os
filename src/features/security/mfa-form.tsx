"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { browserClient } from "@/lib/supabase/browser";
import { Button } from "@/components/ui/button";

type Enrollment = { id: string; qrCode: string; secret: string };

export function MfaForm({ factorId, assured }: { factorId: string | null; assured: boolean }) {
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function enroll() {
    setError("");
    setBusy(true);
    const { data, error } = await browserClient().auth.mfa.enroll({ factorType: "totp", issuer: "WEALTHOS" });
    setBusy(false);
    if (error) {
      setError("Unable to start enrollment. Check your connection or remove stale unverified factors in Supabase.");
      return;
    }
    setEnrollment({ id: data.id, qrCode: data.totp.qr_code, secret: data.totp.secret });
  }

  async function verify(form: FormData) {
    const code = String(form.get("code") ?? "");
    const id = factorId ?? enrollment?.id;
    if (!id || !/^\d{6}$/.test(code)) { setError("Enter the 6-digit code from your WEALTHOS authenticator."); return; }
    setError("");
    setBusy(true);
    const { error } = await browserClient().auth.mfa.challengeAndVerify({ factorId: id, code });
    setBusy(false);
    if (error) { setError("Verification failed. Use a current code and wait before retrying if rate-limited."); return; }
    setEnrollment(null);
    router.replace("/");
    router.refresh();
  }

  return <div className="space-y-5">
    {assured ? <p role="status">Two-factor authentication is enabled and this session is verified.</p> : <>
      {!factorId && !enrollment && <><p className="text-sm text-muted-foreground">Add an authenticator app for WEALTHOS. After verification, portfolio RLS also requires a two-factor session. Keep access to your authenticator; recovery requires the project owner&apos;s verified administrative process.</p><Button disabled={busy} onClick={enroll}>{busy ? "Starting..." : "Set up two-factor authentication"}</Button></>}
      {enrollment && <div className="space-y-4"><p>Scan this code in your authenticator app. Keep the setup secret private.</p><Image unoptimized src={enrollment.qrCode} alt="WEALTHOS authenticator enrollment QR code" width={220} height={220} className="rounded-lg bg-white p-3" /><details><summary className="cursor-pointer text-sm">Enter setup key manually instead</summary><code className="mt-3 block break-all rounded bg-muted p-3">{enrollment.secret}</code></details></div>}
      {(factorId || enrollment) && <form action={verify} className="space-y-4"><label>WEALTHOS authenticator code<input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required /></label><Button type="submit" disabled={busy}>{busy ? "Verifying..." : "Verify authenticator"}</Button></form>}
    </>}
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
  </div>;
}
