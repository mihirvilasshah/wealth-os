import "server-only";
import { requireAssuredUser } from "@/lib/auth";
import { allRows } from "@/features/portfolio/data";

export type MutualFundSchemeRow = { id: string; source: string; amfi_code: string | null; isin: string | null; name: string; fund_house: string; category: string; plan: string };
export type MutualFundFolioRow = { id: string; scheme_id: string; folio_number: string; account_label: string; source: string; status: string };
export type MutualFundNavRow = { schemeId: string; date: string; nav: string; source: string };
export type MutualFundTransactionRow = { id: string; folioId: string; kind: string; date: string; externalId: string; units: string; amount: string; nav: string; fee: string; source: string };
export type MutualFundDocumentRow = { id: string; storage_path: string; original_name: string; mime_type: string; byte_size: number; sha256: string; source: string; status: string; extraction_method: string; extraction_error_code: string | null; payload: unknown; created_at: string };

type NavRaw = { scheme_id:string; effective_on:string; nav:string|null; source:string; source_ref:string };
type TransactionRaw = { id:string; folio_id:string; kind:string; occurred_on:string; external_id:string; units:string|null; amount:string|null; nav:string|null; fee:string|null; source:string };

export async function loadMutualFunds(portfolioId: string) {
  const { supabase } = await requireAssuredUser();
  const [schemes, folios, navs, transactions, documents] = await Promise.all([
    allRows<MutualFundSchemeRow>((a,b) => supabase.from("mutual_fund_schemes").select("*").eq("portfolio_id",portfolioId).order("name").range(a,b)),
    allRows<MutualFundFolioRow>((a,b) => supabase.from("mutual_fund_folios").select("*").eq("portfolio_id",portfolioId).order("folio_number").range(a,b)),
    allRows<NavRaw>((a,b) => supabase.from("mf_nav_entries").select("scheme_id,effective_on,nav,source,source_ref").eq("portfolio_id",portfolioId).order("effective_on",{ascending:false}).range(a,b)),
    allRows<TransactionRaw>((a,b) => supabase.from("mf_transaction_entries").select("*").eq("portfolio_id",portfolioId).order("occurred_on").range(a,b)),
    allRows<MutualFundDocumentRow>((a,b) => supabase.from("mutual_fund_documents").select("*").eq("portfolio_id",portfolioId).order("created_at",{ascending:false}).range(a,b))
  ]);
  const validatedNavs:MutualFundNavRow[] = navs.map((n) => {
    if (!n.nav) throw new Error("Stored MF NAV is incomplete.");
    return {schemeId:n.scheme_id,date:n.effective_on,nav:n.nav,source:n.source};
  });
  const validatedTransactions:MutualFundTransactionRow[] = transactions.map((t) => {
    if (!t.units || !t.amount || !t.nav || !t.fee) throw new Error("Stored MF transaction is incomplete.");
    return {id:t.id,folioId:t.folio_id,kind:t.kind,date:t.occurred_on,externalId:t.external_id,units:t.units,amount:t.amount,nav:t.nav,fee:t.fee,source:t.source};
  });
  return { schemes, folios, navs:validatedNavs, transactions:validatedTransactions, documents };
}
