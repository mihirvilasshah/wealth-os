"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAssuredUser } from "@/lib/auth";
import { dateSchema, type FormState } from "@/features/portfolio/validation";
import { currency, decimal, eventSchema } from "./schema";
import { parseSpreadsheet, SpreadsheetError } from "@/features/imports/parser";

function failure(error: { code?: string; message: string }, operation: string): FormState {
  console.error("Ledger operation failed", { operation, code: error.code ?? "UNKNOWN" });
  return { error: error.code === "P0001" ? error.message : "The record could not be saved. Check identifiers, ownership, dates and duplicate references." };
}
function refresh() {
  for (const path of ["/", "/assets", "/ledger", "/portfolio", "/imports"]) revalidatePath(path);
}
const label = z.string().trim().min(1).max(80);

export async function createAccount(_state: FormState, form: FormData): Promise<FormState> {
  const input = z.object({
    portfolioId: z.uuid(), name: label, platform: label, currency,
    replacesAssetId: z.union([z.uuid(), z.literal("")])
  }).safeParse(Object.fromEntries(form));
  if (!input.success) return { error: input.error.issues[0].message };
  const { supabase } = await requireAssuredUser(true);
  const { error } = await supabase.rpc("create_ledger_entity", { target: input.data.portfolioId, entity_kind: "account", data: input.data });
  if (error) return failure(error, "create_account");
  refresh();
  return { success: "Manual ledger account created. Any explicitly selected manual aggregate was archived, not added twice." };
}
export async function createInstrument(_state: FormState, form: FormData): Promise<FormState> {
  const input = z.object({
    portfolioId: z.uuid(), name: z.string().trim().min(1).max(100),
    identifier: z.string().trim().min(1).max(100), categoryId: label, currency
  }).safeParse(Object.fromEntries(form));
  if (!input.success) return { error: input.error.issues[0].message };
  const { supabase } = await requireAssuredUser(true);
  const { error } = await supabase.rpc("create_ledger_entity", { target: input.data.portfolioId, entity_kind: "instrument", data: input.data });
  if (error) return failure(error, "create_instrument");
  refresh(); return { success: "Canonical instrument created. Reuse its identifier across accounts." };
}
export async function postEvent(_state: FormState, form: FormData): Promise<FormState> {
  const target = z.uuid().safeParse(form.get("portfolioId"));
  const input = eventSchema.safeParse(Object.fromEntries(form));
  if (!target.success || !input.success) return { error: input.success ? "Invalid portfolio." : input.error.issues[0].message };
  const { supabase } = await requireAssuredUser(true);
  const { error } = await supabase.rpc("post_ledger_events", { target: target.data, rows: [input.data] });
  if (error) return failure(error, "post_event");
  refresh(); return { success: "Ledger event recorded (an identical external ID is safely idempotent)." };
}
export async function saveObservation(_state: FormState, form: FormData): Promise<FormState> {
  const input = z.object({
    portfolioId: z.uuid(), kind: z.enum(["price", "fx"]), date: dateSchema, value: decimal,
    source: z.string().trim().min(1).max(120), currency: z.union([currency, z.literal("")]),
    instrumentId: z.union([z.uuid(), z.literal("")])
  }).safeParse(Object.fromEntries(form));
  if (!input.success) return { error: input.error.issues[0].message };
  const { supabase } = await requireAssuredUser(true);
  const { error } = await supabase.rpc("save_observation", { target: input.data.portfolioId, observation_kind: input.data.kind, data: input.data });
  if (error) return failure(error, "save_observation");
  refresh(); return { success: "Dated, sourced observation saved. This is manual data, not a live quote." };
}
export async function captureSnapshot(_state: FormState, form: FormData): Promise<FormState> {
  const input = z.object({ portfolioId: z.uuid(), date: dateSchema }).safeParse(Object.fromEntries(form));
  if (!input.success) return { error: input.error.issues[0].message };
  const { supabase } = await requireAssuredUser(true);
  const { error } = await supabase.rpc("capture_portfolio_snapshot", { target: input.data.portfolioId, snapshot_date: input.data.date });
  if (error) return failure(error, "snapshot");
  refresh(); return { success: "Immutable snapshot captured from stored records; inspect its coverage before comparison." };
}
export async function parseImport(form: FormData) {
  await requireAssuredUser(true);
  const file = form.get("file");
  if (!(file instanceof File) || file.size > 2 * 1024 * 1024) return { error: "Select a CSV/XLSX file up to 2 MB." };
  try {
    return { grid: parseSpreadsheet(new Uint8Array(await file.arrayBuffer()), file.name) };
  } catch (error) {
    if (!(error instanceof SpreadsheetError)) throw error;
    console.error("Spreadsheet rejected", { code: "INVALID_SPREADSHEET" });
    return { error: `File rejected: ${error.message}` };
  }
}
export async function stageImport(target: string, rows: unknown): Promise<FormState & { jobId?: string }> {
  const input = z.array(eventSchema).min(1).max(200).safeParse(rows);
  if (!z.uuid().safeParse(target).success || !input.success) return { error: input.success ? "Invalid portfolio." : input.error.issues[0].message };
  const { supabase } = await requireAssuredUser(true);
  const { data, error } = await supabase.rpc("stage_ledger_import", { target, source_name: "Reviewed CSV/XLSX", rows: input.data });
  if (error) return failure(error, "stage_import");
  refresh(); return { jobId: data, success: "Review stored. Confirm only after checking every row and duplicate decision." };
}
export async function confirmImport(_state: FormState, form: FormData): Promise<FormState> {
  const input = z.object({ portfolioId: z.uuid(), jobId: z.uuid(), confirmed: z.literal("on") }).safeParse(Object.fromEntries(form));
  if (!input.success) return { error: "Explicit confirmation is required." };
  const { supabase } = await requireAssuredUser(true);
  const job = await supabase.from("import_jobs").select("draft").eq("id", input.data.jobId).eq("portfolio_id", input.data.portfolioId).eq("status", "review").single();
  if (job.error) return failure(job.error, "load_review");
  const rows = z.array(eventSchema).safeParse(job.data.draft);
  if (!rows.success) {
    console.error("Ledger operation failed", { operation: "confirm_import", code: "INVALID_REVIEW" });
    return { error: "Stored review is invalid. Stage a corrected review." };
  }
  const { data, error } = await supabase.rpc("post_ledger_events", { target: input.data.portfolioId, rows: rows.data, review_job: input.data.jobId });
  if (error) return failure(error, "confirm_import");
  refresh(); return { success: `Import confirmed atomically: ${data} new events. Existing matching IDs were not duplicated.` };
}
