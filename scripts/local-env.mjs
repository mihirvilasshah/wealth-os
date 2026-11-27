import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const status = JSON.parse(execFileSync(process.execPath, ["node_modules/supabase/dist/supabase.js", "status", "-o", "json"], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }));
const content = [
  `NEXT_PUBLIC_SUPABASE_URL=${status.API_URL}`,
  `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=${status.PUBLISHABLE_KEY}`,
  "NEXT_PUBLIC_SITE_URL=http://127.0.0.1:3000",
  ""
].join("\n");
writeFileSync(".env.local", content, { flag: "wx" });
console.log("Created ignored .env.local with local public configuration. No server secret saved.");
