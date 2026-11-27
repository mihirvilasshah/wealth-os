import "server-only";
import { z } from "zod";
import { requireAssuredUser } from "@/lib/auth";
import { allRows } from "@/features/portfolio/data";
import { eventSchema, type LedgerData } from "./schema";

export async function loadLedger(portfolioId: string) {
  const { supabase } = await requireAssuredUser();
  const [accounts, instruments, entries, prices, rates, snapshots, imports] = await Promise.all([
    allRows((a, b) => supabase.from("ledger_accounts").select("*").eq("portfolio_id", portfolioId).order("id").range(a, b)),
    allRows((a, b) => supabase.from("instruments").select("*").eq("portfolio_id", portfolioId).order("id").range(a, b)),
    allRows((a, b) => supabase.from("transaction_entries").select("*").eq("portfolio_id", portfolioId).order("seq").range(a, b)),
    allRows((a, b) => supabase.from("price_entries").select("*").eq("portfolio_id", portfolioId).order("effective_on", { ascending: false }).order("created_at", { ascending: false }).order("id", { ascending: false }).range(a, b)),
    allRows((a, b) => supabase.from("fx_entries").select("*").eq("portfolio_id", portfolioId).order("effective_on", { ascending: false }).order("created_at", { ascending: false }).order("id", { ascending: false }).range(a, b)),
    allRows((a, b) => supabase.from("portfolio_snapshots").select("*").eq("portfolio_id", portfolioId).order("effective_on").order("created_at").order("id").range(a, b)),
    allRows((a, b) => supabase.from("import_jobs").select("*").eq("portfolio_id", portfolioId).order("created_at", { ascending: false }).order("id").range(a, b))
  ]);
  const data: LedgerData = {
    accounts: accounts.map((a) => ({ id: a.id, name: a.name, platform: a.platform, currency: a.currency, replacesAssetId: a.replaces_asset_id })),
    instruments: instruments.map((i) => ({ id: i.id, identifier: i.identifier, name: i.name, categoryId: i.category_id, currency: i.currency })),
    events: entries.map((e) => ({
      ...eventSchema.parse({
        accountId: e.account_id, instrumentId: e.instrument_id ?? "", toAccountId: e.to_account_id ?? "",
        kind: e.kind, date: e.occurred_on, externalId: e.external_id, quantity: e.quantity, amount: e.amount, fee: e.fee,
        receiveAmount: e.receive_amount, feeQuantity: e.fee_quantity, reversesId: e.reverses_id ?? "", source: e.source
      }),
      id: z.uuid().parse(e.id), seq: z.number().int().safe().parse(e.seq)
    })),
    prices: prices.map((p) => ({
      instrumentId: z.uuid().parse(p.instrument_id), date: z.string().parse(p.effective_on),
      price: z.string().parse(p.price), source: z.string().parse(p.source)
    })),
    rates: rates.map((r) => ({
      currency: z.string().parse(r.currency), date: z.string().parse(r.effective_on),
      rate: z.string().parse(r.rate), source: z.string().parse(r.source)
    }))
  };
  return { data, snapshots: snapshots.map((s) => ({
    id: s.id, date: s.effective_on, recordedAt: s.created_at,
    ...z.object({ assets: z.string(), liabilities: z.string(), netWorth: z.string(), missing: z.number() }).parse(s.payload)
  })), imports };
}
