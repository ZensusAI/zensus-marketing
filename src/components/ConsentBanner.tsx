import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  clearTrackingStorage,
  COOKIE_SETTINGS_EVENT,
  readConsent,
  refusesBySignal,
  writeConsent,
} from "@/lib/consent";
import {
  grantCapturing,
  denyCapturing,
  capturePageview,
} from "@/lib/analytics/events";

function currentUrl(): string {
  return (
    window.location.origin +
    window.location.pathname +
    window.location.search
  );
}

/**
 * Cookie-consent banner, shown to every visitor in every country.
 *
 * No tracker loads until the visitor accepts: PostHog, Clarity, Apollo and Tag
 * Manager (with Google Analytics and the Meta Pixel in it) all start from
 * grantCapturing. The public privacy policy promises this, so do not add a
 * country or a case where the site answers for the visitor.
 *
 * Not shown when a choice is stored, or when the browser sends Global Privacy
 * Control. The footer's "Cookie settings" opens it again at any time.
 *
 * Renders nothing by default, so the Puppeteer prerender never bakes a visible
 * banner into the static HTML; it only appears after the client-side check.
 */
export function ConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if ((window as unknown as { __PRERENDER__?: boolean }).__PRERENDER__) return;
    if (!readConsent() && !refusesBySignal()) setVisible(true);
    const open = () => setVisible(true);
    window.addEventListener(COOKIE_SETTINGS_EVENT, open);
    return () => window.removeEventListener(COOKIE_SETTINGS_EVENT, open);
  }, []);

  if (!visible) return null;

  const accept = () => {
    const alreadyAccepted = readConsent() === "granted";
    writeConsent("granted");
    setVisible(false);
    if (alreadyAccepted) return;
    grantCapturing();
    capturePageview(currentUrl());
  };

  const decline = () => {
    writeConsent("denied");
    const wasOn = denyCapturing();
    clearTrackingStorage();
    setVisible(false);
    // Scripts that already ran cannot be unloaded, so start from a clean page.
    // Not read from the cookie: a browser that blocks cookies never stored the yes.
    if (wasOn) window.location.reload();
  };

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      aria-live="polite"
      className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-xs rounded-lg border border-border bg-background/95 p-3 shadow-lg backdrop-blur supports-[backdrop-filter]:bg-background/80 sm:inset-x-auto sm:right-4 sm:mx-0"
    >
      <p className="text-xs leading-snug text-foreground/80">
        If you accept, we and our partners use cookies and session recordings to
        improve this site and measure our ads. See our{" "}
        <a href="/privacy" className="font-medium text-primary hover:underline">
          Privacy Policy
        </a>
        .
      </p>
      <div className="mt-2.5 flex justify-end gap-2">
        <Button variant="outline" size="sm" onClick={decline}>
          Decline
        </Button>
        <Button size="sm" onClick={accept}>
          Accept
        </Button>
      </div>
    </div>
  );
}
