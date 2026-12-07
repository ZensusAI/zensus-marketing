import g2Logo from "@/assets/g2-logo-circle.png";

const G2_REVIEW_URL = "https://www.g2.com/products/zensus/reviews";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring";

/*
 * Proof strip below the hero's first screen. Handoff 25-hero-v4 (7 Dec 2026)
 * trims it to the G2 review: "Works with" and the security line now sit in
 * the hero's trust strip, so repeating them here would say the same thing
 * twice. The G2 mark is the official file, resized only. G2 lists one review,
 * so the copy never says "rated" or gives an average. The link takes its
 * accessible name from its visible text, with extra words in an sr-only span
 * at the end, so the name contains what is on screen (WCAG 2.5.3).
 */
export const TrustBar = () => (
  <section aria-label="Customer review" className="relative z-10 border-y border-border bg-[#F8EFD8]">
    <div className="mx-auto flex max-w-[1280px] justify-center">
      <a
        href={G2_REVIEW_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={`flex min-h-[84px] items-center gap-4 px-8 py-[18px] text-foreground transition-colors hover:bg-[#F4E9CE] min-[760px]:min-h-[96px] ${focusRing}`}
      >
        <img src={g2Logo} alt="G2" width={44} height={44} className="h-11 w-11 shrink-0" />
        <span className="flex min-w-0 flex-col gap-1 text-left">
          <span className="whitespace-nowrap text-base font-semibold leading-[1.25] tracking-[-0.01em]">5/5 on G2</span>
          <span className="text-[13px] leading-[1.35] text-muted-foreground underline underline-offset-2">
            Read the review<span className="sr-only"> (1 review, opens in a new tab)</span>
          </span>
        </span>
      </a>
    </div>
  </section>
);
