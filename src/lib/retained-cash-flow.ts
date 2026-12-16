/*
 * Arithmetic behind the retained cash flow guide's calculator. Kept pure so
 * the article's worked example (the professional services firm's quarter) is
 * pinned by tests. Definitions follow the article: retained cash flow is
 * operating cash flow minus cash dividends paid; free cash flow is operating
 * cash flow minus capital expenditures.
 */

export type RetainedCashFlowInputs = {
  beginningCash: number;
  netIncome: number;
  operatingCashFlow: number;
  /** Cash dividends paid, or owner cash distributions. */
  dividends: number;
  capex: number;
  debtRepayments: number;
  minimumReserve: number;
};

export type RetainedCashFlowResult = {
  retainedCashFlow: number;
  freeCashFlow: number;
  /** Operating cash flow less capital expenditures and dividends. */
  cashAfterCapexAndDividends: number;
  /** Assumes no other investing or financing cash flows. */
  netChangeInCash: number;
  endingCash: number;
  /** Ending cash minus the minimum reserve; negative means below it. */
  headroom: number;
};

export function retainedCashFlow(i: RetainedCashFlowInputs): RetainedCashFlowResult {
  const retained = i.operatingCashFlow - i.dividends;
  const afterCapex = retained - i.capex;
  const netChange = afterCapex - i.debtRepayments;
  const ending = i.beginningCash + netChange;
  return {
    retainedCashFlow: retained,
    freeCashFlow: i.operatingCashFlow - i.capex,
    cashAfterCapexAndDividends: afterCapex,
    netChangeInCash: netChange,
    endingCash: ending,
    headroom: ending - i.minimumReserve,
  };
}

/** The article's professional services firm, one quarter. The $30,000 reserve
    is the minimum cash reserve the article gives the same firm. */
export const SERVICES_FIRM_QUARTER: RetainedCashFlowInputs = {
  beginningCash: 40000,
  netIncome: 80000,
  operatingCashFlow: 50000,
  dividends: 15000,
  capex: 20000,
  debtRepayments: 10000,
  minimumReserve: 30000,
};

/** Weekly closing cash for the article's 13-week example (opening, then weeks 1 to 13). */
export const THIRTEEN_WEEKS = {
  onTime: [45000, 55000, 52000, 44000, 39000, 51000, 46000, 59000, 53000, 65000, 58000, 70000, 62000, 72000],
  delayed: [45000, 55000, 27000, 19000, 39000, 51000, 46000, 59000, 53000, 65000, 58000, 70000, 62000, 72000],
  floor: 30000,
} as const;
