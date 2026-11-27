import "server-only";
import { requireAssuredUser } from "@/lib/auth";
import { allRows } from "@/features/portfolio/data";

export type IntegrationConnectionRow = {
  id: string; portfolio_id: string; provider: string; mode: string; status: string; label: string;
  scopes: string[]; key_fingerprint: string | null; last_attempt_at: string | null;
  last_success_at: string | null; last_error_code: string | null; record_count: number;
  is_live_adapter: boolean; created_at: string; updated_at: string;
};
export type IntegrationAttemptRow = {
  id: string; portfolio_id: string; connection_id: string; status: string; started_at: string;
  completed_at: string | null; error_code: string | null; cursor_value: string | null;
  record_count: number; payload: unknown;
};
export type IntegrationObservationRow = {
  id: string; portfolio_id: string; connection_id: string; provider: string;
  external_id: string; kind: string; observed_on: string; source_ref: string; payload: unknown; recorded_at: string;
};

export async function loadIntegrations(portfolioId: string) {
  const { supabase } = await requireAssuredUser();
  const [connections, attempts, observations] = await Promise.all([
    allRows<IntegrationConnectionRow>((a, b) => supabase.from("integration_connections").select("*").eq("portfolio_id", portfolioId).order("created_at").range(a, b)),
    allRows<IntegrationAttemptRow>((a, b) => supabase.from("integration_sync_attempts").select("*").eq("portfolio_id", portfolioId).order("started_at", { ascending: false }).range(a, b)),
    allRows<IntegrationObservationRow>((a, b) => supabase.from("integration_observations").select("*").eq("portfolio_id", portfolioId).order("observed_on", { ascending: false }).range(a, b))
  ]);
  return { connections, attempts, observations };
}
