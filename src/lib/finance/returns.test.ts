import { describe, expect, it } from "vitest";
import { cagr, D, daysBetween, xirr } from "./returns";

describe("dated decimal returns", () => {
  const flows = [
    { date: "2008-01-01", amount: "-10000" }, { date: "2008-03-01", amount: "2750" },
    { date: "2008-10-30", amount: "4250" }, { date: "2009-02-15", amount: "3250" }, { date: "2009-04-01", amount: "2750" }
  ];
  it("matches the published Excel XIRR example and has a scale-aware residual", () => {
    for (const scale of ["0.000000000001", "1", "100000000000000000"]) {
      const scaled = flows.map((f) => ({ ...f, amount: new D(f.amount).times(scale).toString() }));
      const result = xirr(scaled);
      expect(result.status).toBe("ok");
      if (result.status !== "ok") throw new Error(result.reason);
      expect(new D(result.rate).minus("0.3733625335188315").abs().lt("1e-8")).toBe(true);
      const residual = scaled.reduce((sum, f) => sum.plus(new D(f.amount).div(new D(1).plus(result.rate).pow(new D(daysBetween(flows[0].date, f.date)).div(365)))), new D(0));
      const magnitude = scaled.reduce((sum, f) => sum.plus(new D(f.amount).abs()), new D(0));
      expect(residual.abs().div(magnitude).lt("1e-10")).toBe(true);
    }
  });
  it("distinguishes multiple, tangent and absent roots", () => {
    const annual = (amounts: string[]) => amounts.map((amount, i) => ({ date: `${2021 + i}-01-01`, amount }));
    expect(xirr(annual(["-100", "230", "-132"])).status).toBe("multiple-roots");
    const tangent = xirr(annual(["-100", "220", "-121"]));
    expect(tangent.status).toBe("ok");
    if (tangent.status === "ok") expect(new D(tangent.rate).minus(".1").abs().lt("1e-8")).toBe(true);
    expect(xirr(annual(["-100", "50", "-100"])).status).toBe("no-root");
  });
  it("reports invalid/cancelling flows and bounded complexity explicitly", () => {
    expect(xirr([{ date: "2021-01-01", amount: "1" }]).status).toBe("invalid");
    expect(xirr([{ date: "2021-01-01", amount: "1" }, { date: "2021-01-01", amount: "-1" }]).status).toBe("multiple-roots");
    expect(xirr(Array.from({ length: 90 }, (_, i) => ({ date: `${2000 + i}-01-01`, amount: i % 2 ? "100" : "-100" }))).status).toBe("limit");
    expect(() => xirr([{ date: "2021-02-30", amount: "1" }])).toThrow("Invalid financial date");
  });
  it("annualises CAGR with actual days, not guessed year counts", () => {
    expect(cagr("100", "121", "2021-01-01", "2023-01-01")).toEqual({ status: "ok", rate: "0.100000000000" });
    expect(cagr("0", "121", "2021-01-01", "2023-01-01").status).toBe("invalid");
    expect(cagr("100", "121", "2023-01-01", "2023-01-01").status).toBe("invalid");
  });
  it("does not mistake tiny discounted magnitudes for roots when flows have very different scales", () => {
    const distant = xirr([{ date: "2021-01-01", amount: "-0.000000000000000001" }, { date: "2121-01-01", amount: "1000000000000000000" }]);
    const expected = cagr("0.000000000000000001", "1000000000000000000", "2021-01-01", "2121-01-01");
    expect(distant.status).toBe("ok");
    if (distant.status === "ok" && expected.status === "ok") expect(new D(distant.rate).minus(expected.rate).abs().lt("1e-8")).toBe(true);
    expect(xirr([{ date: "2021-01-01", amount: "-0.000000000000000001" }, { date: "2022-01-01", amount: "1000000000000000000" }]).status).toBe("no-root");
  });
});
