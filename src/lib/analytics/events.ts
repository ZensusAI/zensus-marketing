/**
 * Analytics for the Zensus marketing site (Vite + React SPA).
 *
 * Shares the SAME PostHog project as the product app (app.zensus.app), but the
 * two halves of the funnel are no longer the same person:
 *
 *   marketing (this site)  $pageview / marketing_cta_clicked
 *                          anonymous distinct_id stops here
 *
 *   app (app.zensus.app)   login_viewed → auth_completed → subscribe_viewed →
 *                          checkout_started → subscription_activated
 *
 * Identity used to carry across that boundary, because the marketing site and
 * the app once shared one registrable domain, so the distinct_id cookie written
 * on `.zensus.app` was readable by both. The marketing site now has its own
 * registrable domain, and a cookie carries exactly one Domain attribute, so
 * no configuration recovers it: a visitor who clicks through to the app arrives
 * as a new anonymous person.
 *
 * That was a deliberate trade in the domain move rather than an oversight, so
 * read the domain-move notes before trying to restore the stitch. The only real
 * options are a link-decoration handoff or a shared identity service, and both
 * require a change in the product repo, which the move was scoped to avoid.
 * Events still land in one project, so the two funnels can be reported next to
 * each other; they just cannot be joined per person.
 *
 * Loading: posthog-js (~150KB) is **lazy-loaded** via dynamic import so it never
 * ships in the eager homepage bundle. Until the chunk resolves, capture intent
 * is buffered in this module and flushed on load. Buffered intent is only
 * flushed when the visitor is opted in, so nothing is ever captured before
 * consent, and the buffered pageview is a single last-write-wins slot so an
 * implied-consent opt-in that races the load cannot emit a duplicate entry
 * $pageview. This preserves the returning-consented-visitor entry pageview
 * (main.tsx opts in before render; PostHogPageview fires on mount) while keeping
 * the SDK off the critical path.
 *
 * Safe-by-default:
 * - No-ops when VITE_PUBLIC_POSTHOG_KEY is unset (e.g. Vercel preview builds).
 * - Skips init during the Puppeteer prerender crawl (`window.__PRERENDER__`,
 *   set by scripts/prerender.mjs) so the build server never emits bot pageviews.
 * - autocapture is OFF: the funnel only needs $pageview + marketing_cta_clicked;
 *   leaving it on would multiply event volume on launch-spike traffic and
 *   broaden what we collect from EU visitors while the consent banner is a
 *   deferred follow-on.
 */

import type { PostHog } from "posthog-js";
import { startClarity, stopClarity } from "./clarity";
import { startTagManager, stopTagManager } from "./gtm";

const POSTHOG_KEY = import.meta.env.VITE_PUBLIC_POSTHOG_KEY as
  | string
  | undefined;
const POSTHOG_HOST =
  (import.meta.env.VITE_PUBLIC_POSTHOG_HOST as string | undefined) ??
  "https://us.i.posthog.com";

// ─── Event name constants ────────────────────────────────────────────────────

export const EVENTS = {
  /** Visitor clicked a CTA that hands off to the product app. */
  CTA_CLICKED: "marketing_cta_clicked",
  /** Optional tool email capture prompt became visible below results. */
  TOOL_EMAIL_PROMPT_VIEWED: "marketing_tool_email_prompt_viewed",
  /** Visitor focused the tool email field. */
  TOOL_EMAIL_STARTED: "marketing_tool_email_started",
  /** Visitor submitted the tool email form. */
  TOOL_EMAIL_SUBMITTED: "marketing_tool_email_submitted",
  /** Tool breakdown email sent successfully. */
  TOOL_EMAIL_SUCCEEDED: "marketing_tool_email_succeeded",
  /** Tool breakdown email send failed. */
  TOOL_EMAIL_FAILED: "marketing_tool_email_failed",
  /** Visitor downloaded a file from a tool page (template, CSV, ICS). */
  TOOL_DOWNLOADED: "marketing_tool_downloaded",

  // Homepage section events, named as in handoffs 19 to 23 (4 Nov 2026).
  // The handoffs ask for Vercel Analytics custom events, which the Hobby plan
  // does not record, so they go to PostHog with the handoffs' names.
  CUSTOMER_STORY_SOUND_ON: "customer_story_sound_on",
  CUSTOMER_STORY_FEATURE_LINK: "customer_story_feature_link",
  PROBLEM_PICK: "problem_pick",
  PROBLEM_GUIDE_CLICK: "problem_guide_click",
  PROBLEM_EXPLORED_ALL: "problem_explored_all",
  RUNWAY_STEP_VIEW: "runway_step_view",
  RUNWAY_RAIL_CLICK: "runway_rail_click",
  RUNWAY_LINK_CLICK: "runway_link_click",
  COMPARE_ROW_VIEW: "compare_row_view",
  COMPARE_ROW_CLICK: "compare_row_click",
  COMPARE_LINK_CLICK: "compare_link_click",
  HIW_STEP_VIEW: "hiw_step_view",
  HIW_CONNECT_TAP: "hiw_connect_tap",
  HIW_THRESHOLD_DRAG: "hiw_threshold_drag",
  HIW_START_CLICK: "hiw_start_click",
  HIW_TALK_CLICK: "hiw_talk_click",

  // About page (handoff 24, 17 Nov 2026), same PostHog route as the above.
  ABOUT_PRICING_CLICK: "about_pricing_click",
  ABOUT_LINKEDIN_CLICK: "about_linkedin_click",

  // Homepage hero v4 (handoff 25-hero-v4, 7 Dec 2026), every one tagged with
  // the hero_cta test arm. Engaged = any hero_demo_* event or a button click.
  HERO_VIEW: "hero_view",
  HERO_DEMO_QUESTION: "hero_demo_question",
  HERO_DEMO_WEEK: "hero_demo_week",
  HERO_START_CLICK: "hero_start_click",
  HERO_TALK_CLICK: "hero_talk_click",
} as const;

export type EventName = (typeof EVENTS)[keyof typeof EVENTS];

// ─── Lazy-load state ─────────────────────────────────────────────────────────

/** The posthog-js singleton, set once the dynamic import resolves and init runs. */
let ph: PostHog | null = null;
/** Guards against kicking off the import more than once. */
let loadStarted = false;
/** Opt intent recorded before the SDK finished loading. */
let optInRequested = false;
let optOutRequested = false;
/**
 * Single last-write-wins pageview slot, flushed on load if opted in. If the
 * visitor navigates client-side during the brief chunk-load window only the
 * last route's pageview survives; the funnel-critical entry pageview is never
 * the casualty (it flushes on the first resolve, or ConsentBanner re-captures
 * it on implied consent). One slot also collapses an implied-consent re-capture
 * of the same URL to a single $pageview.
 */
let pendingPageview: string | null = null;
/** True while listeners wait for the first interaction to start session replay. */
let recordingArmed = false;

/**
 * Impressions waiting for a consent decision (trackWhenAllowed). The load
 * flush drops pendingEvents for a visitor not yet opted in, so an event fired
 * on mount, before the banner resolves, would otherwise never be recorded.
 * Replayed by grantCapturing, dropped by denyCapturing.
 */
const awaitingConsent: Array<{ name: EventName; props?: Record<string, unknown> }> = [];

/** Named events queued before load, flushed on load if opted in. */
const pendingEvents: Array<{ name: EventName; props?: Record<string, unknown> }> =
  [];

/** True during the Puppeteer prerender crawl (scripts/prerender.mjs). */
function isPrerender(): boolean {
  return (
    typeof window !== "undefined" &&
    (window as unknown as { __PRERENDER__?: boolean }).__PRERENDER__ === true
  );
}

// ─── Init ────────────────────────────────────────────────────────────────────

/**
 * Lazy-load and initialise PostHog once, on the client only. No-ops when the
 * key is unset or during prerender. Returns the load promise so callers/tests
 * can await readiness; main.tsx calls it fire-and-forget before rendering.
 */
export function initAnalytics(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (isPrerender()) return Promise.resolve();
  if (!POSTHOG_KEY) return Promise.resolve();
  if (loadStarted) return Promise.resolve();
  loadStarted = true;

  return import("posthog-js").then(({ default: posthog }) => {
    // Defensive: posthog.init() runs only here, guarded by loadStarted, so in
    // practice __loaded is always false at this point. If a second init path is
    // ever added, adopt the existing instance rather than re-initialising (the
    // buffered intent below is only meaningful on the first, real init).
    if (posthog.__loaded) {
      ph = posthog;
      return;
    }
    posthog.init(POSTHOG_KEY, {
      api_host: POSTHOG_HOST,
      // Mirror app.zensus.app: only create a person record after identify().
      person_profiles: "identified_only",
      // $pageview is captured manually in PostHogPageview on each route change,
      // so we get the correct pathname for every client-side navigation.
      capture_pageview: false,
      capture_pageleave: true,
      // See file header: funnel-only events, cost + EU data minimisation.
      autocapture: false,
      // Set here so a project setting cannot turn them on at load: the session
      // recorder and survey scripts are about 100 KB and were the longest tasks
      // on a mobile load (Oct 2026). Replay starts later instead, on the first
      // interaction: see startRecordingOnFirstInteraction.
      disable_session_recording: true,
      disable_surveys: true,
      // Scope the distinct_id cookie to the registrable domain so any future
      // subdomain of this site shares one anonymous id. It does NOT reach the
      // product app: app.zensus.app is a different registrable domain once the
      // marketing site moves, and a cookie carries only one Domain attribute.
      // Marketing visitors and product users are therefore separate PostHog
      // people by design; see the domain-move notes before "fixing" this.
      cross_subdomain_cookie: true,
      // Start opted OUT: no capture and no analytics cookie until consent is
      // resolved. ConsentBanner calls grantCapturing()/denyCapturing() based on
      // the visitor's region + choice; main.tsx opts in synchronously for a
      // returning "granted" visitor. (See lib/consent.ts + ConsentBanner.tsx.)
      opt_out_capturing_by_default: true,
    });
    ph = posthog;

    // Apply opt intent recorded while the SDK was loading.
    if (optOutRequested) {
      posthog.opt_out_capturing();
    } else if (optInRequested) {
      posthog.opt_in_capturing();
    }
    // Flush buffered intent ONLY when the visitor is opted in, so we never
    // capture before consent.
    if (optInRequested && !optOutRequested) {
      if (pendingPageview) {
        posthog.capture("$pageview", { $current_url: pendingPageview });
      }
      for (const e of pendingEvents) posthog.capture(e.name, e.props);
      startRecordingOnFirstInteraction();
    }
    pendingPageview = null;
    pendingEvents.length = 0;
  });
}

/**
 * Session replay for consented visitors, started on the first scroll, tap or
 * key press so the recorder never competes with the first paint on a phone.
 * The product app is on the replay URL blocklist in PostHog; this file only
 * runs on the marketing site.
 */
function startRecordingOnFirstInteraction(): void {
  if (recordingArmed || typeof window.addEventListener !== "function") return;
  recordingArmed = true;
  const triggers = ["scroll", "pointerdown", "keydown"] as const;
  const start = () => {
    for (const name of triggers) window.removeEventListener(name, start);
    recordingArmed = false;
    if (!optOutRequested) ph?.startSessionRecording();
  };
  for (const name of triggers) window.addEventListener(name, start, { passive: true });
}

/** Start capturing (call once the visitor has consented / implied consent). */
export function grantCapturing(): void {
  optInRequested = true;
  optOutRequested = false;
  // Clarity and Tag Manager follow the same consent decision.
  startClarity();
  startTagManager();
  if (ph) {
    ph.opt_in_capturing();
    startRecordingOnFirstInteraction();
  }
  for (const e of awaitingConsent.splice(0)) track(e.name, e.props);
}

/** Stop capturing and clear analytics persistence (visitor declined). */
export function denyCapturing(): void {
  optOutRequested = true;
  optInRequested = false;
  stopClarity();
  stopTagManager();
  // Drop anything buffered before the decision; a declined visitor is not
  // captured retroactively.
  pendingPageview = null;
  pendingEvents.length = 0;
  awaitingConsent.length = 0;
  if (ph) ph.opt_out_capturing();
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Capture a $pageview for the given absolute URL. Buffers until the SDK loads. */
export function capturePageview(url: string): void {
  if (ph) {
    ph.capture("$pageview", { $current_url: url });
    return;
  }
  pendingPageview = url;
}

/** Fire a named event with optional properties. Buffers until the SDK loads. */
export function track(event: EventName, props?: Record<string, unknown>): void {
  // Tag every event with the visitor's homepage hero_cta arm (stamped on
  // <html> by index.html, see lib/hero-arm.ts), so the signup dialog's
  // continue clicks and the navbar's clicks can be split by arm too, not only
  // the hero's own events.
  const heroCta = typeof document !== "undefined" ? document.documentElement.dataset.heroCta : undefined;
  if (heroCta) props = { hero_cta: heroCta, ...props };
  if (ph) {
    ph.capture(event, props);
    return;
  }
  pendingEvents.push({ name: event, props });
}

/**
 * Record an event a page fires on mount (an impression), even when the
 * visitor's consent is decided after it: sent now if capturing is allowed,
 * held until grantCapturing otherwise, and never sent for a visitor who
 * declines.
 */
export function trackWhenAllowed(event: EventName, props?: Record<string, unknown>): void {
  if (optOutRequested) return;
  if (optInRequested) {
    track(event, props);
    return;
  }
  awaitingConsent.push({ name: event, props });
}

/**
 * The `action` a sign-up click carries on marketing_cta_clicked (with
 * destination "trial"): "Continue with Google" starts Google sign-in through
 * the app's /start entry, "Continue with email" opens the app's login page for
 * the email link. Until 20 Dec 2026 the Google button sent "open_app_login".
 */
export const START_ACTIONS = {
  GOOGLE: "start_google",
  EMAIL: "start_email",
} as const;

export type StartAction = (typeof START_ACTIONS)[keyof typeof START_ACTIONS];

/** Convenience: record a CTA click with its on-page location. */
export function trackCtaClick(
  location: string,
  props?: Record<string, unknown>,
): void {
  track(EVENTS.CTA_CLICKED, { location, ...props });
}

