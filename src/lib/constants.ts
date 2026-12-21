// Canonical public origin for this site. Every absolute URL the app emits
// (canonicals, og/twitter tags, JSON-LD @ids, sitemap entries) derives from
// this one constant, so changing domains is a one-line edit rather than a
// find-and-replace across the repo. Must stay in step with scripts/site.mjs;
// src/lib/site-url.test.ts fails the build if the two drift apart.
export const SITE_URL = "https://zensus.finance";

// Display form, for places that show the domain as text rather than link it.
export const SITE_HOST = SITE_URL.replace(/^https?:\/\//, "");

// The previous public origin. The marketing site moved to SITE_URL and this
// host now redirects to it, apex and www only; the product and API subdomains
// are untouched. Named here rather than written into copy as a literal so every
// place that depends on the redirect is findable when it is eventually retired.
// Mirrored by LEGACY_SITE_URL in api/_lib/site.ts.
export const LEGACY_SITE_URL = "https://zensus.app";
export const LEGACY_SITE_HOST = LEGACY_SITE_URL.replace(/^https?:\/\//, "");

// The product application. This is a different registrable domain from
// SITE_URL now that the marketing site has moved, which is the reason no cookie
// is shared between the two; see src/lib/analytics/events.ts.
export const APP_URL = "https://app.zensus.app";
export const APP_HOST = APP_URL.replace(/^https?:\/\//, "");

// Primary CTA destination. Update this one constant to change where "Talk to us" routes site-wide.
// Founder to confirm exact URL at implementation time.
export const TALK_TO_US_URL = "https://calendly.com/hello-zensus/introcall";
export const SIGN_IN_URL = `${APP_URL}/login`;

// The sign-up buttons' destination, labelled "Continue with Google" (the name
// is kept for analytics). Since free access (2026-12-19) there is no paywall at
// signup, so new visitors go straight into the app after sign-in, never to
// /subscribe.
//
// It points at the app's /start entry, not at its Google route directly
// (user, 20 Dec 2026): /start sends a visitor who already has a session to
// /runway and starts Google sign-in for everyone else, skipping the app's
// login page, which took about 6 s to show its buttons on a phone. Visitors
// without Google use "Continue with email", which links to SIGN_IN_URL.
//
// rel="nofollow" (START_TRIAL_REL) only says the link is not an endorsement;
// it does not stop a crawler fetching the URL. What keeps search crawlers off
// /start and the Google route is the app's robots.txt, which disallows both.
export const START_TRIAL_URL = `${APP_URL}/start`;
export const START_TRIAL_REL = "nofollow";

// The legal entity, its registered addresses and its support mailbox, as
// published in the footer, the legal pages' contact blocks and /llm-info.
// index.html cannot import this file, so its Organization schema repeats the
// same values as literals; keep the two in step. Mail stays on zensus.app.
export const LEGAL_NAME = "Zensus Inc.";
export const SUPPORT_EMAIL = "support@zensus.app";
export const COMPANY_ADDRESSES = [
  {
    label: "Delaware",
    street: "254 Chapman Rd, Ste 208 #23940",
    locality: "Newark",
    region: "DE",
    postalCode: "19702",
    country: "US",
  },
  {
    label: "Texas",
    street: "17350 State Hwy 249, Ste 220 #32525",
    locality: "Houston",
    region: "TX",
    postalCode: "77064",
    country: "US",
  },
] as const;

// Public profiles. The same URLs sit in the Organization sameAs in index.html
// and on the Wikidata item Q141775682. The footer shows LinkedIn, X,
// Instagram and Google: GitHub was dropped in the redesign (handoff 13-footer) and
// YouTube at the user's request (21 Oct 2026). Both stay here and in sameAs
// because they are still the company's profiles. `google` is the Google
// Business Profile (Maps place 0x8640cd947ac66ab9:0xaedbbf85b706ba47, the
// Houston address), linked by its CID, the stable form of a Maps place URL.
export const COMPANY_PROFILES = {
  linkedin: "https://www.linkedin.com/company/zensusai",
  x: "https://x.com/zensusai",
  youtube: "https://www.youtube.com/channel/UCfQAlHd9bQN-aZmV-e5x1VQ",
  instagram: "https://www.instagram.com/zensus.finance/",
  github: "https://github.com/ZensusAI",
  google: "https://maps.google.com/?cid=12599874963521321543",
} as const;

