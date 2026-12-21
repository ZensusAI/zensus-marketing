// The sign-up CTAs: every "Continue with Google" goes to the app's /start
// entry with rel="nofollow", every "Continue with email" goes to the app's
// login page, and each click records which one was used.
import { renderToStaticMarkup } from "react-dom/server";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router-dom";
import { isValidElement, type ReactElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const trackCtaClick = vi.fn();
vi.mock("@/lib/analytics/events", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/analytics/events")>();
  return { ...actual, track: vi.fn(), trackWhenAllowed: vi.fn(), trackCtaClick: (...a: unknown[]) => trackCtaClick(...a) };
});

import Hero from "./Hero";
import { ContinueWithEmailLink, TryItNowButton } from "./TryItNowButton";
import Pricing from "@/pages/Pricing";
import { APP_URL, SIGN_IN_URL, START_TRIAL_REL, START_TRIAL_URL } from "@/lib/constants";

const GOOGLE = "Continue with Google";
const EMAIL = "Continue with email";

interface RenderedLink {
  text: string;
  href: string | null;
  rel: string | null;
}

const decode = (s: string) => s.replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, '"');

function links(html: string): RenderedLink[] {
  return [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(([, attrs, inner]) => {
    const attr = (name: string) => {
      const m = attrs.match(new RegExp(`\\s${name}="([^"]*)"`));
      return m ? decode(m[1]) : null;
    };
    return {
      text: decode(inner.replace(/<[^>]*>/g, "")).replace(/\s+/g, " ").trim(),
      href: attr("href"),
      rel: attr("rel"),
    };
  });
}

const labelled = (html: string, label: string) => links(html).filter((l) => l.text === label);

const render = (node: ReactElement) =>
  renderToStaticMarkup(
    <HelmetProvider>
      <MemoryRouter>{node}</MemoryRouter>
    </HelmetProvider>,
  );

const GOOGLE_LINK = { text: GOOGLE, href: `${APP_URL}/start`, rel: "nofollow" };
const EMAIL_LINK = { text: EMAIL, href: `${APP_URL}/login`, rel: null };

/** Finds the first element in a tree with an onClick prop (no DOM in this suite). */
function onClickOf(node: unknown): () => void {
  if (!isValidElement(node)) throw new Error("no element");
  const props = node.props as { onClick?: () => void; children?: unknown };
  if (props.onClick) return props.onClick;
  const kids = Array.isArray(props.children) ? props.children : [props.children];
  for (const kid of kids) {
    try {
      return onClickOf(kid);
    } catch {
      /* keep looking */
    }
  }
  throw new Error("no onClick");
}

beforeEach(() => trackCtaClick.mockReset());

describe("sign-up destination constants", () => {
  it("points Continue with Google at the app's /start entry, nofollow", () => {
    expect(START_TRIAL_URL).toBe(`${APP_URL}/start`);
    expect(START_TRIAL_REL).toBe("nofollow");
    expect(SIGN_IN_URL).toBe(`${APP_URL}/login`);
  });
});

describe("homepage hero", () => {
  const html = render(<Hero />);

  it("labels the sign-up button Continue with Google in both arms, each to /start with nofollow", () => {
    expect(labelled(html, GOOGLE)).toEqual([GOOGLE_LINK, GOOGLE_LINK]);
    expect(html).not.toMatch(/>\s*Get started/);
  });

  it("offers Continue with email in both arms", () => {
    expect(labelled(html, EMAIL)).toEqual([EMAIL_LINK, EMAIL_LINK]);
  });
});

describe("pricing page", () => {
  const html = render(<Pricing />);

  it("labels both sign-up buttons Continue with Google, each to /start with nofollow", () => {
    expect(labelled(html, GOOGLE)).toEqual([GOOGLE_LINK, GOOGLE_LINK]);
    expect(html).not.toMatch(/>\s*Get started/);
  });

  it("offers Continue with email beside each", () => {
    expect(labelled(html, EMAIL)).toEqual([EMAIL_LINK, EMAIL_LINK]);
  });
});

describe("TryItNowButton", () => {
  it.each(["solid", "shine"] as const)("%s variant: Continue with Google to /start with nofollow", (variant) => {
    const html = render(<TryItNowButton variant={variant} source="test" />);
    expect(links(html)).toEqual([GOOGLE_LINK]);
  });

  it.each(["solid", "shine"] as const)("%s variant: records the Google start", (variant) => {
    onClickOf(TryItNowButton({ variant, source: "how_it_works" }))();
    expect(trackCtaClick).toHaveBeenCalledWith("how_it_works", { destination: "trial", action: "start_google" });
  });
});

describe("ContinueWithEmailLink", () => {
  it("links to the app's login page", () => {
    expect(links(render(<ContinueWithEmailLink source="test" />))).toEqual([EMAIL_LINK]);
  });

  it("records the email start, with props read on click, then runs onClick", () => {
    const after = vi.fn();
    let section = "first";
    const link = ContinueWithEmailLink({ source: "pricing_page", trackProps: () => ({ section }), onClick: after });
    section = "scenario";
    onClickOf(link)();
    expect(trackCtaClick).toHaveBeenCalledWith("pricing_page", {
      destination: "trial",
      action: "start_email",
      section: "scenario",
    });
    expect(after).toHaveBeenCalledOnce();
  });
});
