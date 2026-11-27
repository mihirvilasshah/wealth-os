"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAssuredUser } from "@/lib/auth";
import type { FormState } from "@/features/portfolio/validation";
import { decryptCredential, encryptCredential } from "./crypto";
import { readBalanceAdapter, AdapterError, type Credential } from "./adapters";
import { providers, providerById, type ProviderId } from "./providers";
import type { Json } from "@/lib/supabase/database.types";

const providerSchema = z.enum(providers.map((p) => p.id) as [ProviderId, ...ProviderId[]]);
function refresh() { revalidatePath("/integrations"); revalidatePath("/"); }
function failure(error: unknown, operation: string): FormState {
  if (error instanceof AdapterError) {
    console.error("Integration operation failed", { operation, code: error.code });
    return { error: error.code === "UNSAFE_KEY" ? "Connection rejected: use a read-only key with no trading, withdrawal or transfer permissions."
      : error.code === "AUTH_FAILED" ? "Provider rejected the credential or read scope." : error.code === "RATE_LIMITED"
        ? "Provider rate limit reached. No financial data was changed." : "Provider retrieval failed. No financial data was changed." };
  }
  if (error instanceof Error) {
    if (error.message === "INTEGRATION_KEY_MISSING") return { error: "Server integration encryption key is not configured." };
    if (error.message === "INTEGRATION_KEY_INVALID") return { error: "Server integration encryption key is invalid." };
  }
  console.error("Integration operation failed", { operation, code: "UNEXPECTED" });
  return { error: "The integration request could not be completed safely." };
}

export async function createIntegration(_state: FormState, form: FormData): Promise<FormState> {
  const input = z.object({
    portfolioId: z.uuid(), provider: providerSchema, mode: z.enum(["api", "import", "manual"]),
    label: z.string().trim().min(1).max(100),
    readOnly: z.union([z.literal("on"), z.literal("")]).default("")
  }).safeParse(Object.fromEntries(form));
  if (!input.success) return { error: input.error.issues[0].message };
  const provider = providerById(input.data.provider)!;
  if (input.data.mode !== provider.mode) return { error: "Use the provider's documented integration mode." };
  if (input.data.mode === "api" && (input.data.readOnly !== "on" || provider.status === "unverified")) {
    return { error: "Live adapter setup requires an explicit read-only declaration and a verifiable provider adapter." };
  }
  const { supabase } = await requireAssuredUser(true);
  const { data, error } = await supabase.rpc("create_integration_connection", {
    target: input.data.portfolioId, provider: input.data.provider, mode: input.data.mode,
    label: input.data.label, scopes: input.data.mode === "api" ? ["balances:read"] : []
  });
  if (error) return failure(error, "create_connection");
  refresh(); return { success: `Connection record created (${data}). It is not live until a real read succeeds.` };
}

export async function storeIntegrationSecret(_state: FormState, form: FormData): Promise<FormState> {
  const input = z.object({
    portfolioId: z.uuid(), connectionId: z.uuid(),
    apiKey: z.string().trim().min(1).max(512),
    secret: z.string().trim().min(1).max(512),
    accessToken: z.string().trim().max(512).optional(),
    readOnly: z.literal("on")
  }).safeParse(Object.fromEntries(form));
  if (!input.success) return { error: "Provide all credential fields and confirm read-only use. Account passwords, OTPs and PINs are not accepted." };
  if (input.data.apiKey === input.data.secret) return { error: "API key and secret must be different values." };
  const credential: Credential = { apiKey: input.data.apiKey, secret: input.data.secret, accessToken: input.data.accessToken || undefined };
  const { supabase } = await requireAssuredUser(true);
  try {
    const envelope = encryptCredential(credential);
    const { error } = await supabase.rpc("store_integration_secret", {
      target: input.data.portfolioId, connection: input.data.connectionId,
      ciphertext: `\\x${envelope.ciphertext.toString("hex")}`, nonce: `\\x${envelope.nonce.toString("hex")}`, key_version: envelope.keyVersion, fingerprint: envelope.fingerprint
    });
    if (error) return failure(error, "store_secret");
  } catch (error) { return failure(error, "store_secret"); }
  refresh(); return { success: "Read-only credential envelope stored server-side. It will not be shown again. Verify with an actual provider read." };
}

export async function syncIntegration(_state: FormState, form: FormData): Promise<FormState> {
  const input = z.object({ portfolioId: z.uuid(), connectionId: z.uuid() }).safeParse(Object.fromEntries(form));
  if (!input.success) return { error: "Invalid integration." };
  const { supabase } = await requireAssuredUser(true);
  const connection = await supabase.from("integration_connections").select("provider,mode,status").eq("id", input.data.connectionId).eq("portfolio_id", input.data.portfolioId).single();
  if (connection.error || !connection.data || connection.data.mode !== "api") return { error: "Live API connection not found." };
  const provider = providerById(connection.data.provider as ProviderId);
  if (!provider || provider.status !== "live-adapter") return { error: "This provider has no verified live adapter." };
  const call = async (status: "started" | "succeeded" | "failed" | "partial", errorCode: string, count: number, payload: Json) =>
    supabase.rpc("record_integration_attempt", {
      target: input.data.portfolioId, connection: input.data.connectionId, attempt_status: status,
      error_code: errorCode, record_count: count, cursor_value: "", observation_payload: payload
    });
  await call("started", "", 0, {});
  const secret = await supabase.rpc("get_integration_secret", { target: input.data.portfolioId, connection: input.data.connectionId });
  if (secret.error || !secret.data?.length) return { error: "Store read-only credentials before verification." };
  try {
    const row = secret.data[0] as { ciphertext: string; nonce: string; key_version: number };
    const bytes = (value: string) => Buffer.from(value.replace(/^\\x/, ""), "hex");
    const credential = decryptCredential(bytes(row.ciphertext), bytes(row.nonce), row.key_version);
    const observations = await readBalanceAdapter(provider.id, credential);
    if (!observations.length) {
      await call("partial", "EMPTY_HISTORY", 0, { reason: "Provider returned no positive balances." });
      return { success: "Provider read succeeded but returned no positive holdings. No financial records were changed." };
    }
    const result = await supabase.rpc("record_integration_observations", {
      target: input.data.portfolioId, connection: input.data.connectionId,
      observed_on: new Date().toISOString().slice(0, 10),
      observations: observations.map((o) => ({ externalId: o.externalId, kind: o.kind, sourceRef: o.sourceRef, payload: o.payload }))
    });
    if (result.error) return failure(result.error, "store_observations");
    const recorded = z.number().safeParse(result.data);
    await call("succeeded", "", recorded.success ? recorded.data : observations.length, { provider: provider.id, count: observations.length });
    refresh();
    return { success: `Real provider read succeeded. ${observations.length} balance/holding observations were reconciled; no ledger or financial values were written.` };
  } catch (error) {
    const adapter = error instanceof AdapterError ? error.code : error instanceof Error && error.message.startsWith("INTEGRATION_") ? error.message : "UNEXPECTED";
    await call("failed", adapter, 0, {});
    return failure(error, "sync");
  }
}

export async function disconnectIntegration(_state: FormState, form: FormData): Promise<FormState> {
  const input = z.object({ portfolioId: z.uuid(), connectionId: z.uuid() }).safeParse(Object.fromEntries(form));
  if (!input.success) return { error: "Invalid integration." };
  const { supabase } = await requireAssuredUser(true);
  const { error } = await supabase.rpc("disconnect_integration", { target: input.data.portfolioId, connection: input.data.connectionId });
  if (error) return failure(error, "disconnect");
  refresh(); return { success: "Integration revoked locally. Stored credential was deleted; provider-side key authorization must also be revoked at the provider." };
}
