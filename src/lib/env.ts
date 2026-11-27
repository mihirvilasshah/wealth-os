import { z } from "zod";

const publicEnvironment = z.object({
  url: z.url(),
  key: z.string().min(20),
  siteUrl: z.url()
}).superRefine((value, context) => {
  for (const [field, input] of [["url", value.url], ["siteUrl", value.siteUrl]] as const) {
    const url = new URL(input);
    if (url.protocol !== "https:" && !(url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname))) {
      context.addIssue({ code: "custom", path: [field], message: "HTTPS required outside localhost" });
    }
  }
});

export function readPublicEnvironment() {
  return publicEnvironment.safeParse({
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    key: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL
  });
}

export function getPublicEnvironment() {
  const result = readPublicEnvironment();
  if (!result.success) throw new Error("WEALTHOS configuration is missing or invalid. See setup instructions.");
  return result.data;
}
