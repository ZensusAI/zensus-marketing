import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import Hero from "./Hero";
import { H1_LINES, SUBHEAD } from "./hero-copy";
import { TALK_TO_US_URL } from "@/lib/constants";

const render = () =>
  renderToStaticMarkup(
    <MemoryRouter>
      <Hero />
    </MemoryRouter>,
  );

const text = (html: string) => html.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
const H1_TEXT = H1_LINES.join(" ");

describe("homepage hero (handoff 25-hero-v4)", () => {
  it("keeps the category phrase in the subhead", () => {
    expect(render()).toContain(SUBHEAD);
    expect(SUBHEAD).toContain("Cash flow forecasting software");
  });

  // Tag-stripping extractors once read a doubled headline (an aria-hidden
  // clone for a halo effect), so guard that the H1 text appears once.
  it("renders the H1 text exactly once, and only one H1", () => {
    const markup = render();
    expect(markup.match(/<h1[\s>]/g)).toHaveLength(1);
    const h1 = markup.match(/<h1[\s\S]*?<\/h1>/)?.[0] ?? "";
    expect(text(h1)).toBe(H1_TEXT);
    expect(text(markup).split(H1_TEXT)).toHaveLength(2);
  });

  it("asks for no email above the fold and has no video", () => {
    const markup = render();
    expect(markup).not.toMatch(/<input[^>]*type="email"/);
    expect(markup).not.toContain("<video");
  });

  it("carries both test arms, each with its own buttons and caption", () => {
    const markup = render();
    const demo = markup.match(/<div class="hero-arm-demo[\s\S]*?No signup required for the demo\.<\/p>/)?.[0] ?? "";
    const control = markup.match(/<div class="hero-arm-control[\s\S]*?No card to start\. Cancel anytime\.<\/p>/)?.[0] ?? "";
    expect(text(demo)).toContain("Explore live demo");
    expect(text(demo)).toContain("Continue with Google");
    expect(text(demo)).toContain("Continue with email");
    expect(demo).toContain('href="#hero-demo"');
    expect(text(control)).toContain("Continue with Google");
    expect(text(control)).toContain("Continue with email");
    expect(text(control)).toContain("Chat with Founder");
    expect(control).toContain(`href="${TALK_TO_US_URL}"`);
  });

  it("states only the security claims already published", () => {
    const t = text(render());
    expect(t).toContain("Encrypted, US-hosted");
    expect(t).toContain("Credentials stay with Plaid and Intuit");
    expect(t.toLowerCase()).not.toContain("read-only");
  });

  // The "Works with" logos live in the proof strip below (TrustBar), which
  // internal-links.test.ts checks for the integration links.
  it("leaves the integration logos to the proof strip", () => {
    expect(render()).not.toContain("Works with");
  });
});

describe("hero demo card", () => {
  it("is a labelled group of real buttons, not an image", () => {
    const markup = render();
    expect(markup).toMatch(/role="group" aria-label="Interactive sample cash flow forecast"/);
    expect(markup).toContain("When does cash get tight?");
    expect(markup).toContain("Where does this number come from?");
    expect(markup).toMatch(/What if we hire in [A-Z][a-z]+\?/);
    expect(markup).toContain('aria-live="polite"');
  });

  it("draws 26 weekly bars for desktop and 13 for phones, each a pressable button", () => {
    const markup = render();
    const bars: string[] = markup.match(/<button[^>]*aria-label="Week of [^"]+, closing balance \$[\d,]+"/g) ?? [];
    expect(bars).toHaveLength(26 + 13);
    expect(bars.every((b) => b.includes('aria-pressed="false"'))).toBe(true);
  });

  it("plays the intro from the first render, which the prerender captures", () => {
    expect(render()).toMatch(/class="[^"]*hero-intro/);
  });

  it("says what the sample is", () => {
    expect(text(render())).toContain("Sample data for a 12-person agency. Your forecast uses your own bank, QuickBooks and HubSpot data.");
  });
});
