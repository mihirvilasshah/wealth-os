import "server-only";
import { requireAssuredUser } from "@/lib/auth";
import type { ManualRecord } from "@/lib/finance/net-worth";

export async function allRows<T>(read: (from: number, to: number) => PromiseLike<{
  data: T[] | null; error: { code: string } | null;
}>) {
  const rows: T[] = [];
  for (let from = 0; ; from += 500) {
    const { data, error } = await read(from, from + 499);
    if (error || !data) {
      console.error("Portfolio read failed", { code: error?.code ?? "NO_DATA" });
      throw new Error("Unable to load stored portfolio data. Please try again.");
    }
    rows.push(...data);
    if (data.length < 500) return rows;
  }
}

export async function loadPortfolio() {
  const { supabase } = await requireAssuredUser();
  const { data: portfolios, error } = await supabase.from("portfolios").select("id,name").order("created_at");
  if (error) {
    console.error("Portfolio lookup failed", { code: error.code });
    throw new Error("Unable to load your portfolio.");
  }
  const { data: categories, error: categoryError } = await supabase.from("asset_categories").select("*").order("label");
  if (categoryError) {
    console.error("Category lookup failed", { code: categoryError.code });
    throw new Error("Unable to load asset categories.");
  }
  const portfolio = portfolios[0] ?? null;
  if (!portfolio) return { portfolio, categories, records: [] as ManualRecord[] };
  const [assets, valuations] = await Promise.all([
    allRows((from, to) => supabase.from("assets")
      .select("id,name,kind,category_id,source_label,archived_at").eq("portfolio_id", portfolio.id)
      .order("id").range(from, to)),
    allRows((from, to) => supabase.from("current_asset_valuations")
      .select("asset_id,amount_text,effective_on,source,created_at").eq("portfolio_id", portfolio.id)
      .order("asset_id").range(from, to))
  ]);
  const byAsset = new Map(valuations.map((value) => [value.asset_id, value]));
  const records: ManualRecord[] = assets.map((asset) => {
    if (asset.kind !== "asset" && asset.kind !== "liability") throw new Error("Invalid stored asset kind.");
    const value = byAsset.get(asset.id);
    if (value && (value.amount_text === null || !value.effective_on || !value.source || !value.created_at)) {
      throw new Error("Stored valuation is incomplete.");
    }
    return {
      id: asset.id, name: asset.name, kind: asset.kind, categoryId: asset.category_id,
      sourceLabel: asset.source_label, archivedAt: asset.archived_at,
      valuation: value && value.amount_text !== null && value.effective_on && value.source && value.created_at
        ? { amount: value.amount_text, effectiveOn: value.effective_on, source: value.source, recordedAt: value.created_at }
        : null
    };
  });
  return { portfolio, categories, records };
}
