/*
 * Arithmetic behind the fixed costs guide's calculator. Kept pure so the
 * article's worked example (the agency with $31,000 of monthly fixed costs) is
 * pinned by tests. Definitions follow the article: contribution margin ratio is
 * (sales - variable costs) / sales, and break-even revenue is fixed costs
 * divided by that ratio.
 */

export type FixedCostInputs = {
  fixedCosts: number;
  variableCosts: number;
  sales: number;
  /** Average monthly fee per client, for the break-even client count. */
  clientFee: number;
  openingCash: number;
  /** The balance the owner wants left in the bank. */
  buffer: number;
};

export type FixedCostScenario = {
  /** Percentage fall in sales; variable costs fall with it. */
  salesDecline: number;
  /** Extra monthly fixed cost of a new hire. */
  hireCost: number;
  /** Collections that slip past the end of the month. */
  lateInvoice: number;
};

export type FixedCostResult = {
  fixedCosts: number;
  sales: number;
  /** Null when there are no sales to take a ratio of. */
  marginRatio: number | null;
  /** Null when sales never cover the variable costs, so no revenue breaks even. */
  breakEvenRevenue: number | null;
  breakEvenClients: number | null;
  operatingProfit: number;
  closingCash: number;
  /** Extra cash needed for the closing balance to equal the buffer. */
  cashNeeded: number;
};

export const NO_SCENARIO: FixedCostScenario = { salesDecline: 0, hireCost: 0, lateInvoice: 0 };

export function fixedCostResult(i: FixedCostInputs, s: FixedCostScenario = NO_SCENARIO): FixedCostResult {
  const keep = 1 - Math.min(100, Math.max(0, s.salesDecline)) / 100;
  const sales = i.sales * keep;
  const variable = i.variableCosts * keep;
  const fixed = i.fixedCosts + s.hireCost;
  // From the unreduced month: a fall in sales leaves the ratio unchanged.
  const marginRatio = i.sales > 0 ? (i.sales - i.variableCosts) / i.sales : null;
  const reachable = marginRatio !== null && marginRatio > 0;
  const breakEvenRevenue = reachable ? fixed / marginRatio : null;
  const profit = sales - variable - fixed;
  // An invoice cannot be later than the sales it is part of.
  const closing = i.openingCash + profit - Math.min(Math.max(0, s.lateInvoice), sales);
  return {
    fixedCosts: fixed,
    sales,
    marginRatio,
    breakEvenRevenue,
    // The small allowance keeps an exact answer (7.000000001) from rounding up.
    breakEvenClients: breakEvenRevenue !== null && i.clientFee > 0 ? Math.ceil(breakEvenRevenue / i.clientFee - 1e-9) : null,
    operatingProfit: profit,
    closingCash: closing,
    cashNeeded: Math.max(0, i.buffer - closing),
  };
}

/** The article's agency, one month. */
export const AGENCY_COMMITMENTS = [
  { label: "Salaried team (including employer costs)", amount: 24000 },
  { label: "Office rent", amount: 3500 },
  { label: "Software subscriptions", amount: 1500 },
  { label: "Insurance", amount: 800 },
  { label: "Accounting and administration", amount: 1200 },
] as const;

export const AGENCY_MONTH = {
  totalOperatingCosts: 46000,
  variableCosts: 15000,
  sales: 60000,
  clientFee: 6000,
  openingCash: 15000,
  buffer: 5000,
} as const;

export const AGENCY_SCENARIO: FixedCostScenario = { salesDecline: 20, hireCost: 7500, lateInvoice: 35000 };
