import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { clearTrackingStorage, readConsent, refusesBySignal, writeConsent } from "./consent";

// Minimal document.cookie jar (set replaces/deletes by name; get joins).
function makeCookieJar() {
  const store: Record<string, string> = {};
  return {
    get cookie() {
      return Object.entries(store)
        .map(([k, v]) => `${k}=${v}`)
        .join("; ");
    },
    set cookie(str: string) {
      const [pair] = str.split(";");
      const idx = pair.indexOf("=");
      const k = pair.slice(0, idx).trim();
      const v = pair.slice(idx + 1).trim();
      if (/max-age=0\b/.test(str) || /expires=Thu, 01 Jan 1970/.test(str)) {
        delete store[k];
      } else {
        store[k] = v;
      }
    },
  };
}

describe("cookie consent state", () => {
  beforeEach(() => {
    vi.stubGlobal("document", makeCookieJar());
    vi.stubGlobal("window", {
      location: { hostname: "zensus.app", protocol: "https:" },
    });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("returns null before any decision", () => {
    expect(readConsent()).toBeNull();
  });

  it("round-trips a granted decision", () => {
    writeConsent("granted");
    expect(readConsent()).toBe("granted");
    expect(document.cookie).toContain("zensus_cookie_choice=granted");
  });

  it("round-trips a denied decision", () => {
    writeConsent("denied");
    expect(readConsent()).toBe("denied");
  });

  it("does not count a \"granted\" from the old cookie, which the site could write by itself", () => {
    document.cookie = "zensus_cookie_consent=granted; path=/";
    expect(readConsent()).toBeNull();
  });

  it("still honours a \"denied\" from the old cookie, which only a person could set", () => {
    document.cookie = "zensus_cookie_consent=denied; path=/";
    expect(readConsent()).toBe("denied");
  });

  it("lets a new choice win over the old cookie", () => {
    document.cookie = "zensus_cookie_consent=denied; path=/";
    writeConsent("granted");
    expect(readConsent()).toBe("granted");
  });
});

describe("refusesBySignal (Global Privacy Control)", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("is true only when the browser sends the signal", () => {
    vi.stubGlobal("navigator", { globalPrivacyControl: true });
    expect(refusesBySignal()).toBe(true);
    vi.stubGlobal("navigator", {});
    expect(refusesBySignal()).toBe(false);
  });
});

describe("clearTrackingStorage", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("removes tracker cookies and storage, and keeps everything else", () => {
    vi.stubGlobal("document", makeCookieJar());
    vi.stubGlobal("window", { location: { hostname: "zensus.finance", protocol: "https:" } });
    const store = new Map([["ph_phc_x_posthog", "1"], ["formSubmissionRateLimit", "1"]]);
    vi.stubGlobal("localStorage", {
      get length() { return store.size; },
      key: (i: number) => [...store.keys()][i] ?? null,
      removeItem: (k: string) => store.delete(k),
    });
    for (const c of ["ph_phc_x_posthog", "_ga", "_ga_ABC", "_fbp", "_fbc", "_clck", "_clsk", "hero_cta", "zensus_cookie_choice"]) {
      document.cookie = `${c}=v; path=/`;
    }
    clearTrackingStorage();
    expect(document.cookie).toBe("hero_cta=v; zensus_cookie_choice=v");
    expect([...store.keys()]).toEqual(["formSubmissionRateLimit"]);
  });
});
