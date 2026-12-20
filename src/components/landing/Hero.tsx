import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { H1_LINES, SUBHEAD } from "./hero-copy";
import { HERO_MESH } from "./hero-mesh";
import { HeroDemoCard, type DemoSelection } from "./HeroDemoCard";
import { START_TRIAL_REL, START_TRIAL_URL, TALK_TO_US_URL } from "@/lib/constants";
import { EVENTS, START_ACTIONS, track, trackCtaClick, trackWhenAllowed } from "@/lib/analytics/events";
import { ContinueWithEmailLink } from "./TryItNowButton";
import { currentHeroArm } from "@/lib/hero-arm";
import { weekLabel, type Question } from "@/lib/hero-demo";


const meshStyle = {
  "--mesh-n-avif": `url(${HERO_MESH.narrow.avif})`,
  "--mesh-n-webp": `url(${HERO_MESH.narrow.webp})`,
  "--mesh-w-avif": `url(${HERO_MESH.wide.avif})`,
  "--mesh-w-webp": `url(${HERO_MESH.wide.webp})`,
} as CSSProperties;

const ring =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
const btnBase = `flex h-12 w-full items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-colors min-[760px]:w-auto ${ring}`;
const primary = `${btnBase} bg-[#22C573] px-6 text-[15px] text-[#0F1C16] shadow-[0_0_0_1px_#EBD9A6,0_0_18px_rgba(235,217,166,.6),0_4px_6px_-1px_rgba(0,0,0,.1)] hover:bg-[#1FB468]`;
const secondary = `${btnBase} border border-[#EBDCB8] bg-[#FFFDF7] px-[22px] text-sm text-[#1A2A28] hover:border-[rgba(34,197,115,.6)]`;
const buttonRow = "mt-[22px] flex w-full max-w-[300px] flex-col items-center gap-3 min-[760px]:w-auto min-[760px]:max-w-none min-[760px]:flex-row";
const caption = "m-0 mt-2.5 text-[13px] leading-[1.5] text-muted-foreground";

const Arrow = () => <ArrowRight size={16} aria-hidden />;

// "Continue with Google": a plain link to the app's /start entry, with no
// dialog in between (user, 20 Dec 2026). It works from the prerendered HTML
// before the app script loads; /start sends a signed-in visitor to the app and
// starts Google sign-in for anyone else.
function StartTrial({ className }: { className: string }) {
  return (
    <a
      href={START_TRIAL_URL} rel={START_TRIAL_REL}
      className={className}
      onClick={() => {
        const arm = currentHeroArm();
        track(EVENTS.HERO_START_CLICK, { arm, method: "google" });
        trackCtaClick("hero", { destination: "trial", action: START_ACTIONS.GOOGLE, arm });
      }}
    >
      Continue with Google
      <Arrow />
    </a>
  );
}

// The sign-up path for visitors without Google, one line under the buttons.
// The arm is read on click, as in StartTrial.
function StartWithEmail() {
  return (
    <p className={caption}>
      <ContinueWithEmailLink
        source="hero"
        trackProps={() => ({ arm: currentHeroArm() })}
        onClick={() => track(EVENTS.HERO_START_CLICK, { arm: currentHeroArm(), method: "email" })}
      />
    </p>
  );
}

/*
 * Hero v4 (handoff 25-hero-v4, 7 Dec 2026), replacing hero v2 (18-hero-v2):
 * a two-line headline, the subhead, two buttons, a quiet trust line, then
 * the demo card (HeroDemoCard), a working forecast on
 * sample data with no signup.
 *
 * The buttons are the hero_cta A/B test (lib/hero-arm.ts). Both arms are in
 * the markup; index.css shows the one index.html stamped on <html>. Until a
 * /demo page exists, "Explore live demo" scrolls to the card and opens its
 * first question, as the handoff says. The control arm's "Open the full demo"
 * card link is left out until then, so the card header reads "Live, on sample
 * data" in both arms (agreed with the user, 7 Dec 2026).
 *
 * Changes from the handoff, agreed with the user: the subhead names agencies
 * and service firms (the homepage title's audience, 6 Dec 2026) rather than
 * "small businesses and finance teams"; the page title stays as it is; Get
 * started (now "Continue with Google", with a "Continue with email" link
 * under the buttons) goes straight to sign-in (it opened a signup dialog
 * until 20 Dec 2026); the control
 * arm's second button reads "Chat with Founder" and books the intro call;
 * the "Works with" logos stay in the proof strip below (TrustBar) rather
 * than the hero; and the hero is set one step smaller than the handoff
 * (H1 54px, card 920px), as if zoomed out (user, 7 Dec 2026).
 */
const Hero = () => {
  const [sel, setSel] = useState<DemoSelection>({ q: null, w: null });
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    trackWhenAllowed(EVENTS.HERO_VIEW, { arm: currentHeroArm() });
  }, []);

  // Pressing a selected question clears it; a week clears the question and
  // the reverse. Only a new selection is tracked.
  const onQuestion = (q: Question, source = "chip") => {
    const next = sel.q === q && source === "chip" ? null : q;
    setSel({ q: next, w: null });
    if (next) track(EVENTS.HERO_DEMO_QUESTION, { question: q, source, arm: currentHeroArm() });
  };

  const onWeek = (w: number) => {
    const next = sel.w === w ? null : w;
    setSel({ q: null, w: next });
    if (next != null) track(EVENTS.HERO_DEMO_WEEK, { week: weekLabel(new Date(), w), index: w, arm: currentHeroArm() });
  };

  const exploreDemo = (e: React.MouseEvent) => {
    e.preventDefault();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    cardRef.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
    onQuestion("tight", "explore_button");
  };

  return (
    <section id="hero" className="relative overflow-hidden bg-background">
      <div aria-hidden style={meshStyle} className="hero-mesh pointer-events-none absolute inset-x-0 top-0 bg-cover bg-center bg-no-repeat opacity-90" />

      <div className="relative mx-auto flex max-w-[1280px] flex-col items-center px-5 pb-10 pt-[88px] text-center min-[760px]:px-16 min-[760px]:pb-12 min-[760px]:pt-16">
        {/* From 760px the copy is centred in the first screen, leaving room
            for the top half of the demo card (176px of its 352px) above the
            fold: 100svh less the 64px navbar, the card's 22px margin and
            176px. Clamped so short and very tall windows stay sensible
            (user, 7 Dec 2026). */}
        <div className="flex w-full flex-col items-center min-[760px]:min-h-[clamp(440px,calc(100svh-262px),760px)] min-[760px]:justify-center min-[760px]:py-8">
        <h1 className="m-0 flex max-w-[780px] flex-col text-balance text-[36px] font-bold leading-[1.05] tracking-[-0.035em] text-foreground min-[760px]:text-[46px] min-[1024px]:text-[54px]">
          <span>{H1_LINES[0]}</span> <span className="text-[#0E5C3A]">{H1_LINES[1]}</span>
        </h1>

        <p className="m-0 mt-3 max-w-[600px] text-pretty text-[15.5px] leading-[1.55] text-muted-foreground min-[760px]:mt-4 min-[760px]:text-[17px]">
          {SUBHEAD}
        </p>

        {/* Arm "demo" (51a/51b). */}
        <div className="hero-arm-demo contents">
          <div className={buttonRow}>
            <a href="#hero-demo" className={primary} onClick={exploreDemo}>
              Explore live demo
              <Arrow />
            </a>
            <StartTrial className={secondary} />
          </div>
          <StartWithEmail />
          <p className={caption}>No signup required for the demo.</p>
        </div>

        {/* Arm "control" (51c). */}
        <div className="hero-arm-control contents">
          <div className={buttonRow}>
            <StartTrial className={primary} />
            <a
              href={TALK_TO_US_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={secondary}
              onClick={() => {
                const arm = currentHeroArm();
                track(EVENTS.HERO_TALK_CLICK, { arm });
                trackCtaClick("hero", { destination: "talk", arm });
              }}
            >
              Chat with Founder
              <Arrow />
            </a>
          </div>
          <StartWithEmail />
          <p className={caption}>No card to start. Cancel anytime.</p>
        </div>

        {/* Trust line. Only claims already published on the site:
            "Encrypted, US-hosted" (proof strip, Security) and "Credentials
            stay with Plaid and Intuit" (FAQ, About). Not "read-only" until
            every connection is confirmed read-only. */}
        <div className="mt-4 flex flex-col items-center">
          <ul className="m-0 flex list-none flex-wrap justify-center gap-x-5 gap-y-1.5 p-0 text-[13px] leading-[1.4] text-muted-foreground">
            <li className="flex items-center gap-1.5">
              <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden>
                <path d="M7.5 10.5V7.75a4.5 4.5 0 0 1 9 0v2.75" fill="none" stroke="#0E5C3A" strokeWidth="2.4" strokeLinecap="round" />
                <rect x="4.5" y="10" width="15" height="11.5" rx="3" fill="#0E5C3A" />
              </svg>
              Encrypted, US-hosted
            </li>
            <li className="flex items-center gap-1.5">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0E5C3A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M12 2.5 4.5 5.5v6c0 4.6 3.2 8.4 7.5 10 4.3-1.6 7.5-5.4 7.5-10v-6z" />
                <path d="m8.8 12 2.2 2.2 4.2-4.4" />
              </svg>
              Credentials stay with Plaid and Intuit
            </li>
          </ul>
        </div>

        </div>

        <HeroDemoCard ref={cardRef} sel={sel} onQuestion={(q) => onQuestion(q)} onWeek={onWeek} />
      </div>
    </section>
  );
};

export default Hero;
