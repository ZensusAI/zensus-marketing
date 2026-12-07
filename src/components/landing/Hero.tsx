import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import plaidLogo from "@/assets/integrations/plaid.svg";
import quickbooksLogo from "@/assets/integrations/quickbooks-logo-black.png";
import { H1_LINES, SUBHEAD } from "./hero-copy";
import { HERO_MESH } from "./hero-mesh";
import { HeroDemoCard, type DemoSelection } from "./HeroDemoCard";
import { SignupModal } from "./SignupModal";
import { TALK_TO_US_URL } from "@/lib/constants";
import { EVENTS, track, trackCtaClick } from "@/lib/analytics/events";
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
const logoFocus = `rounded-sm ${ring}`;
const btnBase = `flex h-[52px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-colors min-[760px]:w-auto ${ring}`;
const primary = `${btnBase} bg-[#22C573] px-7 text-base text-[#0F1C16] shadow-[0_0_0_1px_#EBD9A6,0_0_18px_rgba(235,217,166,.6),0_4px_6px_-1px_rgba(0,0,0,.1)] hover:bg-[#1FB468]`;
const secondary = `${btnBase} border border-[#EBDCB8] bg-[#FFFDF7] px-[26px] text-[15px] text-[#1A2A28] hover:border-[rgba(34,197,115,.6)]`;
const buttonRow = "mt-[26px] flex w-full max-w-[300px] flex-col items-center gap-3 min-[760px]:w-auto min-[760px]:max-w-none min-[760px]:flex-row";
const caption = "m-0 mt-3 text-sm leading-[1.5] text-muted-foreground";
const wordmark = "text-sm font-semibold tracking-[-0.01em] text-[#1A2A28]";

const Arrow = () => <ArrowRight size={16} aria-hidden />;

function StartTrial({ className }: { className: string }) {
  return (
    <SignupModal>
      <button
        type="button"
        className={className}
        onClick={() => {
          const arm = currentHeroArm();
          track(EVENTS.HERO_START_CLICK, { arm });
          trackCtaClick("hero", { destination: "trial", action: "open_signup_modal", arm });
        }}
      >
        Start free trial
        <Arrow />
      </button>
    </SignupModal>
  );
}

/*
 * Hero v4 (handoff 25-hero-v4, 7 Dec 2026), replacing hero v2 (18-hero-v2):
 * a two-line headline, the subhead, two buttons, a quiet trust and
 * integrations strip, then the demo card (HeroDemoCard), a working forecast on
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
 * "small businesses and finance teams"; the page title stays as it is; Start
 * free trial opens the same signup dialog as the navbar; the integration
 * marks link to their pages (the homepage must link to them, see
 * internal-links.test.ts) and reuse the repo's resized copies of the same
 * official files.
 */
const Hero = () => {
  const [sel, setSel] = useState<DemoSelection>({ q: null, w: null });
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    track(EVENTS.HERO_VIEW, { arm: currentHeroArm() });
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

      <div className="relative mx-auto flex max-w-[1280px] flex-col items-center px-5 pb-10 pt-[100px] text-center min-[760px]:px-16 min-[760px]:pb-14 min-[760px]:pt-[116px]">
        <h1 className="m-0 flex max-w-[900px] flex-col text-balance text-[40px] font-bold leading-[1.04] tracking-[-0.035em] text-foreground min-[760px]:text-[54px] min-[1024px]:text-[64px]">
          <span>{H1_LINES[0]}</span> <span className="text-[#0E5C3A]">{H1_LINES[1]}</span>
        </h1>

        <p className="m-0 mt-3.5 max-w-[660px] text-pretty text-[16.5px] leading-[1.55] text-muted-foreground min-[760px]:mt-[18px] min-[760px]:text-[19px]">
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
              Talk to us
              <Arrow />
            </a>
          </div>
          <p className={caption}>14 days free, cancel anytime.</p>
        </div>

        {/* Trust and integrations. Only claims already published on the site:
            "Encrypted, US-hosted" (proof strip, Security) and "Credentials
            stay with Plaid and Intuit" (FAQ, About). Not "read-only" until
            every connection is confirmed read-only. */}
        <div className="mt-[18px] flex flex-col items-center gap-3 min-[760px]:mt-4 min-[760px]:gap-2.5">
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
          <div className="flex flex-wrap items-center justify-center gap-x-[18px] gap-y-2.5">
            <span className="text-[13px] text-muted-foreground">Works with</span>
            <Link to="/integrations/plaid" aria-label="Plaid integration" className={`inline-flex h-7 shrink-0 items-center rounded-full bg-forest px-3 ${logoFocus}`}>
              <img src={plaidLogo} alt="Plaid" width={45} height={17} className="block h-[17px] w-auto" />
            </Link>
            <Link to="/integrations/quickbooks" aria-label="Intuit QuickBooks integration" className={`mx-1.5 shrink-0 ${logoFocus}`}>
              <img src={quickbooksLogo} alt="Intuit QuickBooks" width={86} height={22} className="block h-[22px] w-auto" />
            </Link>
            <Link to="/integrations/hubspot" aria-label="HubSpot integration" className={`${wordmark} ${logoFocus}`}>
              HubSpot
            </Link>
            <Link to="/integrations/slack" aria-label="Slack integration" className={`${wordmark} ${logoFocus}`}>
              Slack
            </Link>
          </div>
        </div>

        <HeroDemoCard ref={cardRef} sel={sel} onQuestion={(q) => onQuestion(q)} onWeek={onWeek} />
      </div>
    </section>
  );
};

export default Hero;
