"use client";

import { createBrowserClient } from "@supabase/ssr";
import { getPublicEnvironment } from "@/lib/env";
import type { Database } from "./database.types";

export function browserClient() {
  const environment = getPublicEnvironment();
  return createBrowserClient<Database>(environment.url, environment.key, {
    cookieOptions: { secure: environment.siteUrl.startsWith("https:"), sameSite: "lax" }
  });
}
