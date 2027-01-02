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
 * Loading: nothing here runs before the visitor accepts. posthog-js (~150KB)
 * is **lazy-loaded** by grantCapturing, never earlier, because the library
 * stores a visitor id and contacts PostHog as soon as it starts, even when it
 * is opted out. Events after the accept are buffered until the chunk resolves;
 * events before it are dropped, except impressions held by trackWhenAllowed.
 *
 * Safe-by-default:
 * - No-ops when VITE_PUBLIC_POSTHOG_KEY is unset (e.g. Vercel preview builds).
 * - Skips init during the Puppeteer prerender crawl (`window.__PRERENDER__`,
 *   set by scripts/prerender.mjs) so the build server never emits bot pageviews.
 * - autocapture is OFF: the funnel only needs $pageview + marketing_cta_clicked;
 *   leaving it on would multiply event volume on launch-spike traffic and
 *   broaden what we collect.
 */

import type { PostHog } from "posthog-js";
import { startApollo, stopApollo } from "./apollo";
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
/** The load in progress or finished; cleared if a decline stopped it. */
let loading: Promise<void> | null = null;
/** Opt intent recorded before the SDK finished loading. */
let optInRequested = false;
let optOutRequested = false;
/**
 * Single last-write-wins pageview slot, flushed on load if opted in. If the
 * visitor navigates client-side during the brief chunk-load window only the
 * last route's pageview survives; the funnel-critical entry pageview is never
 * the casualty (it flushes on the first resolve, or ConsentBanner re-captures
 * it on accept). One slot also collapses a re-capture of the same URL to a
 * single $pageview.
 */
let pendingPageview: string | null = null;
/** True while listeners wait for the first interaction to start session replay. */
let recordingArmed = false;

/**
 * Impressions waiting for a consent decision (trackWhenAllowed). track()
 * drops events before the visitor accepts, so an event fired on mount, before
 * the banner is answered, would otherwise never be recorded.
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
 * Lazy-load and initialise PostHog once, on the client only, for a visitor who
 * accepted. No-ops before that, when the key is unset and during prerender.
 * grantCapturing calls it; tests call it again to await readiness.
 */
export function initAnalytics(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (isPrerender()) return Promise.resolve();
  if (!POSTHOG_KEY || !optInRequested) return Promise.resolve();
  loading ??= load();
  return loading;
}

function load(): Promise<void> {
  return import("posthog-js").then(({ default: posthog }) => {
    // Declined while the chunk was loading: never start the library.
    if (!optInRequested) {
      loading = null;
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
      // A second lock behind the gate above. load() runs only after an accept,
      // and opt_in_capturing below is what lets anything through.
      opt_out_capturing_by_default: true,
      opt_out_persistence_by_default: true,
    });
    ph = posthog;
    posthog.opt_in_capturing({ captureEventName: false });
    if (pendingPageview) {
      posthog.capture("$pageview", { $current_url: pendingPageview });
    }
    for (const e of pendingEvents) posthog.capture(e.name, e.props);
    startRecordingOnFirstInteraction();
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

/** Start capturing. Call only after the visitor accepted. */
export function grantCapturing(): void {
  optInRequested = true;
  optOutRequested = false;
  // Every tracker on the site follows this one decision.
  startApollo();
  startClarity();
  startTagManager();
  if (ph) {
    ph.opt_in_capturing({ captureEventName: false });
    startRecordingOnFirstInteraction();
  } else {
    void initAnalytics();
  }
  for (const e of awaitingConsent.splice(0)) track(e.name, e.props);
}

/**
 * Stop capturing and clear analytics persistence (visitor declined). True when
 * the trackers were started on this page, so the caller must reload it.
 */
export function denyCapturing(): boolean {
  const wasOn = optInRequested;
  optOutRequested = true;
  optInRequested = false;
  stopApollo();
  stopClarity();
  stopTagManager();
  // Drop anything buffered before the decision; a declined visitor is not
  // captured retroactively.
  pendingPageview = null;
  pendingEvents.length = 0;
  awaitingConsent.length = 0;
  if (ph) ph.opt_out_capturing();
  return wasOn;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Capture a $pageview for the given absolute URL. Buffers until the SDK loads. */
export function capturePageview(url: string): void {
  if (ph) {
    ph.capture("$pageview", { $current_url: url });
    return;
  }
  if (!optInRequested) return;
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
  if (!optInRequested) return;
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

