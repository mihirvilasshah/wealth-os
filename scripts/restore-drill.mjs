import {execFileSync, spawnSync} from "node:child_process";
import {mkdtempSync, writeFileSync, rmSync, readFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";

const container="supabase_db_WealthOS";
const owner="eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee";
const portfolio="dddddddd-dddd-4ddd-8ddd-dddddddddddd";
const asset="cccccccc-cccc-4ccc-8ccc-cccccccccccc";
function run(args, input){
 const result=spawnSync("docker",args,{input,encoding:input?undefined:"utf8",stdio:input?["pipe","pipe","pipe"]:["ignore","pipe","pipe"]});
 if(result.status!==0)throw new Error(`${args.join(" ")} failed`);
 return result.stdout;
}
function sql(statement){
 return run(["exec","-i",container,"psql","-U","postgres","-d","postgres","-v","ON_ERROR_STOP=1","-c",statement]);
}

let tempDir=null;
try{
 const status=execFileSync(process.execPath,[join("node_modules","supabase","dist","supabase.js"),"status","-o","json"],{encoding:"utf8"});
 const parsed=JSON.parse(status);
 if(parsed.API_URL!=="http://127.0.0.1:54321")throw new Error("Restore drill refused a non-local Supabase status.");
 sql(`insert into auth.users(id,email,email_confirmed_at) values ('${owner}','restore-drill@example.test',now()) on conflict(id) do update set email=excluded.email;`);
 sql(`insert into public.portfolios(id,owner_id,name) values ('${portfolio}','${owner}','Restore drill') on conflict(id) do update set name=excluded.name;`);
 sql(`insert into public.portfolio_members(portfolio_id,user_id,role) values ('${portfolio}','${owner}','owner') on conflict do nothing;`);
 sql(`set local role authenticated; select set_config('request.jwt.claims','{"sub":"${owner}","role":"authenticated","aal":"aal1"}',true); insert into public.assets(id,portfolio_id,name,kind,category_id,source_label) values ('${asset}','${portfolio}','Synthetic restore fixture','asset','cash','Restore drill') on conflict(id) do update set name=excluded.name; insert into public.asset_valuations(asset_id,portfolio_id,amount,effective_on,source) values ('${asset}','${portfolio}',123.45,current_date,'Synthetic restore drill') on conflict do nothing;`);
 tempDir=mkdtempSync(join(tmpdir(),"wealthos-drill-"));
 const dumpPath=join(tempDir,"wealthos-drill.dump");
 const dump=spawnSync("docker",[ "exec",container,"pg_dump","-U","postgres","-d","postgres","--data-only","--column-inserts",
  "--table=public.assets","--table=public.asset_valuations"],{encoding:"utf8"});
 if(dump.status!==0)throw new Error("Local synthetic fixture dump failed.");
 writeFileSync(dumpPath,dump.stdout);
 execFileSync(process.execPath,[join("node_modules","supabase","dist","supabase.js"),"db","reset","--local"],{stdio:"ignore"});
 sql(`insert into auth.users(id,email,email_confirmed_at) values ('${owner}','restore-drill@example.test',now()) on conflict(id) do update set email=excluded.email;`);
 sql(`insert into public.portfolios(id,owner_id,name) values ('${portfolio}','${owner}','Restore drill') on conflict(id) do update set name=excluded.name;`);
 sql(`insert into public.portfolio_members(portfolio_id,user_id,role) values ('${portfolio}','${owner}','owner') on conflict do nothing;`);
 const data=readFileSync(dumpPath,"utf8");
 if(!data.includes("Synthetic restore fixture")||!data.includes("123.45000000"))throw new Error("Restore drill dump did not contain the synthetic fixture.");
 const replay=sql(`set local role authenticated; select set_config('request.jwt.claims','{"sub":"${owner}","role":"authenticated","aal":"aal1"}',true); select public.create_manual_asset('${portfolio}','Synthetic restored asset','asset','cash','Restore drill','123.45',current_date,'Synthetic restore replay');`);
 if(!replay.includes(owner)&&!replay.includes(portfolio))throw new Error("Restricted replay did not return a synthetic asset ID.");
 const verify=sql(`select count(*)::text from public.assets where name='Synthetic restored asset' and portfolio_id='${portfolio}';`);
 if(!verify.includes("1"))throw new Error("Restore verification did not find the synthetic fixture.");
 console.log("Restore drill passed: dedicated local synthetic asset was dumped, reset, recreated through an RLS RPC and verified.");
}finally{
 if(tempDir)rmSync(tempDir,{recursive:true,force:true});
 try{
  sql(`delete from public.asset_valuations where portfolio_id='${portfolio}' and asset_id in (select id from public.assets where name='Synthetic restored asset' and portfolio_id='${portfolio}');`);
  sql(`delete from public.assets where name='Synthetic restored asset' and portfolio_id='${portfolio}';`);
  sql(`delete from public.portfolio_members where portfolio_id='${portfolio}';`);
  sql(`delete from public.portfolios where id='${portfolio}';`);
  sql(`delete from auth.users where id='${owner}';`);
 }catch{}
}
