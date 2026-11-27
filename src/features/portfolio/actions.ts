"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAssuredUser } from "@/lib/auth";
import { assetSchema, valuationSchema, type FormState } from "./validation";

function failure(error: { code?: string; message: string }, operation: string): FormState {
  console.error("Portfolio mutation failed", { operation, code: error.code ?? "UNKNOWN" });
  return { error: error.code === "P0001" && ["Write limit reached. Try again next minute.",
    "This manual aggregate was replaced by a ledger account and cannot be restored"].includes(error.message)
    ? error.message : "The change could not be saved. Check your access and inputs, then try again." };
}

function refresh() {
  revalidatePath("/");
  revalidatePath("/assets");
}

export async function createPortfolio(_state: FormState, form: FormData): Promise<FormState> {
  const name = z.string().trim().min(1).max(80).safeParse(form.get("name"));
  if (!name.success) return { error: "Enter a portfolio name between 1 and 80 characters." };
  const { supabase } = await requireAssuredUser(true);
  const { error } = await supabase.rpc("create_portfolio", { portfolio_name: name.data });
  if (error) return failure(error, "create_portfolio");
  refresh();
  return { success: "Portfolio created." };
}

export async function createManualAsset(_state: FormState, form: FormData): Promise<FormState> {
  const input = assetSchema.safeParse(Object.fromEntries(form));
  if (!input.success) return { error: input.error.issues[0].message };
  const value = input.data;
  const { supabase } = await requireAssuredUser(true);
  const { error } = await supabase.rpc("create_manual_asset", {
    target_portfolio: value.portfolioId, asset_name: value.name, asset_kind: value.kind,
    category: value.categoryId, platform_label: value.sourceLabel,
    ...(value.amount ? { valuation_amount: value.amount } : {}),
    valuation_date: value.effectiveOn, valuation_source: value.source
  });
  if (error) return failure(error, "create_asset");
  refresh();
  return { success: "Record saved. It is a manual valuation, not a transaction import." };
}

export async function addValuation(_state: FormState, form: FormData): Promise<FormState> {
  const input = valuationSchema.safeParse(Object.fromEntries(form));
  if (!input.success) return { error: input.error.issues[0].message };
  const value = input.data;
  const { supabase } = await requireAssuredUser(true);
  const { error } = await supabase.rpc("add_manual_valuation", {
    target_asset: value.assetId, target_portfolio: value.portfolioId,
    valuation_amount: value.amount, valuation_date: value.effectiveOn, valuation_source: value.source
  });
  if (error) return failure(error, "add_valuation");
  refresh();
  return { success: "Valuation added. Previous values remain in history." };
}

const recordIdentity = z.object({ assetId: z.uuid(), portfolioId: z.uuid() });

export async function updateMetadata(_state: FormState, form: FormData): Promise<FormState> {
  const input = recordIdentity.extend({
    name: z.string().trim().min(1).max(100),
    sourceLabel: z.string().trim().min(1).max(80)
  }).safeParse(Object.fromEntries(form));
  if (!input.success) return { error: "Enter a valid name and source." };
  const { supabase } = await requireAssuredUser(true);
  const { error } = await supabase.from("assets")
    .update({ name: input.data.name, source_label: input.data.sourceLabel })
    .eq("id", input.data.assetId).eq("portfolio_id", input.data.portfolioId).select("id").single();
  if (error) return failure(error, "update_metadata");
  refresh();
  return { success: "Details updated." };
}

export async function setArchived(_state: FormState, form: FormData): Promise<FormState> {
  const input = recordIdentity.extend({ archive: z.enum(["yes", "no"]) }).safeParse(Object.fromEntries(form));
  if (!input.success) return { error: "Invalid record." };
  const { supabase } = await requireAssuredUser(true);
  const { error } = await supabase.from("assets")
    .update({ archived_at: input.data.archive === "yes" ? new Date().toISOString() : null })
    .eq("id", input.data.assetId).eq("portfolio_id", input.data.portfolioId).select("id").single();
  if (error) return failure(error, "archive");
  refresh();
  return { success: input.data.archive === "yes" ? "Archived; history retained and excluded from totals." : "Record restored." };
}
