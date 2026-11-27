import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getPublicEnvironment } from "@/lib/env";
import type { Database } from "./database.types";

export async function serverClient(writable = false) {
  const environment = getPublicEnvironment();
  const store = await cookies();
  return createServerClient<Database>(environment.url, environment.key, {
    cookieOptions: { secure: environment.siteUrl.startsWith("https:"), sameSite: "lax" },
    cookies: {
      getAll: () => store.getAll(),
      setAll: (values) => {
        // Server Components cannot write cookies; the proxy refreshes them first.
        if (writable) for (const { name, value, options } of values) store.set(name, value, options);
      }
    }
  });
}
