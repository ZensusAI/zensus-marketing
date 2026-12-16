// The homepage hero's A/B test, hero_cta (handoff 25-hero-v4). Arms: "demo"
// (Explore live demo + Start free trial) and "control" (Start free trial +
// Talk to us), 50/50 by visitor.
//
// The arm is chosen by the inline script at the top of index.html, before the
// first paint: it reads the hero_cta cookie, or flips a coin and stores the
// result for 180 days, then stamps data-hero-cta on <html>. Both arms are in
// the prerendered markup and CSS shows only the stamped one (index.css), so a
// static site gets the "server-rendered, no flash" behaviour the handoff asks
// for. ?hero_cta=demo or ?hero_cta=control forces an arm for checking.
//
// Test window: started on merge, stop date fixed at 25 Jan 2027 (about 7
// weeks at ~243 visitors a week). Primary metric: engaged rate. Guardrail:
// trial starts per visitor. Do not stop early.

export type HeroArm = "demo" | "control";

export const HERO_ARM_COOKIE = "hero_cta";

/** The arm stamped on <html>; "demo" when there is no stamp (prerender, tests). */
export function currentHeroArm(): HeroArm {
  if (typeof document === "undefined") return "demo";
  return document.documentElement.dataset.heroCta === "control" ? "control" : "demo";
}
