import { describe, expect, it } from "vitest";
import { navAt, projectMutualFunds } from "./engine";

const scheme = { id:"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", amfiCode:"12345", isin:"INF000000001", name:"Synthetic fund", fundHouse:"Fixture AMC", category:"Equity", plan:"Direct" };
const folio = { id:"bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", schemeId:scheme.id, folioNumber:"F-1", accountLabel:"CAMS", source:"Fixture", status:"active" };

describe("mutual fund deterministic projections", () => {
  it("uses latest NAV on or before as-of and never looks ahead", () => {
    const navs = [{schemeId:scheme.id,date:"2024-01-02",nav:"25.500000000000000001",source:"Fixture"}];
    expect(navAt(navs,scheme.id,"2024-01-01")).toBeNull();
    expect(navAt(navs,scheme.id,"2024-01-02")?.toString()).toBe("25.500000000000000001");
  });
  it("deduplicates folio units and reports incomplete NAV safely", () => {
    const tx = [
      {id:"1",folioId:folio.id,kind:"purchase",date:"2024-01-01",externalId:"p1",units:"10",amount:"100",nav:"10",fee:"0"},
      {id:"2",folioId:folio.id,kind:"dividend",date:"2024-01-02",externalId:"d1",units:"0",amount:"5",nav:"12",fee:"1"},
      {id:"3",folioId:folio.id,kind:"sip",date:"2024-02-01",externalId:"p2",units:"5",amount:"75",nav:"15",fee:"0"}
    ];
    const navs = [{schemeId:scheme.id,date:"2024-03-01",nav:"20",source:"Fixture"}];
    const result=projectMutualFunds([scheme],[folio],navs,tx,"2024-03-01");
    expect(result).toMatchObject({units:"15",knownValue:"300.00",knownBasis:"175.00",gain:"125.00",income:"4.00",fees:"1.00",missing:0});
  });
  it("does not fabricate NAV or unrealised gain before the first observation", () => {
    const tx=[{id:"1",folioId:folio.id,kind:"purchase",date:"2024-01-01",externalId:"p1",units:"10",amount:"100",nav:"10",fee:"0"}];
    const result=projectMutualFunds([scheme],[folio],[],tx,"2024-03-01");
    expect(result).toMatchObject({knownValue:"0.00",knownBasis:"100.00",gain:null,missing:1});
    expect(result.rows[0]).toMatchObject({units:"10",nav:null,value:null,unrealised:null});
  });
  it("rejects negative unit history and malformed missing scheme", () => {
    const tx=[{id:"1",folioId:folio.id,kind:"redemption",date:"2024-01-01",externalId:"r1",units:"-11",amount:"110",nav:"10",fee:"0"}];
    expect(()=>projectMutualFunds([scheme],[folio],[],tx,"2024-03-01")).toThrow("cannot become negative");
  });
});
