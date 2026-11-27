"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error("Page failed", { digest: error.digest ?? "unavailable" }); }, [error]);
  return <main className="mx-auto max-w-xl space-y-5 px-6 py-20"><h1 className="text-2xl font-semibold">We couldn&apos;t load your records</h1><p>No substitute balances are shown. Check your connection and database configuration, then retry.</p><Button onClick={reset}>Try again</Button></main>;
}
