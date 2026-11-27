import { NextResponse, type NextRequest } from "next/server";
import { serverClient } from "@/lib/supabase/server";
import { getPublicEnvironment } from "@/lib/env";

export async function GET(request: NextRequest) {
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type");
  const siteUrl = getPublicEnvironment().siteUrl;
  if (!tokenHash || !["invite", "recovery"].includes(type ?? "")) {
    return NextResponse.redirect(new URL("/login?notice=invalid-link", siteUrl));
  }
  const supabase = await serverClient(true);
  const { error } = await supabase.auth.verifyOtp({
    token_hash: tokenHash,
    type: type === "invite" ? "invite" : "recovery"
  });
  if (error) {
    console.error("Invitation/reset verification failed", { code: error.code ?? error.name });
    return NextResponse.redirect(new URL("/login?notice=invalid-link", siteUrl));
  }
  return NextResponse.redirect(new URL("/auth/password", siteUrl));
}
