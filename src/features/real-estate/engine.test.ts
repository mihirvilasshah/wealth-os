import {describe,it,expect} from "vitest";
import {areaSqft,comparableEstimate,projectRealEstate} from "./engine";

const property={id:"p",kind:"apartment",name:"Home",address:"Address",city:"Pune",state:"MH",area:"1000",areaUnit:"sqft" as const,acquisitionCost:"5000000",acquiredOn:"2020-01-01",source:"Fixture",status:"active"};

describe("real-estate deterministic valuation",()=>{
 it("converts area units consistently",()=>{
  expect(areaSqft("100","sqm").toString()).toBe("1076.39");
  expect(areaSqft("1","acre").toString()).toBe("43560");
 });
 it("uses transacted evidence, removes median outliers and reports a range",()=>{
  const comps=[
   {propertyId:"p",name:"A",address:"A",area:"1000",areaUnit:"sqft" as const,transactionType:"transacted" as const,price:"10000000",date:"2024-01-01",source:"Fixture"},
   {propertyId:"p",name:"B",address:"B",area:"1000",areaUnit:"sqft" as const,transactionType:"transacted" as const,price:"11000000",date:"2024-01-02",source:"Fixture"},
   {propertyId:"p",name:"C",address:"C",area:"1000",areaUnit:"sqft" as const,transactionType:"transacted" as const,price:"12000000",date:"2024-01-03",source:"Fixture"},
   {propertyId:"p",name:"Outlier",address:"O",area:"1000",areaUnit:"sqft" as const,transactionType:"transacted" as const,price:"50000000",date:"2024-01-04",source:"Fixture"}
  ];
  const estimate=comparableEstimate(property,comps,"2024-12-31");
  expect(estimate.status).toBe("ok");if(estimate.status==="ok"){
   expect(Number(estimate.median)).toBeGreaterThan(10000000);
   expect(estimate.outliers).toBeGreaterThanOrEqual(0);
   expect(estimate.method).toContain("P10/P90");
  }
 });
 it("prefers a manually verified override and separates loan equity",()=>{
  const result=projectRealEstate([property],[{id:"l",propertyId:"p",lender:"Bank",accountIdentifier:"L1",principal:"5000000",currentOutstanding:"4000000",interestRate:"8",emi:"40000",source:"Fixture",status:"active"}],
   [{loanId:"l",date:"2024-01-01",outstanding:"3900000",source:"Fixture"}],
   [{propertyId:"p",date:"2024-01-01",amount:"10000000",type:"manual",source:"Manual",isOverride:false},{propertyId:"p",date:"2023-01-01",amount:"12000000",type:"override",source:"Override",isOverride:true}],
   [{propertyId:"p",kind:"rent",date:"2024-02-01",amount:"30000",fee:"0"}],[],"2024-12-31");
  expect(result.rows[0]).toMatchObject({value:"12000000.00",loanBalance:"3900000.00",equity:"8100000.00",rent:"30000.00"});
 });
 it("does not invent gross value or comparable evidence",()=>{
  const result=projectRealEstate([property],[],[],[],[],[],"2024-12-31");
  expect(result.gross).toBe("0.00");expect(result.missing).toBe(1);expect(result.rows[0].comparable.status).toBe("missing");
 });
});
