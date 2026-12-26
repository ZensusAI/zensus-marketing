import { describe, expect, it } from "vitest";
import { AGENCY_COMMITMENTS, AGENCY_MONTH, AGENCY_SCENARIO, NO_SCENARIO, fixedCostResult } from "./fixed-costs";

// Every figure here is quoted in src/content/blog/fixed-costs.mdx.
const fixedCosts = AGENCY_COMMITMENTS.reduce((sum, c) => sum + c.amount, 0);
const month = { ...AGENCY_MONTH, fixedCosts };
const only = (key: keyof typeof AGENCY_SCENARIO) => ({ ...NO_SCENARIO, [key]: AGENCY_SCENARIO[key] });

describe("the fixed costs guide's agency", () => {
  it("gets $31,000 from both methods", () => {
    expect(fixedCosts).toBe(31000);
    expect(AGENCY_MONTH.totalOperatingCosts - AGENCY_MONTH.variableCosts).toBe(31000);
  });

  it("breaks even at $41,333, or 7 clients, and makes $14,000", () => {
    const r = fixedCostResult(month);
    expect(r.marginRatio).toBe(0.75);
    expect(r.breakEvenRevenue).toBeCloseTo(41333.33, 2);
    expect(r.breakEvenClients).toBe(7);
    expect(r.operatingProfit).toBe(14000);
    expect(r.closingCash).toBe(29000);
    expect(r.cashNeeded).toBe(0);
  });

  it.each([
    [10, 9500],
    [20, 5000],
    [30, 500],
    [40, -4000],
  ])("a %i%% sales decline leaves $%i of operating profit", (salesDecline, profit) => {
    expect(fixedCostResult(month, { ...NO_SCENARIO, salesDecline }).operatingProfit).toBeCloseTo(profit, 6);
  });

  it("needs 9 clients after the hire, and loses $2,500 if sales also fall 20%", () => {
    const r = fixedCostResult(month, only("hireCost"));
    expect(r.breakEvenRevenue).toBeCloseTo(51333.33, 2);
    expect(r.breakEvenClients).toBe(9);
    expect(r.operatingProfit).toBe(6500);
    expect(fixedCostResult(month, { ...AGENCY_SCENARIO, lateInvoice: 0 }).operatingProfit).toBe(-2500);
  });

  it("ends $6,000 short on a late invoice with profit unchanged, and needs $11,000 to keep $5,000", () => {
    const r = fixedCostResult(month, only("lateInvoice"));
    expect(r.operatingProfit).toBe(14000);
    expect(r.closingCash).toBe(-6000);
    expect(r.cashNeeded).toBe(11000);
  });
});

describe("edge cases", () => {
  it("has no break-even when sales do not cover variable costs, or there are no sales", () => {
    expect(fixedCostResult({ ...month, variableCosts: 60000 }).breakEvenRevenue).toBeNull();
    expect(fixedCostResult({ ...month, sales: 0 }).marginRatio).toBeNull();
    expect(fixedCostResult({ ...month, clientFee: 0 }).breakEvenClients).toBeNull();
  });

  it("does not round an exact client count up", () => {
    expect(fixedCostResult({ ...month, fixedCosts: 31500 }).breakEvenClients).toBe(7);
  });

  it("caps a late invoice at the month's sales", () => {
    expect(fixedCostResult(month, { ...NO_SCENARIO, lateInvoice: 90000 }).closingCash).toBe(-31000);
  });
});
