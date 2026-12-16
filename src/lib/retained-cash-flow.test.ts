import { describe, expect, it } from "vitest";
import { retainedCashFlow, SERVICES_FIRM_QUARTER, THIRTEEN_WEEKS } from "./retained-cash-flow";

describe("retained cash flow guide arithmetic", () => {
  it("reproduces the professional services firm's quarter", () => {
    expect(retainedCashFlow(SERVICES_FIRM_QUARTER)).toEqual({
      retainedCashFlow: 35000,
      freeCashFlow: 30000,
      cashAfterCapexAndDividends: 15000,
      netChangeInCash: 5000,
      endingCash: 45000,
      headroom: 15000,
    });
  });

  it("goes negative when dividends exceed operating cash flow", () => {
    const r = retainedCashFlow({ ...SERVICES_FIRM_QUARTER, operatingCashFlow: 20000, dividends: 35000 });
    expect(r.retainedCashFlow).toBe(-15000);
  });

  it("matches the 13-week example's low points, headroom and weeks below the floor", () => {
    const weeks = (s: readonly number[]) => s.slice(1);
    const low = (s: readonly number[]) => Math.min(...weeks(s));
    expect(low(THIRTEEN_WEEKS.onTime)).toBe(39000);
    expect(low(THIRTEEN_WEEKS.delayed)).toBe(19000);
    expect(low(THIRTEEN_WEEKS.onTime) - THIRTEEN_WEEKS.floor).toBe(9000);
    expect(low(THIRTEEN_WEEKS.delayed) - THIRTEEN_WEEKS.floor).toBe(-11000);
    expect(weeks(THIRTEEN_WEEKS.delayed).filter((c) => c < THIRTEEN_WEEKS.floor)).toHaveLength(2);
    expect(THIRTEEN_WEEKS.onTime.at(-1)).toBe(72000);
    expect(THIRTEEN_WEEKS.delayed.at(-1)).toBe(72000);
    // The delayed $25,000 lands two weeks later: weeks 2 and 3 are $25,000 lower, nothing else moves.
    const diff = THIRTEEN_WEEKS.onTime.map((v, i) => v - THIRTEEN_WEEKS.delayed[i]);
    expect(diff).toEqual([0, 0, 25000, 25000, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  });

  it("checks the guide's other worked numbers", () => {
    expect(Math.round((1200000 / 365) * 20)).toBe(65753);
    expect((120000 / 400000) * 100).toBe(30);
    expect(250000 + 80000 - 15000).toBe(315000);
    expect(300000 - 220000).toBe(80000);
  });
});
