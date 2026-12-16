// Sample data and callout logic for the homepage hero's demo card (handoff
// 25-hero-v4). Pure functions of "today", so the card never shows stale
// dates: week 0 is the Monday of the current week, and the hire scenario
// starts on the first Monday of the month two months ahead.
//
// All names and figures are placeholders from the handoff's shared ledger and
// must add up: the traced week's rows sum to its closing balance
// (hero-demo.test.ts checks it). Balances are in thousands of dollars.

/** 26 weekly closing balances, $K. */
export const WEEKS_K = [
  471.9, 409.4, 452.7, 441.3, 428.8, 366.1, 299.8, 236.5, 371.3, 315.7, 321.3, 308.8, 315.7, 352.4, 301.9, 338.6,
  327.0, 284.3, 341.7, 329.0, 312.5, 268.9, 334.8, 322.1, 309.6, 266.3,
] as const;

export const SCALE_MAX_K = 550;
export const FLOOR_K = 250;
/** The lowest week in the forecast (below the floor). */
export const LOW_WEEK = 7;
/** The week whose number the "Where does this number come from?" callout traces. */
export const TRACE_WEEK = 8;
export const HIRE_MONTHLY = 8000;
const PER_WEEK_K = (HIRE_MONTHLY * 12) / 52 / 1000;

export const DESKTOP_WEEKS = 26;
export const MOBILE_WEEKS = 13;

export type Tone = "ink" | "gain" | "loss";
export interface CalloutRow {
  label: string;
  value: string;
  tone: Tone;
}
export interface Callout {
  title: string;
  rows: CalloutRow[];
  total?: { label: string; value: string };
  note: string;
}
export type Question = "tight" | "trace" | "hire";

export const money = (k: number) => "$" + Math.round(k * 1000).toLocaleString("en-US");
export const signed = (k: number) => (k >= 0 ? "+" : "−") + "$" + Math.round(Math.abs(k) * 1000).toLocaleString("en-US");

/** Monday of the week containing `today`, at local midnight. */
export function weekZero(today: Date): Date {
  const d = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const offset = (d.getDay() + 6) % 7; // Monday = 0
  d.setDate(d.getDate() - offset);
  return d;
}

export function weekStart(today: Date, i: number): Date {
  const d = weekZero(today);
  d.setDate(d.getDate() + 7 * i);
  return d;
}

const short = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: undefined });

export function weekLabel(today: Date, i: number): string {
  return short(weekStart(today, i));
}

/** The month the hire starts: two months after today's month. */
export function hireMonth(today: Date): Date {
  return new Date(today.getFullYear(), today.getMonth() + 2, 1);
}

export function hireMonthName(today: Date): string {
  return hireMonth(today).toLocaleDateString("en-US", { month: "long" });
}

/** First week whose Monday falls in the hire month. */
export function hireWeek(today: Date): number {
  const m = hireMonth(today);
  for (let i = 0; i < DESKTOP_WEEKS; i++) {
    const d = weekStart(today, i);
    if (d.getFullYear() === m.getFullYear() && d.getMonth() === m.getMonth()) return i;
  }
  return DESKTOP_WEEKS;
}

/** Balances with the hire, cumulative from the hire week. */
export function withHire(today: Date, n: number): number[] {
  const h = hireWeek(today);
  return WEEKS_K.slice(0, n).map((v, i) => (i >= h ? Math.round((v - (i - h + 1) * PER_WEEK_K) * 10) / 10 : v));
}

/** Month labels for the axis: the first week of each new month. */
export function monthTicks(today: Date, n: number): { label: string; index: number }[] {
  const ticks: { label: string; index: number }[] = [];
  let last = -1;
  for (let i = 0; i < n; i++) {
    const d = weekStart(today, i);
    if (d.getMonth() !== last) {
      last = d.getMonth();
      // Week 0 may start late in a month; label it anyway so the axis opens with a month.
      ticks.push({ label: d.toLocaleDateString("en-US", { month: "short" }), index: i });
    }
  }
  return ticks;
}

export function traceCallout(today: Date): Callout {
  return {
    title: "Week of " + weekLabel(today, TRACE_WEEK),
    rows: [
      { label: "Opening balance", value: money(WEEKS_K[TRACE_WEEK - 1]), tone: "ink" },
      { label: "Halvorsen Logistics annual invoice", value: "+$164,200", tone: "gain" },
      { label: "Customer payments", value: "+$38,400", tone: "gain" },
      { label: "Payroll", value: "−$61,900", tone: "loss" },
      { label: "Rent", value: "−$5,900", tone: "loss" },
    ],
    total: { label: "Closing balance", value: money(WEEKS_K[TRACE_WEEK]) },
    note: "Every number breaks down into the payments behind it.",
  };
}

/** The traced week's rows, in $K, for the ledger check. */
export const TRACE_ROWS_K = [164.2, 38.4, -61.9, -5.9] as const;

export function weekCallout(today: Date, w: number): Callout {
  if (w === TRACE_WEEK) return traceCallout(today);
  const rows: CalloutRow[] = [{ label: "Closing balance", value: money(WEEKS_K[w]), tone: "ink" }];
  if (w > 0) {
    const delta = WEEKS_K[w] - WEEKS_K[w - 1];
    rows.push({ label: "Change from last week", value: signed(delta), tone: delta >= 0 ? "gain" : "loss" });
  }
  return { title: "Week of " + weekLabel(today, w), rows, note: "In Zensus, every week drills down to its days and the payments behind them." };
}

export function questionCallout(today: Date, q: Question, n: number): Callout {
  if (q === "trace") return traceCallout(today);
  if (q === "tight") {
    return {
      title: "Week of " + weekLabel(today, LOW_WEEK),
      rows: [
        { label: "Closing balance", value: money(WEEKS_K[LOW_WEEK]), tone: "loss" },
        { label: "Your floor", value: money(FLOOR_K), tone: "ink" },
      ],
      note: "The lowest week in the forecast, and below your floor. Zensus alerts you in Slack once it falls within the next 30 days.",
    };
  }
  const h = hireWeek(today);
  const base = WEEKS_K.slice(0, n);
  const hired = withHire(today, n);
  let bi = Math.min(h, n - 1);
  let si = bi;
  for (let i = h; i < n; i++) {
    if (base[i] < base[bi]) bi = i;
    if (hired[i] < hired[si]) si = i;
  }
  const crosses = hired[si] < FLOOR_K;
  return {
    title: "Hire at $8,000 a month from " + weekLabel(today, h),
    rows: [
      { label: "Lowest week, current plan", value: money(base[bi]) + " · " + weekLabel(today, bi), tone: "ink" },
      { label: "Lowest week, with the hire", value: money(hired[si]) + " · " + weekLabel(today, si), tone: crosses ? "loss" : "gain" },
    ],
    note: crosses
      ? "That crosses your $250K floor, so Zensus would alert you before it happens."
      : "Still above your $250K floor.",
  };
}
