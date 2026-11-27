import "server-only";
import { redirect } from "next/navigation";
import { readPublicEnvironment } from "@/lib/env";
import { serverClient } from "@/lib/supabase/server";

export async function requireUser(writable = false) {
  if (!readPublicEnvironment().success) redirect("/setup");
  const supabase = await serverClient(writable);
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    if (error && error.name !== "AuthSessionMissingError") console.error("Authentication failed", { code: error.code ?? error.name });
    redirect("/login");
  }
  return { supabase, user: data.user };
}

export async function requireAssuredUser(writable = false) {
  const context = await requireUser(writable);
  const { data, error } = await context.supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (error) {
    console.error("Assurance check failed", { code: error.code ?? error.name });
    throw new Error("Unable to verify session security. Please sign in again.");
  }
  if (data.nextLevel === "aal2" && data.currentLevel !== "aal2") redirect("/security");
  return context;
}
