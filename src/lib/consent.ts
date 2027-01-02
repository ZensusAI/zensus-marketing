// Cookie-consent state.
//
// The decision is stored in a cookie scoped to the site's registrable domain,
// derived from SITE_HOST rather than hardcoded, so it follows a domain change
// without an edit here. On a host that is not the site (localhost, Vercel
// previews) the cookie is host-only: a Domain attribute naming a domain you are
// not on is silently dropped by the browser.
//
// The consent cookie itself is strictly necessary, so it is fine to set before
// the visitor has opted into analytics.

import { SITE_HOST } from "@/lib/constants";

export type ConsentDecision = "granted" | "denied";

const COOKIE = "zensus_cookie_choice";
// The cookie used until January 2027. Outside Europe the site wrote "granted"
// to it without asking, so that value proves nothing and is ignored. "denied"
// was only ever written by the Decline button, so it still counts.
const OLD_COOKIE = "zensus_cookie_consent";
const MAX_AGE = 60 * 60 * 24 * 365; // 1 year

function readCookie(name: string): string | undefined {
  return document.cookie
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${name}=`))
    ?.split("=")[1];
}

/** Read the visitor's own choice, or null if they have not made one. */
export function readConsent(): ConsentDecision | null {
  if (typeof document === "undefined") return null;
  const value = readCookie(COOKIE);
  if (value === "granted" || value === "denied") return value;
  return readCookie(OLD_COOKIE) === "denied" ? "denied" : null;
}

/** Domain attribute for SITE_HOST, or "" on any other host. */
function cookieDomain(): string {
  const host = window.location.hostname;
  return host === SITE_HOST || host.endsWith(`.${SITE_HOST}`) ? `; domain=.${SITE_HOST}` : "";
}

/** Persist the decision, scoped to SITE_HOST (host-only anywhere else). */
export function writeConsent(decision: ConsentDecision): void {
  if (typeof document === "undefined") return;
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${COOKIE}=${decision}; path=/${cookieDomain()}; max-age=${MAX_AGE}; SameSite=Lax${secure}`;
}

/**
 * True when the browser sends Global Privacy Control, a legal opt-out in some
 * US states. A visitor with no stored choice is then treated as declined and
 * not asked; they can still accept through "Cookie settings" in the footer.
 */
export function refusesBySignal(): boolean {
  return (
    typeof navigator !== "undefined" &&
    (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true
  );
}

// PostHog, Google, Meta and Clarity. Apollo's cookie belongs to its own domain
// and cannot be removed from here.
const TRACKER_KEY = /^(ph_|__ph_|_ga|_gid|_gcl_|_fbp|_fbc|_clck|_clsk)/;

/** Remove what the trackers stored on this site. */
export function clearTrackingStorage(): void {
  if (typeof document === "undefined") return;
  for (const entry of document.cookie.split(";")) {
    const name = entry.split("=")[0].trim();
    if (!TRACKER_KEY.test(name)) continue;
    document.cookie = `${name}=; path=/; max-age=0`;
    const domain = cookieDomain();
    if (domain) document.cookie = `${name}=; path=/${domain}; max-age=0`;
  }
  try {
    const keys = Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i));
    for (const key of keys) if (key && TRACKER_KEY.test(key)) localStorage.removeItem(key);
  } catch {
    // Storage can be blocked; then there is nothing to remove.
  }
}

/** Sent by the footer's "Cookie settings" button; ConsentBanner listens. */
export const COOKIE_SETTINGS_EVENT = "zensus:cookie-settings";
