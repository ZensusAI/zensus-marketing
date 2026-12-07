import { describe, expect, it } from "vitest";
import {
  FLOOR_K,
  LOW_WEEK,
  MOBILE_WEEKS,
  DESKTOP_WEEKS,
  TRACE_ROWS_K,
  TRACE_WEEK,
  WEEKS_K,
  hireMonthName,
  hireWeek,
  monthTicks,
  questionCallout,
  traceCallout,
  weekCallout,
  weekLabel,
  weekZero,
  withHire,
} from "./hero-demo";

// The handoff's reference dates: week 0 = Mon 2 Nov 2026.
const REF = new Date(2026, 10, 4); // a Wednesday in that week

describe("hero demo sample data (handoff 25-hero-v4)", () => {
  it("has 26 weeks and the lowest one below the floor", () => {
    expect(WEEKS_K).toHaveLength(DESKTOP_WEEKS);
    const min = Math.min(...WEEKS_K);
    expect((WEEKS_K as readonly number[]).indexOf(min)).toBe(LOW_WEEK);
    expect(min).toBeLessThan(FLOOR_K);
    expect(Math.min(...WEEKS_K.slice(0, MOBILE_WEEKS))).toBe(min);
  });

  it("makes the traced week add up to its closing balance", () => {
    const sum = TRACE_ROWS_K.reduce((a, b) => a + b, WEEKS_K[TRACE_WEEK - 1]);
    expect(Math.round(sum * 10) / 10).toBe(WEEKS_K[TRACE_WEEK]);
    const c = traceCallout(REF);
    expect(c.total?.value).toBe("$371,300");
    expect(c.rows[0].value).toBe("$236,500");
  });

  it("starts week 0 on the current week's Monday", () => {
    expect(weekZero(new Date(2026, 11, 7)).getDay()).toBe(1);
    expect(weekZero(new Date(2026, 11, 13)).getDate()).toBe(7); // Sunday belongs to the week before
    expect(weekLabel(REF, 0)).toBe("Nov 2");
    expect(weekLabel(REF, LOW_WEEK)).toBe("Dec 21");
    expect(weekLabel(REF, TRACE_WEEK)).toBe("Dec 28");
  });

  it("reproduces the handoff's hire scenario on its reference dates", () => {
    expect(hireMonthName(REF)).toBe("January");
    expect(hireWeek(REF)).toBe(9);
    const c = questionCallout(REF, "hire", DESKTOP_WEEKS);
    expect(c.title).toBe("Hire at $8,000 a month from Jan 4");
    expect(c.rows[0].value).toBe("$266,300 · Apr 26");
    expect(c.rows[1].value).toBe("$234,900 · Apr 26");
    expect(c.rows[1].tone).toBe("loss");
    const m = questionCallout(REF, "hire", MOBILE_WEEKS);
    expect(m.note).toBe("Still above your $250K floor.");
  });

  it("keeps the hire inside the 13 mobile weeks for any date", () => {
    for (let d = 0; d < 400; d += 3) {
      const today = new Date(2027, 0, 1 + d);
      const h = hireWeek(today);
      expect(h).toBeGreaterThanOrEqual(3);
      expect(h).toBeLessThan(MOBILE_WEEKS);
      expect(withHire(today, MOBILE_WEEKS)[h]).toBeLessThan(WEEKS_K[h]);
    }
  });

  it("labels each month once, in order", () => {
    const t = monthTicks(REF, DESKTOP_WEEKS).map((x) => x.label);
    expect(t).toEqual(["Nov", "Dec", "Jan", "Feb", "Mar", "Apr"]);
  });

  it("signs a week's change and colours it", () => {
    const c = weekCallout(REF, 6);
    expect(c.rows[1].value).toBe("−$66,300");
    expect(c.rows[1].tone).toBe("loss");
    expect(weekCallout(REF, 0).rows).toHaveLength(1);
  });

  it("only promises the Slack alert Zensus sends (30 days ahead)", () => {
    expect(questionCallout(REF, "tight", DESKTOP_WEEKS).note).toContain("within the next 30 days");
  });
});
