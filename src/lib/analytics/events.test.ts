import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

// posthog-js is dynamically imported inside events.ts; vi.mock intercepts both
// static and dynamic imports. Each test resets modules and re-imports so the
// lazy-load state in events.ts (ph / opt flags / buffers) starts clean.
vi.mock("posthog-js", () => ({
  default: {
    init: vi.fn(),
    capture: vi.fn(),
    opt_in_capturing: vi.fn(),
    opt_out_capturing: vi.fn(),
    startSessionRecording: vi.fn(),
  },
}));

const trackers = vi.hoisted(() => ({
  startApollo: vi.fn(), stopApollo: vi.fn(),
  startClarity: vi.fn(), stopClarity: vi.fn(),
  startTagManager: vi.fn(), stopTagManager: vi.fn(),
}));
vi.mock("./apollo", () => trackers);
vi.mock("./clarity", () => trackers);
vi.mock("./gtm", () => trackers);

let current: typeof import("./events") | undefined;

async function loadFresh() {
  const posthog = (await import("posthog-js")).default;
  const events = await import("./events");
  current = events;
  return { posthog, events };
}

describe("marketing analytics helpers", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    // posthog-js touches `window` internally; the helpers also guard on it.
    vi.stubGlobal("window", { location: { origin: "https://zensus.app" } });
    // initAnalytics no-ops without a key; provide one so the lazy load runs.
    vi.stubEnv("VITE_PUBLIC_POSTHOG_KEY", "phc_test");
  });

  afterEach(async () => {
    // Let a load started by grantCapturing finish while window is still stubbed.
    await current?.initAnalytics();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("keeps session recording and surveys off at load", async () => {
    const { posthog, events } = await loadFresh();
    events.grantCapturing();
    await events.initAnalytics();
    expect(posthog.init).toHaveBeenCalledWith(
      "phc_test",
      expect.objectContaining({ disable_session_recording: true, disable_surveys: true }),
    );
    expect(posthog.startSessionRecording).not.toHaveBeenCalled();
  });

  describe("session replay", () => {
    /** A stub window that keeps listeners, so a test can fire an interaction. */
    function stubWindowWithListeners() {
      const listeners = new Map<string, () => void>();
      vi.stubGlobal("window", {
        location: { origin: "https://zensus.app" },
        addEventListener: (name: string, fn: () => void) => listeners.set(name, fn),
        removeEventListener: (name: string) => listeners.delete(name),
      });
      return listeners;
    }

    it("starts on the first interaction, once, for a consented visitor", async () => {
      const listeners = stubWindowWithListeners();
      const { posthog, events } = await loadFresh();
      events.grantCapturing();
      await events.initAnalytics();
      expect(posthog.startSessionRecording).not.toHaveBeenCalled();

      listeners.get("scroll")?.();
      expect(posthog.startSessionRecording).toHaveBeenCalledTimes(1);
      expect(listeners.size).toBe(0);
    });

    it("never starts without consent", async () => {
      const listeners = stubWindowWithListeners();
      const { events } = await loadFresh();
      await events.initAnalytics();
      expect(listeners.size).toBe(0);
    });

    it("does not start if the visitor declines before interacting", async () => {
      const listeners = stubWindowWithListeners();
      const { posthog, events } = await loadFresh();
      events.grantCapturing();
      await events.initAnalytics();
      events.denyCapturing();

      listeners.get("pointerdown")?.();
      expect(posthog.startSessionRecording).not.toHaveBeenCalled();
    });
  });

  it("tells the banner whether trackers ran on this page, without asking the cookie", async () => {
    const { events } = await loadFresh();
    expect(events.denyCapturing()).toBe(false);
    events.grantCapturing();
    expect(events.denyCapturing()).toBe(true);
    expect(events.denyCapturing()).toBe(false);
  });

  it("buffers capture before the SDK loads (no capture until then)", async () => {
    const { posthog, events } = await loadFresh();
    events.track(events.EVENTS.CTA_CLICKED, { location: "navbar_desktop" });
    events.capturePageview("https://zensus.app/");
    expect(posthog.capture).not.toHaveBeenCalled();
    expect(posthog.init).not.toHaveBeenCalled();
  });

  it("starts every other tracker on accept and stops it on decline", async () => {
    const { events } = await loadFresh();
    await events.initAnalytics();
    for (const fn of Object.values(trackers)) expect(fn).not.toHaveBeenCalled();
    events.grantCapturing();
    for (const fn of [trackers.startApollo, trackers.startClarity, trackers.startTagManager]) expect(fn).toHaveBeenCalledTimes(1);
    events.denyCapturing();
    for (const fn of [trackers.stopApollo, trackers.stopClarity, trackers.stopTagManager]) expect(fn).toHaveBeenCalledTimes(1);
  });

  it("never starts PostHog before the visitor accepts", async () => {
    const { posthog, events } = await loadFresh();
    events.capturePageview("https://zensus.app/");
    await events.initAnalytics();
    expect(posthog.init).not.toHaveBeenCalled();
  });

  it("starts PostHog on accept, without sending what happened before it", async () => {
    const { posthog, events } = await loadFresh();
    events.capturePageview("https://zensus.app/before");
    events.track(events.EVENTS.CTA_CLICKED, { location: "before" });
    events.grantCapturing();
    await events.initAnalytics();
    expect(posthog.init).toHaveBeenCalledTimes(1);
    expect(posthog.capture).not.toHaveBeenCalled();
  });

  it("does not start PostHog if the visitor declines while it is loading", async () => {
    const { posthog, events } = await loadFresh();
    events.grantCapturing();
    const loading = events.initAnalytics();
    events.denyCapturing();
    await loading;
    expect(posthog.init).not.toHaveBeenCalled();
  });

  it("starts PostHog if the visitor declines while it is loading, then accepts", async () => {
    const { posthog, events } = await loadFresh();
    events.grantCapturing();
    const loading = events.initAnalytics();
    events.denyCapturing();
    await loading;
    events.grantCapturing();
    await events.initAnalytics();
    expect(posthog.init).toHaveBeenCalledTimes(1);
  });

  it("flushes the entry pageview once a consented visitor's SDK loads", async () => {
    const { posthog, events } = await loadFresh();
    // Order mirrors main.tsx: opt-in intent + entry pageview recorded before the
    // lazy SDK chunk resolves.
    events.grantCapturing();
    events.capturePageview("https://zensus.app/");
    await events.initAnalytics();
    expect(posthog.opt_in_capturing).toHaveBeenCalled();
    expect(posthog.capture).toHaveBeenCalledWith("$pageview", {
      $current_url: "https://zensus.app/",
    });
  });

  it("does not emit a duplicate entry pageview (single last-write-wins slot)", async () => {
    const { posthog, events } = await loadFresh();
    events.grantCapturing();
    events.capturePageview("https://zensus.app/"); // entry (PostHogPageview mount)
    events.capturePageview("https://zensus.app/"); // re-capture on accept
    await events.initAnalytics();
    const pageviewCalls = vi.mocked(posthog.capture).mock.calls.filter(
      (c) => c[0] === "$pageview",
    );
    expect(pageviewCalls).toHaveLength(1);
  });

  it("captures directly once initialised and opted in", async () => {
    const { posthog, events } = await loadFresh();
    events.grantCapturing();
    await events.initAnalytics();
    vi.mocked(posthog.capture).mockClear();
    events.capturePageview("https://zensus.app/pricing");
    expect(posthog.capture).toHaveBeenCalledWith("$pageview", {
      $current_url: "https://zensus.app/pricing",
    });
  });

  it("records a CTA click with its location under the shared event name", async () => {
    const { posthog, events } = await loadFresh();
    events.grantCapturing();
    await events.initAnalytics();
    vi.mocked(posthog.capture).mockClear();
    events.trackCtaClick("pricing_preview", { destination: "trial" });
    expect(posthog.capture).toHaveBeenCalledWith("marketing_cta_clicked", {
      location: "pricing_preview",
      destination: "trial",
    });
  });

  it("tags every event with the visitor's hero_cta arm when one is stamped", async () => {
    const { posthog, events } = await loadFresh();
    events.grantCapturing();
    await events.initAnalytics();
    vi.mocked(posthog.capture).mockClear();
    vi.stubGlobal("document", { documentElement: { dataset: { heroCta: "control" } } });
    try {
      events.trackCtaClick("signup_modal", { destination: "trial" });
    } finally {
      vi.unstubAllGlobals();
    }
    expect(posthog.capture).toHaveBeenCalledWith("marketing_cta_clicked", {
      hero_cta: "control",
      location: "signup_modal",
      destination: "trial",
    });
  });

  it("holds a mount impression until consent, then sends it once", async () => {
    const { posthog, events } = await loadFresh();
    await events.initAnalytics();
    events.trackWhenAllowed("hero_view", { arm: "demo" });
    expect(posthog.capture).not.toHaveBeenCalledWith("hero_view", expect.anything());
    events.grantCapturing();
    events.grantCapturing();
    await events.initAnalytics();
    const calls = vi.mocked(posthog.capture).mock.calls.filter(([name]) => name === "hero_view");
    expect(calls).toEqual([["hero_view", { arm: "demo" }]]);
  });

  it("never sends a held impression for a visitor who declines", async () => {
    const { posthog, events } = await loadFresh();
    await events.initAnalytics();
    events.trackWhenAllowed("hero_view", { arm: "demo" });
    events.denyCapturing();
    events.grantCapturing();
    expect(posthog.capture).not.toHaveBeenCalledWith("hero_view", expect.anything());
  });

  it("opts a running PostHog out when the visitor declines", async () => {
    const { posthog, events } = await loadFresh();
    events.grantCapturing();
    await events.initAnalytics();
    events.denyCapturing();
    expect(posthog.opt_out_capturing).toHaveBeenCalledTimes(1);
  });

  it("opting out drops buffered intent and never starts PostHog", async () => {
    const { posthog, events } = await loadFresh();
    events.capturePageview("https://zensus.app/");
    events.denyCapturing();
    await events.initAnalytics();
    expect(posthog.init).not.toHaveBeenCalled();
    expect(posthog.capture).not.toHaveBeenCalled();
  });
});
