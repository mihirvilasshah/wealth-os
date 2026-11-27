"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getPublicEnvironment, readPublicEnvironment } from "@/lib/env";
import { serverClient } from "@/lib/supabase/server";
import { requireAssuredUser } from "@/lib/auth";
import type { FormState } from "@/features/portfolio/validation";

export async function signIn(_state: FormState, form: FormData): Promise<FormState> {
  const credentials = z.object({ email: z.email(), password: z.string().min(1).max(1024) }).safeParse(Object.fromEntries(form));
  if (!credentials.success) return { error: "Enter your WEALTHOS email and password." };
  if (!readPublicEnvironment().success) redirect("/setup");
  const supabase = await serverClient(true);
  const { error } = await supabase.auth.signInWithPassword(credentials.data);
  if (error) {
    console.error("Sign in failed", { code: error.code ?? error.name });
    return { error: "Sign in failed. Check your credentials, invitation and connection. If rate-limited, wait before retrying." };
  }
  redirect("/");
}

export async function signOut() {
  const supabase = await serverClient(true);
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (error) {
    console.error("Sign out failed", { code: error.code ?? error.name });
    throw new Error("Unable to sign out. Please try again.");
  }
  redirect("/login");
}

export async function requestPasswordReset(_state: FormState, form: FormData): Promise<FormState> {
  const email = z.email().safeParse(form.get("email"));
  if (!email.success) return { error: "Enter a valid email address." };
  const supabase = await serverClient(true);
  const { error } = await supabase.auth.resetPasswordForEmail(email.data, { redirectTo: `${getPublicEnvironment().siteUrl}/auth/confirm` });
  if (error) {
    console.error("Password reset request failed", { code: error.code ?? error.name });
    return { error: "Unable to request a reset. Wait before retrying or contact the project owner." };
  }
  return { success: "If this email has an invited account, a reset link will be sent. Check your inbox." };
}

export async function setPassword(_state: FormState, form: FormData): Promise<FormState> {
  const input = z.object({ password: z.string().min(12).max(128), confirmation: z.string() })
    .refine((value) => value.password === value.confirmation, "Passwords must match.").safeParse(Object.fromEntries(form));
  if (!input.success) return { error: "Use matching passwords of 12 to 128 characters." };
  const { supabase } = await requireAssuredUser(true);
  const { error } = await supabase.auth.updateUser({ password: input.data.password });
  if (error) {
    console.error("Password update failed", { code: error.code ?? error.name });
    return { error: "Unable to update password. Use a fresh invitation/reset link or sign in again." };
  }
  redirect("/");
}
