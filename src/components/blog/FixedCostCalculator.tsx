import { useId, useState, type ReactNode } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { AGENCY_COMMITMENTS, AGENCY_MONTH, AGENCY_SCENARIO, NO_SCENARIO, fixedCostResult, type FixedCostResult } from "@/lib/fixed-costs";
import { FOCUS_RING, SQUIRCLE } from "./PostCard";
import { NUMBER_TYPE, TABLE, TABLE_CELL, TABLE_HEAD_CELL, TABLE_HEAD_ROW, TABLE_ROW } from "./BlogTable";

/*
 * The fixed costs guide's calculator. It opens on the guide's own agency with
 * no scenario selected, so the prerendered HTML shows the numbers the article
 * quotes. Arithmetic lives in lib/fixed-costs.ts, pinned by tests.
 */

// A function, not a constant: SQUIRCLE comes from PostCard, which loads the
// blog post list, which loads this file (see WorkingCapitalTools).
const frame = () => cn("not-prose my-9 rounded-[24px] border border-border bg-card p-5 min-[760px]:p-7", SQUIRCLE);
const EYEBROW = "font-mono text-[12px] font-semibold uppercase tracking-[0.14em] text-primary";
const LEGEND = "mb-1 text-[15px] font-semibold text-foreground";
const usd = (n: number) => {
  const r = Math.round(n);
  return (r < 0 ? "−" : "") + "$" + Math.abs(r).toLocaleString("en-US");
};

type Method = "add" | "subtract";
type ScenarioKey = keyof typeof AGENCY_SCENARIO;

const START = {
  method: "add" as Method,
  commitments: AGENCY_COMMITMENTS.map((c) => c.amount as number),
  month: { ...AGENCY_MONTH } as Record<keyof typeof AGENCY_MONTH, number>,
  amounts: { ...AGENCY_SCENARIO },
  on: { salesDecline: false, hireCost: false, lateInvoice: false },
};

function NumberField({ label, value, onChange, step = 100, max }: { label: string; value: number; onChange: (n: number) => void; step?: number; max?: number }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id} className="text-[13.5px] font-medium text-foreground">
        {label}
      </Label>
      <Input
        id={id}
        type="number"
        inputMode="decimal"
        min={0}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Math.min(max ?? Infinity, Math.max(0, Number(e.target.value) || 0)))}
        className="tabular-nums"
      />
    </div>
  );
}

function ScenarioToggle({ label, checked, onCheckedChange, children }: { label: string; checked: boolean; onCheckedChange: (on: boolean) => void; children: ReactNode }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-3 rounded-[16px] border border-border p-4">
      <div className="flex items-center gap-2.5">
        <Checkbox id={id} className="rounded-[5px]" checked={checked} onCheckedChange={(c) => onCheckedChange(c === true)} />
        <Label htmlFor={id} className="text-[14.5px] font-semibold text-foreground">
          {label}
        </Label>
      </div>
      {children}
    </div>
  );
}

const ROWS: { label: string; value: (r: FixedCostResult) => string; bad?: (r: FixedCostResult) => boolean }[] = [
  { label: "Total fixed costs", value: (r) => usd(r.fixedCosts) },
  { label: "Monthly sales", value: (r) => usd(r.sales) },
  { label: "Contribution margin ratio", value: (r) => (r.marginRatio === null ? "n/a" : `${Math.round(r.marginRatio * 1000) / 10}%`) },
  { label: "Break-even revenue", value: (r) => (r.breakEvenRevenue === null ? "n/a" : usd(r.breakEvenRevenue)) },
  { label: "Break-even clients", value: (r) => (r.breakEvenClients === null ? "n/a" : r.breakEvenClients.toLocaleString("en-US")) },
  { label: "Operating profit", value: (r) => usd(r.operatingProfit), bad: (r) => Math.round(r.operatingProfit) < 0 },
  { label: "Closing cash", value: (r) => usd(r.closingCash), bad: (r) => Math.round(r.closingCash) < 0 },
  { label: "Extra cash needed to keep the buffer", value: (r) => usd(r.cashNeeded), bad: (r) => Math.round(r.cashNeeded) > 0 },
];

/** Fixed costs two ways, break-even, and a what-if month beside the current one. */
export function FixedCostCalculator() {
  const [v, setV] = useState(START);
  const setMonth = (key: keyof typeof AGENCY_MONTH) => (n: number) => setV((p) => ({ ...p, month: { ...p.month, [key]: n } }));
  const setAmount = (key: ScenarioKey) => (n: number) => setV((p) => ({ ...p, amounts: { ...p.amounts, [key]: n } }));
  const toggle = (key: ScenarioKey) => (on: boolean) => setV((p) => ({ ...p, on: { ...p.on, [key]: on } }));

  const fixedCosts =
    v.method === "add" ? v.commitments.reduce((sum, n) => sum + n, 0) : Math.max(0, v.month.totalOperatingCosts - v.month.variableCosts);
  const inputs = { ...v.month, fixedCosts };
  const current = fixedCostResult(inputs);
  const scenario = fixedCostResult(inputs, {
    salesDecline: v.on.salesDecline ? v.amounts.salesDecline : NO_SCENARIO.salesDecline,
    hireCost: v.on.hireCost ? v.amounts.hireCost : NO_SCENARIO.hireCost,
    lateInvoice: v.on.lateInvoice ? v.amounts.lateInvoice : NO_SCENARIO.lateInvoice,
  });

  const method = (id: Method, label: string) => (
    <button
      type="button"
      aria-pressed={v.method === id}
      onClick={() => setV((p) => ({ ...p, method: id }))}
      className={cn(
        "rounded-full border px-4 py-2 text-[13.5px] font-semibold transition-colors",
        FOCUS_RING,
        v.method === id ? "border-forest bg-forest text-forest-foreground" : "border-border text-foreground hover:bg-muted",
      )}
    >
      {label}
    </button>
  );

  return (
    <section aria-label="Fixed cost and break-even calculator" className={frame()}>
      <div className="flex items-start justify-between gap-4">
        <p className={EYEBROW}>Fixed cost and break-even calculator</p>
        <button
          type="button"
          onClick={() => setV(START)}
          className={cn("flex-none rounded-sm text-[13.5px] font-semibold text-sage-dark underline underline-offset-4", FOCUS_RING)}
        >
          Reset
        </button>
      </div>

      <div role="group" aria-label="How to work out fixed costs" className="mt-4 flex flex-wrap gap-2">
        {method("add", "Add up commitments")}
        {method("subtract", "Subtract variable costs")}
      </div>

      <div className="mt-5 grid gap-6 min-[760px]:grid-cols-2">
        <fieldset className="flex min-w-0 flex-col gap-3">
          <legend className={LEGEND}>Monthly costs</legend>
          {v.method === "add" ? (
            AGENCY_COMMITMENTS.map((c, i) => (
              <NumberField
                key={c.label}
                label={c.label}
                value={v.commitments[i]}
                onChange={(n) => setV((p) => ({ ...p, commitments: p.commitments.map((old, j) => (j === i ? n : old)) }))}
              />
            ))
          ) : (
            <NumberField label="Total operating costs" value={v.month.totalOperatingCosts} onChange={setMonth("totalOperatingCosts")} />
          )}
          <NumberField label="Variable costs" value={v.month.variableCosts} onChange={setMonth("variableCosts")} />
        </fieldset>
        <fieldset className="flex min-w-0 flex-col gap-3">
          <legend className={LEGEND}>Sales and cash</legend>
          <NumberField label="Monthly sales" value={v.month.sales} onChange={setMonth("sales")} step={1000} />
          <NumberField label="Average client fee per month" value={v.month.clientFee} onChange={setMonth("clientFee")} />
          <NumberField label="Opening bank balance" value={v.month.openingCash} onChange={setMonth("openingCash")} step={1000} />
          <NumberField label="Buffer to keep in the bank" value={v.month.buffer} onChange={setMonth("buffer")} step={1000} />
        </fieldset>
      </div>

      <fieldset className="mt-6 min-w-0">
        <legend className={cn(LEGEND, "mb-3")}>Scenario</legend>
        <div className="grid gap-3 min-[760px]:grid-cols-3">
          <ScenarioToggle label="Sales decline" checked={v.on.salesDecline} onCheckedChange={toggle("salesDecline")}>
            <NumberField label="Fall in sales (%)" value={v.amounts.salesDecline} onChange={setAmount("salesDecline")} step={5} max={100} />
          </ScenarioToggle>
          <ScenarioToggle label="New hire" checked={v.on.hireCost} onCheckedChange={toggle("hireCost")}>
            <NumberField label="Full monthly cost" value={v.amounts.hireCost} onChange={setAmount("hireCost")} step={500} />
          </ScenarioToggle>
          <ScenarioToggle label="Late invoice" checked={v.on.lateInvoice} onCheckedChange={toggle("lateInvoice")}>
            <NumberField label="Amount paid next month" value={v.amounts.lateInvoice} onChange={setAmount("lateInvoice")} step={1000} />
          </ScenarioToggle>
        </div>
      </fieldset>

      <div aria-live="polite" className="mt-6 overflow-x-auto rounded-[16px] border border-border">
        <table className={TABLE}>
          <thead>
            <tr className={TABLE_HEAD_ROW}>
              <th scope="col" className={TABLE_HEAD_CELL}>
                Result
              </th>
              <th scope="col" className={cn(TABLE_HEAD_CELL, "text-right")}>
                Current month
              </th>
              <th scope="col" className={cn(TABLE_HEAD_CELL, "text-right")}>
                Scenario
              </th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row.label} className={TABLE_ROW}>
                <th scope="row" className={cn(TABLE_CELL, "font-medium text-foreground")}>
                  {row.label}
                </th>
                {[current, scenario].map((r, i) => (
                  <td key={i} className={cn(TABLE_CELL, NUMBER_TYPE, "text-right", row.bad?.(r) && "font-semibold text-[#B4452A]")}>
                    {row.value(r)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-[12.5px] leading-snug text-muted-foreground">
        Closing cash assumes every cost is paid within the month and every invoice is collected, except the late one. Variable costs fall in
        step with sales.
      </p>
    </section>
  );
}
