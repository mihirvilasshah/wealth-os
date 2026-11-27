"use server";

import { createHash } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAssuredUser } from "@/lib/auth";
import type { FormState } from "@/features/portfolio/validation";
import { dateSchema } from "@/features/portfolio/validation";
import { parseSpreadsheet, SpreadsheetError } from "@/features/imports/parser";
import { D } from "@/lib/finance/returns";
import type { Json } from "@/lib/supabase/database.types";

const decimal = z.string().regex(/^-?\d{1,18}(\.\d{1,18})?$/, "Use a bounded decimal string.");
const positiveDecimal = z.string().regex(/^\d{1,18}(\.\d{1,18})?$/, "Use a bounded non-negative decimal string.");

function refresh() { revalidatePath("/mutual-funds"); revalidatePath("/"); }
function failure(error: { code?: string; message: string }, operation: string): FormState {
  console.error("Mutual fund operation failed", { operation, code: error.code ?? "UNKNOWN" });
  return { error: error.code === "P0001" ? error.message : "The mutual-fund record could not be saved safely." };
}

export async function createMutualFundScheme(_state: FormState, form: FormData): Promise<FormState> {
  const input = z.object({
    portfolioId:z.uuid(), source:z.enum(["manual","cams","kfintech","mf_central","amfi","groww","fundzbazar"]),
    amfiCode:z.string().trim().max(30).default(""), isin:z.string().trim().max(12).default(""),
    name:z.string().trim().min(1).max(160), fundHouse:z.string().trim().min(1).max(160),
    category:z.string().trim().min(1).max(80), plan:z.enum(["Regular","Direct"])
  }).safeParse(Object.fromEntries(form));
  if (!input.success) return { error: input.error.issues[0].message };
  if (!input.data.amfiCode && !input.data.isin) return { error: "AMFI code or ISIN is required." };
  const { supabase } = await requireAssuredUser(true);
  const { error } = await supabase.rpc("create_mutual_fund_scheme", {
    target:input.data.portfolioId, source:input.data.source, amfi_code:input.data.amfiCode, isin:input.data.isin,
    name:input.data.name, fund_house:input.data.fundHouse, category:input.data.category, plan:input.data.plan
  });
  if (error) return failure(error,"create_scheme");
  refresh(); return { success:"Mutual fund scheme reconciled by AMFI code/ISIN; no duplicate scheme was created." };
}

export async function createMutualFundFolio(_state: FormState, form: FormData): Promise<FormState> {
  const input = z.object({ portfolioId:z.uuid(), schemeId:z.uuid(), folioNumber:z.string().trim().min(1).max(80),
    accountLabel:z.string().trim().min(1).max(100), source:z.string().trim().min(1).max(120) }).safeParse(Object.fromEntries(form));
  if (!input.success) return { error:input.error.issues[0].message };
  const { supabase } = await requireAssuredUser(true);
  const { error } = await supabase.rpc("create_mutual_fund_folio", {
    target:input.data.portfolioId, scheme:input.data.schemeId, folio_number:input.data.folioNumber,
    account_label:input.data.accountLabel, source:input.data.source
  });
  if (error) return failure(error,"create_folio");
  refresh(); return { success:"Folio reconciled. The same scheme+folio reference is reused instead of duplicated." };
}

export async function addMutualFundNav(_state: FormState, form: FormData): Promise<FormState> {
  const input = z.object({ portfolioId:z.uuid(), schemeId:z.uuid(), date:dateSchema, nav:positiveDecimal,
    source:z.string().trim().min(1).max(120) }).safeParse(Object.fromEntries(form));
  if (!input.success) return { error:input.error.issues[0].message };
  if (new D(input.data.nav).lte(0)) return { error:"NAV must be positive." };
  const { supabase } = await requireAssuredUser(true);
  const { error } = await supabase.rpc("add_mutual_fund_nav", {
    target:input.data.portfolioId, scheme:input.data.schemeId, effective_on:input.data.date,
    nav:input.data.nav, source:input.data.source
  });
  if (error) return failure(error,"add_nav");
  refresh(); return { success:"Dated NAV observation saved. Missing history remains incomplete." };
}

export async function recordMutualFundTransaction(_state: FormState, form: FormData): Promise<FormState> {
  const input = z.object({
    portfolioId:z.uuid(), folioId:z.uuid(), kind:z.enum(["purchase","sip","redemption","dividend","switch_in","switch_out","corporate_action"]),
    date:dateSchema, externalId:z.string().trim().min(1).max(160), units:decimal, amount:positiveDecimal,
    nav:positiveDecimal, fee:positiveDecimal, source:z.string().trim().min(1).max(120)
  }).safeParse(Object.fromEntries(form));
  if (!input.success) return { error:input.error.issues[0].message };
  const { supabase } = await requireAssuredUser(true);
  const { error } = await supabase.rpc("record_mutual_fund_transaction", {
    target:input.data.portfolioId, folio:input.data.folioId, kind:input.data.kind, occurred_on:input.data.date,
    external_id:input.data.externalId, units:input.data.units, amount:input.data.amount,
    nav:input.data.nav, fee:input.data.fee, source:input.data.source
  });
  if (error) return failure(error,"record_mf_transaction");
  refresh(); return { success:"Mutual-fund transaction saved atomically or matched to an identical stable folio reference." };
}

export async function stageMutualFundDocument(_state: FormState, form: FormData) {
  const portfolioId = z.uuid().safeParse(form.get("portfolioId"));
  const source = z.string().trim().min(1).max(120).safeParse(form.get("source"));
  const file = form.get("file");
  if (!portfolioId.success || !source.success) return { error:"Invalid portfolio or document source." };
  if (!(file instanceof File) || file.size<1 || file.size>10*1024*1024) return { error:"Select a document between 1 byte and 10 MB." };
  const mime = file.type;
  if (!["application/pdf","text/csv","application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","image/jpeg","image/png"].includes(mime)) {
    return { error:"Only PDF, CSV, XLSX, JPEG and PNG are accepted." };
  }
  const { supabase } = await requireAssuredUser(true);
  const bytes = new Uint8Array(await file.arrayBuffer());
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  const storagePath = `${portfolioId.data}/${crypto.randomUUID()}-${file.name.replace(/[^A-Za-z0-9_.-]/g,"_").slice(0,180)}`;
  const upload = await supabase.storage.from("financial-documents").upload(storagePath, bytes, { contentType:mime, upsert:false });
  if (upload.error) return failure(upload.error,"upload_document");
  let status:"review"|"unsupported"|"rejected" = "unsupported";
  let method:"none"|"csv"|"xlsx"|"pdf_text"|"ocr" = "none";
  let errorCode:string|null = null;
  let preview:{headers:string[];rowCount:number}|null = null;
  if (mime==="text/csv" || mime==="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") {
    try {
      const grid = parseSpreadsheet(bytes,file.name);
      status="review"; method=mime==="text/csv"?"csv":"xlsx";
      preview={headers:grid.headers,rowCount:grid.rows.length};
    } catch (error) {
      status="rejected"; errorCode=error instanceof SpreadsheetError?"INVALID_SPREADSHEET":"DOCUMENT_PARSE_FAILED";
      return { error:error instanceof Error?`Document rejected: ${error.message}`:"Document rejected safely." };
    }
  } else if (mime==="application/pdf") {
    method="pdf_text"; errorCode="PDF_TEXT_EXTRACTION_NOT_IMPLEMENTED";
  } else {
    method="ocr"; errorCode="OCR_NOT_IMPLEMENTED";
  }
  const payload:Json = preview ? { preview:{ headers:preview.headers,rowCount:preview.rowCount } } : {};
  const { error } = await supabase.rpc("record_mutual_fund_document", {
    target:portfolioId.data, storage_path:storagePath, original_name:file.name, mime_type:mime,
    byte_size:file.size, sha256, source:source.data, status, extraction_method:method,
    extraction_error_code:errorCode ?? "", payload
  });
  if (error) return failure(error,"record_document");
  refresh();
  if (status==="review") return { success:"Document stored privately and parsed into a bounded preview. No financial records were written; map and confirm later.", preview };
  return { success:"Document stored privately, but text/OCR extraction is not implemented. No financial records were written and no extraction result is implied.", preview:null };
}
