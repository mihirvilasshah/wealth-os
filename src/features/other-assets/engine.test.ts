import {describe,it,expect} from "vitest";
import {projectOtherAssets,allocationSummary} from "./engine";

describe("Phase 7 other assets and alerts",()=>{
 it("shows known value, missing observations and income without inventing yield",()=>{
  const positions=[
   {id:"a",kind:"fd",name:"FD",institution:"Bank",currency:"INR",quantity:"0",principal:"100000",interestRate:"7",maturityOn:"2025-01-01",source:"Fixture",status:"active"},
   {id:"b",kind:"personal_use",name:"Car",institution:"Dealer",currency:"INR",quantity:"1",principal:"800000",interestRate:"0",maturityOn:null,source:"Fixture",status:"active"}
  ];
  const result=projectOtherAssets(positions,[{positionId:"a",date:"2024-01-01",value:"105000",source:"Fixture"}],
   [{positionId:"a",kind:"interest",date:"2024-02-01",amount:"700",fee:"0"}],"2024-12-31",
   {maturityDays:60,valuationStaleDays:30,syncStaleHours:24,enabled:true});
  expect(result).toMatchObject({known:"105000.00",missing:1,income:"700.00",fees:"0.00"});
  expect(result.alerts[0]).toContain("FD");
 });
 it("aggregates allocation categories deterministically and ignores missing/negative values",()=>{
  expect(allocationSummary([{kind:"cash",value:"100"},{kind:"cash",value:"50"},{kind:"equity",value:"50"}]))
   .toEqual([{kind:"cash",amount:"150.00",percent:"75.00"},{kind:"equity",amount:"50.00",percent:"25.00"}]);
  expect(allocationSummary([{kind:"cash",value:"0"},{kind:"equity",value:"-1"}])).toEqual([]);
 });
});
