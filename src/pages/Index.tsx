import { SITE_URL } from "@/lib/constants";
import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import { HERO_MESH } from "@/components/landing/hero-mesh";
import CustomerStory from "@/components/landing/CustomerStory";
import { TrustBar } from "@/components/landing/TrustBar";
import Problem from "@/components/landing/Problem";
import RunwayFeature from "@/components/landing/RunwayFeature";
import Bento from "@/components/landing/Bento";
import Comparison from "@/components/landing/Comparison";
import HowItWorks from "@/components/landing/HowItWorks";
import FAQ from "@/components/landing/FAQ";
import Resources from "@/components/landing/Resources";
import FinalCTABand from "@/components/landing/FinalCTABand";
import Footer from "@/components/landing/Footer";

const Index = () => {
  // Render the prerendered content immediately. (Previously this gated the
  // whole page behind a 300ms `isLoading` skeleton, which on hydration
  // unmounted the prerendered hero (including the LCP image) and remounted
  // it a beat later, delaying Largest Contentful Paint. There is no async
  // data here, so the loading state was pure cost.)
  // The cream brand theme is applied by ThemeScope in App.tsx (per-route
  // class on <html>), not here. See the comment there for the prerender
  // ordering constraint that forced the move.

  useEffect(() => {
    if (window.location.hash) {
      const id = window.location.hash.replace("#", "");
      const el = document.getElementById(id);
      if (el) {
        const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        setTimeout(() => el.scrollIntoView({ behavior: smooth ? "smooth" : "auto" }), 50);
      }
    }
  }, []);

  return (
    // overflow-x-clip, not hidden: clip trims anything that bleeds off the
    // edge without making a scroll container, so the pinned sections' sticky
    // stages keep working.
    <div className="min-h-screen overflow-x-clip bg-background">
      <Helmet>
        {/* Title and description name the audience (6 Dec 2026, chosen with
            the user). Search Console for the 3 months to 6 Dec showed the
            homepage earning clicks only on brand searches ("zensus", 16 of
            16); no QuickBooks, HubSpot or "cash flow forecasting" query
            reached it, so the integration wording earned nothing. The brand
            leads because Google was already rewriting the old "... | Zensus"
            title to start with it. The description follows hero v4 (handoff
            25-hero-v4, 7 Dec 2026): the demo and getting started. "and", not "&", keeps the title at
            Google's 60 characters (search-snippets.test.ts counts the raw
            "&amp;"). Do not add fractional CFOs until the app manages several
            clients per login and Pricing and About stop framing a fractional
            CFO as the alternative. The H1 still differs from the title, which
            keeps Google from swapping one for the other. og:/twitter: titles
            stay in step with the title. */}
        <title>Zensus: Cash Flow Forecasting for Agencies and Service Firms</title>
        <meta name="description" content="Cash flow forecasting for agencies and service firms. See your next 13 weeks of cash. Explore the live demo, no signup, or get started with no card." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${SITE_URL}/`} />
        <meta property="og:site_name" content="Zensus" />
        <meta property="og:title" content="Zensus: Cash Flow Forecasting for Agencies and Service Firms" />
        <meta property="og:description" content="Cash flow forecasting for agencies and service firms. See your next 13 weeks of cash. Explore the live demo, no signup, or get started with no card." />
        <meta property="og:image" content={`${SITE_URL}/og/home.png`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content="Zensus homepage social preview card" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Zensus: Cash Flow Forecasting for Agencies and Service Firms" />
        <meta name="twitter:description" content="Cash flow forecasting for agencies and service firms. See your next 13 weeks of cash. Explore the live demo, no signup, or get started with no card." />
        <meta name="twitter:image" content={`${SITE_URL}/og/home.png`} />
        <link rel="canonical" href={`${SITE_URL}/`} />
        {/* The hero's mesh background fills the first screen: preload the
            AVIF the CSS picks at each width (hero-mesh.ts). The H1 is the LCP
            element and Geist is already preloaded in index.html; one variable
            file covers 600 and 700. Browsers without AVIF skip these and
            fetch the WebP fallback from the CSS. */}
        <link rel="preload" as="image" type="image/avif" href={HERO_MESH.narrow.avif} media={`(max-width: ${HERO_MESH.switchPx - 1}px)`} />
        <link rel="preload" as="image" type="image/avif" href={HERO_MESH.wide.avif} media={`(min-width: ${HERO_MESH.switchPx}px)`} />
      </Helmet>
      {/* 01-navbar: redesigned (shared by every route). */}
      <Navbar />
      <main>
        {/* Homepage redesign order (handoff 00-overview). SecurityStrip and
            PricingPreview left the homepage; their content lives on /security
            and /pricing. The proof strip keeps the encryption claims as
            visible text, and the final CTA band carries the price with an
            in-content /pricing link. */}
        {/* 18-hero-v2: replaces 02-hero. The Cash flow card ends at the
            800px fold on a 1280x800 screen. */}
        <Hero />
        {/* 18-hero-v2 proof strip (replaces 03-proof-strip), just below the
            fold. */}
        <TrustBar />
        {/* 19-customer-story-problem (41a): customer story. */}
        <CustomerStory />
        {/* 19-customer-story-problem (43a/44a): problem. */}
        <Problem />
        {/* 20 (45a/46a): the cash flow product (pinned). */}
        <RunwayFeature />
        {/* 21 (16d revised): everything stays in sync (pinned). */}
        <Bento />
        {/* 22 (48a/48b): how Zensus compares (pinned). */}
        <Comparison />
        {/* 23 (49a/49b): how it works (pinned). */}
        <HowItWorks />
        {/* 11-faq: redesigned (search-first; keeps the FAQPage JSON-LD). */}
        <FAQ />
        {/* Kept on purpose, against the handoff's removal list: this is the
            only in-content homepage link to the free tools and key guides
            (internal-links.test.ts). The payroll calendar holds about two
            thirds of search impressions and is mid-measurement until the
            25 Oct 2026 Search Console export. Remove it only once a
            redesigned section carries these links. */}
        <Resources />
        {/* 12-final-cta: redesigned (rounded bottom onto the footer). */}
        <FinalCTABand />
      </main>
      {/* 13-footer: redesigned (sitewide). */}
      <Footer />
    </div>
  );
};

export default Index;
