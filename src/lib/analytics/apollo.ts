/**
 * Apollo website tracker (names the company behind a visit) for the marketing
 * site. Apollo has no consent setting of its own, so this file is the gate: the
 * script loads only after the visitor accepts, like PostHog, Clarity and Tag
 * Manager. Do not put it back in index.html, where it ran for everyone.
 *
 * It starts on the first interaction, or 8 seconds after the accept, so it
 * never competes with the first paint. A loaded script cannot be unloaded, so
 * ConsentBanner reloads the page when a visitor withdraws consent.
 */

const APP_ID = "6a1e52e88793c0000ccaf45e";
const IDLE_START_MS = 8_000;
const TRIGGERS = ["scroll", "pointerdown", "keydown", "mousemove", "touchstart"] as const;

type ApolloWindow = Window & {
  __PRERENDER__?: boolean;
  trackingFunctions?: { onLoad: (options: { appId: string }) => void };
};

let loaded = false;
let timer: ReturnType<typeof setTimeout> | undefined;

function disarm(): void {
  for (const name of TRIGGERS) window.removeEventListener(name, load);
  clearTimeout(timer);
  timer = undefined;
}

function load(): void {
  disarm();
  if (loaded) return;
  loaded = true;
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://assets.apollo.io/micro/website-tracker/tracker.iife.js?nocache=${Math.random().toString(36).slice(2)}`;
  script.onload = () => (window as ApolloWindow).trackingFunctions?.onLoad({ appId: APP_ID });
  document.head.appendChild(script);
}

/** The visitor accepted: start Apollo soon, off the first paint. */
export function startApollo(): void {
  if (typeof window === "undefined" || typeof window.addEventListener !== "function") return;
  if ((window as ApolloWindow).__PRERENDER__ || loaded || timer !== undefined) return;
  for (const name of TRIGGERS) window.addEventListener(name, load, { passive: true });
  timer = setTimeout(load, IDLE_START_MS);
}

/** The visitor declined: cancel a start that has not happened yet. */
export function stopApollo(): void {
  if (timer !== undefined) disarm();
}
