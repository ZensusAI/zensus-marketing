import { forwardRef, useState, type CSSProperties } from "react";
import { Squircle } from "@/components/about/Squircle";
import {
  DESKTOP_WEEKS,
  FLOOR_K,
  LOW_WEEK,
  MOBILE_WEEKS,
  SCALE_MAX_K,
  TRACE_WEEK,
  WEEKS_K,
  hireMonthName,
  hireWeek,
  money,
  monthTicks,
  questionCallout,
  weekCallout,
  weekLabel,
  withHire,
  type Callout,
  type Question,
  type Tone,
} from "@/lib/hero-demo";

export interface DemoSelection {
  q: Question | null;
  w: number | null;
}

const QUESTIONS: { key: Question; text: (today: Date) => string }[] = [
  { key: "tight", text: () => "When does cash get tight?" },
  { key: "trace", text: () => "Where does this number come from?" },
  { key: "hire", text: (today) => `What if we hire in ${hireMonthName(today)}?` },
];

const TONE: Record<Tone, string> = { ink: "text-[#1A2A28]", gain: "text-[#0E5C3A]", loss: "text-[#B0442E]" };
const focusGreen =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#48D88A]";

const y = (v: number) => 100 - (v / SCALE_MAX_K) * 100;

function linePath(values: readonly number[], n: number, from = 0): string {
  return values
    .slice(from, n)
    .map((v, j) => `${j ? "L" : "M"}${((((from + j) + 0.5) / n) * 1000).toFixed(1)} ${y(v).toFixed(2)}`)
    .join(" ");
}

function CalloutCard({ c }: { c: Callout }) {
  return (
    <Squircle radius={12} className="bg-[#FFFDF7] px-3.5 py-3 text-left">
      <p className="m-0 font-mono text-[10.5px] leading-[1.4] text-muted-foreground">{c.title}</p>
      <dl className="m-0 mt-1.5 flex flex-col gap-1">
        {c.rows.map((r) => (
          <div key={r.label} className="flex items-baseline justify-between gap-3 text-[12.5px] leading-[1.35] text-[#1A2A28]">
            <dt>{r.label}</dt>
            <dd className={`m-0 whitespace-nowrap font-mono text-[12px] ${TONE[r.tone]}`}>{r.value}</dd>
          </div>
        ))}
        {c.total ? (
          <div className="mt-0.5 flex items-baseline justify-between gap-3 border-t border-[#EBDCB8] pt-1.5 text-[12.5px] font-semibold leading-[1.35] text-[#1A2A28]">
            <dt>{c.total.label}</dt>
            <dd className="m-0 whitespace-nowrap font-mono text-[12px]">{c.total.value}</dd>
          </div>
        ) : null}
      </dl>
      <p className="m-0 mt-2 text-[11.5px] leading-[1.45] text-muted-foreground">{c.note}</p>
    </Squircle>
  );
}

/**
 * One plot: 26 weeks from 760px, 13 below it. Both are in the markup and CSS
 * shows one, so the prerendered HTML is right at every width before the app
 * starts; display:none keeps the hidden one out of the accessibility tree.
 */
function Plot({
  n,
  mobile,
  today,
  sel,
  onWeek,
}: {
  n: number;
  mobile: boolean;
  today: Date;
  sel: DemoSelection;
  onWeek: (w: number) => void;
}) {
  const data = WEEKS_K.slice(0, n);
  const h = hireWeek(today);
  const hired = withHire(today, n);
  const { q, w } = sel;
  const anchor = w != null ? w : q === "tight" ? LOW_WEEK : q === "trace" ? TRACE_WEEK : null;
  const callout = w != null ? weekCallout(today, w) : q ? questionCallout(today, q, n) : null;
  const showFloor = q === "tight" || q === "hire";
  const showHire = q === "hire" && h < n;
  const axisPad = mobile ? 52 : 64;
  const pad = mobile ? 14 : 20;

  let pos: CSSProperties = {};
  if (callout) {
    if (mobile) pos = { left: -(axisPad - pad - 0), right: 0 };
    else if (anchor == null) pos = { left: 8, width: 312, maxWidth: "calc(100% - 8px)" };
    else {
      const pct = ((anchor + 0.5) / n) * 100;
      // Beside the selected week, but never past the plot's edge: on narrow
      // desktop widths (760 to about 900px) a 312px callout next to a middle
      // week would otherwise run off the card and be clipped.
      const W = 312;
      pos =
        anchor < n * 0.6
          ? { left: `max(0px, min(calc(${pct.toFixed(2)}% + 16px), calc(100% - ${W}px)))`, width: W, maxWidth: "100%" }
          : { right: `max(0px, min(calc(${(100 - pct).toFixed(2)}% + 16px), calc(100% - ${W}px)))`, width: W, maxWidth: "100%" };
    }
  }

  return (
    <div className={`${mobile ? "flex min-[760px]:hidden" : "hidden min-[760px]:flex"} min-h-0 flex-1 flex-col`}>
      <div className="relative min-h-0 flex-1" style={{ margin: `${mobile ? 14 : 16}px ${pad}px 0 ${axisPad}px` }}>
        {/* Axis and gridlines: $0, $200K, $400K on a $550K scale. */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          {[0, 200, 400].map((v) => (
            <span
              key={v}
              className="absolute -left-[46px] font-mono text-[10px] leading-3 text-[#6F857C]"
              style={{ bottom: `calc(${(100 - y(v)).toFixed(2)}% - 6px)` }}
            >
              {v ? `$${v}K` : "$0"}
            </span>
          ))}
          {[200, 400].map((v) => (
            <div key={v} className="absolute inset-x-0 border-t border-[#1A2C23]" style={{ bottom: `${(100 - y(v)).toFixed(2)}%` }} />
          ))}
        </div>

        {/* Bars: each week is a button. Padding instead of a flex gap keeps
            every bar centred on (i + 0.5) / n, where the line's points sit. */}
        <div className="absolute inset-0 flex border-b border-[#2E4237]">
          {data.map((v, i) => {
            const pressed = w === i;
            const low = q === "tight" && i === LOW_WEEK;
            const hot = anchor === i;
            const colour = low ? "bg-[#E5735A]" : hot ? "bg-[#3A8A60]" : "bg-[#244A38]";
            return (
              <button
                key={i}
                type="button"
                aria-pressed={pressed}
                aria-label={`Week of ${weekLabel(today, i)}, closing balance ${money(v)}`}
                onClick={() => onWeek(i)}
                className={`group relative h-full flex-1 cursor-pointer rounded-[3px] ${focusGreen}`}
                style={{ padding: `0 ${mobile ? 2 : 3}px` }}
              >
                <span className="relative block h-full w-full">
                  <span
                    className={`hero-bar absolute inset-x-0 bottom-0 rounded-t-[3px] transition-[background-color,filter] duration-200 group-hover:brightness-125 ${colour}`}
                    style={{ height: `${((v / SCALE_MAX_K) * 100).toFixed(2)}%`, animationDelay: `${(i * 0.025).toFixed(3)}s` }}
                  />
                </span>
              </button>
            );
          })}
        </div>

        {/* Projected line, floor and hire scenario. */}
        <svg aria-hidden viewBox="0 0 1000 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
          <path className="hero-line" d={linePath(data, n)} fill="none" stroke="#48D88A" strokeWidth={2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          {showFloor ? (
            <line x1={0} x2={1000} y1={y(FLOOR_K)} y2={y(FLOOR_K)} stroke="#E5735A" strokeWidth={1.5} strokeDasharray="5 4" vectorEffect="non-scaling-stroke" />
          ) : null}
          {showHire ? (
            <path d={linePath(hired, n, Math.max(0, h - 1))} fill="none" stroke="#F0B44C" strokeWidth={2} strokeDasharray="6 4" vectorEffect="non-scaling-stroke" />
          ) : null}
        </svg>
        {showFloor ? (
          <span aria-hidden className="pointer-events-none absolute right-0 font-mono text-[10px] text-[#E5735A]" style={{ bottom: `calc(${(100 - y(FLOOR_K)).toFixed(2)}% + 5px)` }}>
            $250K floor
          </span>
        ) : null}
        {showHire ? (
          <span aria-hidden className="pointer-events-none absolute -top-0.5 right-0 flex gap-3 font-mono text-[10px] text-[#94A89F]">
            <span className="flex items-center gap-1.5"><span className="h-0.5 w-3.5 bg-[#48D88A]" />Current plan</span>
            <span className="flex items-center gap-1.5"><span className="h-0.5 w-3.5 border-t-2 border-dashed border-[#F0B44C]" />With the hire</span>
          </span>
        ) : null}

        {/* The callout; one at a time. The live region is always present so
            screen readers announce each new callout. */}
        <div aria-live="polite" className="pointer-events-none absolute z-[2]" style={{ top: 6, ...pos }}>
          {callout ? (
            <div className="pointer-events-auto">
              <CalloutCard c={callout} />
            </div>
          ) : null}
        </div>
      </div>

      {/* Months */}
      <div aria-hidden className="relative h-4 shrink-0" style={{ margin: `8px ${pad}px 14px ${axisPad}px` }}>
        {monthTicks(today, n).map((t) => (
          <span key={t.label + t.index} className="absolute top-0 font-mono text-[10px] leading-4 text-[#6F857C]" style={{ left: `${((t.index / n) * 100).toFixed(2)}%` }}>
            {t.label}
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * The hero's demo card (handoff 25-hero-v4): a working forecast on sample
 * data, with three questions and tappable weeks. Selection state lives in
 * Hero so "Explore live demo" can open the first question.
 */
export const HeroDemoCard = forwardRef<
  HTMLDivElement,
  { sel: DemoSelection; onQuestion: (q: Question) => void; onWeek: (w: number) => void }
>(function HeroDemoCard({ sel, onQuestion, onWeek }, ref) {
  // Play the intro only when this render builds the card from nothing (the
  // prerender crawl, or a client-side visit). When the app takes over the
  // prerendered card, its CSS intro has already played, so do not replay it.
  const [intro] = useState(() => typeof document === "undefined" || !document.querySelector("[data-hero-chart]"));
  const [today] = useState(() => new Date());

  return (
    <div ref={ref} id="hero-demo" className="mx-auto mt-6 w-full max-w-[920px] scroll-mt-24 [filter:drop-shadow(0_-14px_34px_rgba(15,28,22,.26))] min-[760px]:mt-[22px]">
      <Squircle
        radius={{ base: 16, wide: 20 }}
        ring="#2E4237"
        role="group"
        aria-label="Interactive sample cash flow forecast"
        data-hero-chart=""
        className={`flex h-[384px] flex-col overflow-hidden bg-[#0F1C16] text-left min-[760px]:h-[352px] ${intro ? "hero-intro" : ""}`}
      >
        <div className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-[#1F3329] px-3.5 min-[760px]:h-[52px] min-[760px]:px-5">
          <div className="flex items-center gap-2.5">
            <span className="text-[14px] font-semibold text-[#FEF7E6]">Cash flow</span>
            <span className="whitespace-nowrap rounded-full border border-[#2E4237] px-[9px] py-[3px] font-mono text-[10.5px] text-[#94A89F]">Sample agency</span>
          </div>
          <span className="hidden whitespace-nowrap text-[12.5px] text-[#94A89F] min-[760px]:inline">Live, on sample data</span>
        </div>

        <div className="hero-chips flex shrink-0 items-center gap-2 overflow-x-auto px-3.5 pb-1 pt-3 min-[760px]:px-5">
          <span className="mr-1 hidden shrink-0 whitespace-nowrap text-[12.5px] text-[#94A89F] min-[760px]:inline">Try it:</span>
          {QUESTIONS.map(({ key, text }) => {
            const on = sel.q === key;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={on}
                onClick={() => onQuestion(key)}
                className={`h-11 shrink-0 whitespace-nowrap rounded-full border px-[15px] text-[13px] font-semibold transition-colors min-[760px]:h-9 ${focusGreen} ${
                  on ? "border-[#22C573] bg-[#22C573] text-[#0F1C16]" : "border-[#2E4237] bg-transparent text-[#C9D6CF] hover:border-[#3A8A60]"
                }`}
              >
                {text(today)}
              </button>
            );
          })}
        </div>

        <Plot n={DESKTOP_WEEKS} mobile={false} today={today} sel={sel} onWeek={onWeek} />
        <Plot n={MOBILE_WEEKS} mobile today={today} sel={sel} onWeek={onWeek} />
      </Squircle>
      <p className="m-0 mt-3.5 text-pretty text-[13px] leading-[1.5] text-muted-foreground">
        Sample data for a 12-person agency. Your forecast uses your own bank, QuickBooks and HubSpot data.
      </p>
    </div>
  );
});
