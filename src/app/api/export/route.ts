import {requireAssuredUser} from "@/lib/auth";
import {loadPortfolio} from "@/features/portfolio/data";
import {loadLedger} from "@/features/ledger/data";
import {loadMutualFunds} from "@/features/mutual-funds/data";
import {loadAlternatives} from "@/features/alternatives/data";
import {loadRealEstate} from "@/features/real-estate/data";
import {loadOtherAssets} from "@/features/other-assets/data";

export const dynamic="force-dynamic";

export async function GET(){
 await requireAssuredUser();
 const {portfolio,records,categories}=await loadPortfolio();
 if(!portfolio){
  return Response.json({exportedAt:new Date().toISOString(),portfolio:null,records:[],note:"No portfolio exists."},{headers:{"Cache-Control":"no-store","Content-Disposition":'attachment; filename="wealthos-empty.json"' }});
 }
 const [ledger,mutualFunds,alternatives,realEstate,otherAssets]=await Promise.all([
  loadLedger(portfolio.id),loadMutualFunds(portfolio.id),loadAlternatives(portfolio.id),loadRealEstate(portfolio.id),loadOtherAssets(portfolio.id)
 ]);
 const payload={
  exportedAt:new Date().toISOString(),portfolio,
  categories,
  manualRecords:records,
  ledger,
  mutualFunds,
  alternatives,
  realEstate,
  otherAssets
 };
 const body=JSON.stringify(payload,null,2);
 return new Response(body,{
  status:200,
  headers:{
   "Content-Type":"application/json; charset=utf-8",
   "Content-Disposition":`attachment; filename="wealthos-${portfolio.id}-${new Date().toISOString().slice(0,10)}.json"`,
   "Cache-Control":"no-store",
   "X-Content-Type-Options":"nosniff"
  }
 });
}
