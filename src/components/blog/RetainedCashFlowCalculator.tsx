import { useId, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { retainedCashFlow, SERVICES_FIRM_QUARTER, type RetainedCashFlowInputs } from "@/lib/retained-cash-flow";
import { SQUIRCLE } from "./PostCard";

/*
 * The retained cash flow guide's calculator. It opens on the guide's own
 * worked example (the professional services firm's quarter), so the
 * prerendered HTML shows the same numbers the article quotes. Arithmetic lives
 * in lib/retained-cash-flow.ts, pinned by tests.
 */

// A function, not a constant: SQUIRCLE comes from PostCard, which loads the
// blog post list, which loads this file (see WorkingCapitalTools).
const frame = () => cn("not-prose my-9 rounded-[24px] border border-border bg-card p-5 min-[760px]:p-7", SQUIRCLE);
const EYEBROW = "font-mono text-[12px] font-semibold uppercase tracking-[0.14em] text-primary";
const usd = (n: number) => (n < 0 ? "−" : "") + "$" + Math.abs(Math.round(n)).toLocaleString("en-US");

function MoneyField({ label, value, onChange, hint }: { label: string; value: number; onChange: (n: number) => void; hint?: string }) {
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
        step={1000}
        value={value}
        onChange={(e) => onChange(Number(e.target.value) || 0)}
        className="tabular-nums"
        aria-describedby={hint ? `${id}-hint` : undefined}
      />
      {hint ? (
        <span id={`${id}-hint`} className="text-[12.5px] text-muted-foreground">
          {hint}
        </span>
      ) : null}
    </div>
  );
}

function Stat({ label, value, note, tone }: { label: string; value: string; note: string; tone?: "bad" | "good" }) {
  return (
    <div className="flex flex-col gap-1 border-t border-border pt-3">
      <span className="text-[13px] text-muted-foreground">{label}</span>
      <span
        className={cn(
          "font-mono text-[22px] font-semibold tabular-nums text-foreground",
          tone === "bad" && "text-[#B4452A]",
          tone === "good" && "text-primary",
        )}
      >
        {value}
      </span>
      <span className="text-[12.5px] leading-snug text-muted-foreground">{note}</span>
    </div>
  );
}

/** Retained cash flow, free cash flow and ending cash against a minimum reserve. */
export function RetainedCashFlowCalculator() {
  const [v, setV] = useState<RetainedCashFlowInputs>(SERVICES_FIRM_QUARTER);
  // Amounts paid out can't be negative; operating cash flow and net income can.
  const set = (key: keyof RetainedCashFlowInputs, floor = true) => (n: number) =>
    setV((prev) => ({ ...prev, [key]: floor ? Math.max(0, n) : n }));
  const r = retainedCashFlow(v);
  const above = r.headroom >= 0;

  return (
    <section aria-label="Retained cash flow calculator" className={frame()}>
      <p className={EYEBROW}>Retained cash flow calculator</p>
      <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
        Enter one period's figures from your cash flow statement. It opens on the professional services firm's quarter above, with a
        $30,000 minimum cash reserve.
      </p>

      <div className="mt-5 grid gap-6 min-[760px]:grid-cols-2">
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-1 text-[15px] font-semibold text-foreground">Cash generated</legend>
          <MoneyField label="Beginning cash balance" value={v.beginningCash} onChange={set("beginningCash", false)} />
          <MoneyField
            label="Net income"
            value={v.netIncome}
            onChange={set("netIncome", false)}
            hint="For comparison only. It does not change any cash result."
          />
          <MoneyField
            label="Operating cash flow"
            value={v.operatingCashFlow}
            onChange={set("operatingCashFlow", false)}
            hint="Net cash from operating activities, before dividends."
          />
          <MoneyField label="Minimum cash reserve" value={v.minimumReserve} onChange={set("minimumReserve")} />
        </fieldset>
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-1 text-[15px] font-semibold text-foreground">Cash paid out</legend>
          <MoneyField label="Cash dividends or owner distributions" value={v.dividends} onChange={set("dividends")} />
          <MoneyField label="Capital expenditures" value={v.capex} onChange={set("capex")} />
          <MoneyField label="Debt principal repayments" value={v.debtRepayments} onChange={set("debtRepayments")} />
        </fieldset>
      </div>

      <div aria-live="polite" className="mt-6 grid grid-cols-2 gap-x-5 gap-y-4 min-[760px]:grid-cols-3">
        <Stat
          label="Retained cash flow"
          value={usd(r.retainedCashFlow)}
          note="Operating cash flow − dividends"
          tone={r.retainedCashFlow < 0 ? "bad" : "good"}
        />
        <Stat label="Free cash flow" value={usd(r.freeCashFlow)} note="Operating cash flow − capital expenditures" tone={r.freeCashFlow < 0 ? "bad" : undefined} />
        <Stat
          label="Cash after CapEx and dividends"
          value={usd(r.cashAfterCapexAndDividends)}
          note="Retained cash flow − capital expenditures"
          tone={r.cashAfterCapexAndDividends < 0 ? "bad" : undefined}
        />
        <Stat label="Net change in cash" value={usd(r.netChangeInCash)} note="After debt principal repayments" tone={r.netChangeInCash < 0 ? "bad" : undefined} />
        <Stat label="Estimated ending cash" value={usd(r.endingCash)} note={`Beginning cash ${usd(v.beginningCash)} + net change`} tone={r.endingCash < 0 ? "bad" : undefined} />
        <Stat
          label={above ? "Above minimum reserve" : "Below minimum reserve"}
          value={usd(Math.abs(r.headroom))}
          note={`Ending cash vs. ${usd(v.minimumReserve)} reserve`}
          tone={above ? "good" : "bad"}
        />
      </div>

      <p className="mt-5 text-[12.5px] leading-snug text-muted-foreground">
        Net income {usd(v.netIncome)} vs. net change in cash {usd(r.netChangeInCash)}. Assumes no other investing or financing cash flows,
        and that dividends are not already deducted in operating cash flow.
      </p>
    </section>
  );
}
