import {describe,it,expect} from "vitest";
import {projectAlternatives,projectRetirement} from "./engine";

describe("Phase 5 alternative and retirement projections",()=>{
 it("separates contributions, distributions, income and missing valuation",()=>{
  const alternative={id:"a",kind:"aif",name:"AIF",issuer:"Manager",currency:"INR",commitment:"1000",source:"Statement",status:"active"};
  const events=[
   {investmentId:"a",kind:"capital_call",date:"2024-01-01",amount:"100",fee:"2"},
   {investmentId:"a",kind:"distribution",date:"2024-02-01",amount:"30",fee:"0"},
   {investmentId:"a",kind:"income",date:"2024-03-01",amount:"5",fee:"1"}
  ];
  const result=projectAlternatives([alternative],events,[{investmentId:"a",date:"2024-04-01",amount:"90",source:"Fixture"}],"2024-04-01");
  expect(result).toMatchObject({value:"90.00",contributions:"100.00",distributions:"30.00",income:"4.00",fees:"3.00",gain:"20.00",missing:0});
 });
 it("withholds alternative gain and XIRR for missing valuation",()=>{
  const alternative={id:"a",kind:"private_equity",name:"PE",issuer:"Manager",currency:"INR",commitment:"500",source:"Statement",status:"active"};
  const result=projectAlternatives([alternative],[{investmentId:"a",kind:"contribution",date:"2024-01-01",amount:"50",fee:"0"}],[],"2024-04-01");
  expect(result.gain).toBeNull();expect(result.missing).toBe(1);expect(result.xirr.status).toBe("invalid");
 });
 it("tracks retirement components and dated balances without estimating missing values",()=>{
  const account={id:"r",kind:"epf",name:"EPF",accountIdentifier:"UAN",institution:"EPFO",source:"Passbook",openedOn:null,status:"active"};
  const events=[
   {accountId:"r",kind:"employee_contribution",date:"2024-01-01",amount:"100",fee:"0"},
   {accountId:"r",kind:"employer_contribution",date:"2024-01-01",amount:"100",fee:"0"},
   {accountId:"r",kind:"interest",date:"2024-02-01",amount:"10",fee:"0"},
   {accountId:"r",kind:"withdrawal",date:"2024-03-01",amount:"20",fee:"1"}
  ];
  const result=projectRetirement([account],events,[{accountId:"r",date:"2024-04-01",amount:"190",source:"Fixture"}],"2024-04-01");
  expect(result).toMatchObject({known:"190.00",contributions:"200.00",interest:"10.00",withdrawals:"21.00",fees:"1.00",missing:0,missingBalance:false});
 });
 it("reports missing retirement balance as partial, not zero",()=>{
  const account={id:"r",kind:"nps",name:"NPS",accountIdentifier:"PRAN",institution:"CRA",source:"Statement",openedOn:null,status:"active"};
  const result=projectRetirement([account],[{accountId:"r",kind:"employee_contribution",date:"2024-01-01",amount:"100",fee:"0"}],[],"2024-04-01");
  expect(result.known).toBe("0.00");expect(result.missing).toBe(1);expect(result.missingBalance).toBe(true);expect(result.rows[0].current).toBeNull();
 });
});
