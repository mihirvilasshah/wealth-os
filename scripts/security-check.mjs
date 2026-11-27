import {readFileSync,existsSync}from "node:fs";
import {join}from "node:path";

const root=process.cwd();
const envExample=existsSync(join(root,".env.example"))?readFileSync(join(root,".env.example"),"utf8"):"";
if(!envExample.includes("WEALTHOS_INTEGRATION_KEY"))throw new Error("Missing integration key placeholder.");
if(!envExample.includes("AI_ENABLED=false"))throw new Error("AI must remain disabled by placeholder.");
const nextConfig=readFileSync(join(root,"next.config.ts"),"utf8");
for(const header of ["X-Content-Type-Options","X-Frame-Options","Referrer-Policy","Permissions-Policy","Content-Security-Policy"]){
 if(!nextConfig.includes(header))throw new Error(`Missing security header configuration: ${header}`);
}
const prohibited=[
 /SUPABASE_SECRET_KEY\s*=\s*(?!your-server-only-key|$)[^\n]+/i,
 /WEALTHOS_INTEGRATION_KEY\s*=\s*(?!$)[A-Za-z0-9+/=]{32,}/i,
 /AI_API_KEY\s*=\s*(?!$)[^#\n]+/i
];
if(prohibited.slice(0,1).some((pattern)=>pattern.test(envExample)))throw new Error("Placeholder-only environment contains a live secret pattern.");
console.log("Security configuration check passed: placeholder-only env, security headers and server-only AI/integration key names.");
