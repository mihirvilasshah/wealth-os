"use client";

import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import type { FormState } from "@/features/portfolio/validation";

export function FormFeedback({ state }: { state: FormState }) {
  return <div aria-live="polite">
    {state.error && <p role="alert" className="rounded-lg border border-destructive/40 p-3 text-sm text-destructive">{state.error}</p>}
    {state.success && <p role="status" className="rounded-lg bg-primary/10 p-3 text-sm">{state.success}</p>}
  </div>;
}

export function SubmitButton({ children, variant = "default" }: { children: React.ReactNode; variant?: "default" | "outline" | "destructive" }) {
  const { pending } = useFormStatus();
  return <Button className="min-h-11" type="submit" variant={variant} disabled={pending}>{pending ? "Saving..." : children}</Button>;
}
