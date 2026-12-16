import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { HelmetProvider } from "react-helmet-async";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { PostHogPageview } from "./lib/analytics/PostHogPageview";
import { ConsentBanner } from "@/components/ConsentBanner";
import Index from "./pages/Index";
import { isPrivateRoute } from "./lib/private-routes";

// The homepage ships in the initial bundle (most visitors land there and
// the prerendered HTML hydrates fastest when React does not need to
// fetch a separate chunk). Every other route lazy-loads.
const Pricing = lazy(() => import("./pages/Pricing"));
const Blog = lazy(() => import("./pages/Blog"));
const BlogPost = lazy(() => import("./pages/BlogPost"));
const BlogTopic = lazy(() => import("./pages/BlogTopic"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Security = lazy(() => import("./pages/Security"));
const About = lazy(() => import("./pages/About"));
const Privacy = lazy(() => import("./pages/Privacy"));
const Terms = lazy(() => import("./pages/Terms"));
const Subprocessors = lazy(() => import("./pages/Subprocessors"));
const Support = lazy(() => import("./pages/Support"));
const Integrations = lazy(() => import("./pages/Integrations"));
const UseCases = lazy(() => import("./pages/UseCases"));
const RunwayCalculator = lazy(() => import("./pages/tools/RunwayCalculator"));
const PayrollCalendar = lazy(() => import("./pages/tools/PayrollCalendar"));
const ThirteenWeekTemplate = lazy(() => import("./pages/tools/ThirteenWeekTemplate"));
const ZensusVsFloat = lazy(() => import("./pages/compare/ZensusVsFloat"));
const ZensusVsPulse = lazy(() => import("./pages/compare/ZensusVsPulse"));
const FloatAlternatives = lazy(() => import("./pages/compare/FloatAlternatives"));
const ZensusVsCashFlowFrog = lazy(
  () => import("./pages/compare/ZensusVsCashFlowFrog"),
);
const QuickBooksForecasting = lazy(
  () => import("./pages/QuickBooksForecasting"),
);
const LlmInfo = lazy(() => import("./pages/LlmInfo"));
const Sitemap = lazy(() => import("./pages/Sitemap"));
const Status = lazy(() => import("./pages/Status"));
const PlaidIntegration = lazy(() => import("./pages/integrations/Plaid"));
const QuickBooksIntegration = lazy(
  () => import("./pages/integrations/QuickBooks"),
);
const HubSpotIntegration = lazy(() => import("./pages/integrations/HubSpot"));
const SlackIntegration = lazy(() => import("./pages/integrations/Slack"));
// Private: opened only from a signed link, kept off every public surface
// (src/lib/private-routes.ts). Nothing else on the site links to it.
const Tour = lazy(() => import("./pages/Tour"));

// Minimal suspense fallback: the prerendered HTML is already visible,
// so hydration gaps only matter if a visitor navigates client-side to
// a lazy route. A blank placeholder is fine.
const RouteFallback = () => <div className="min-h-screen bg-background" />;

// A private page (the signed-link tour) loads no analytics at all, and so
// asks for no consent; main.tsx skips initAnalytics() for it the same way.
// Checked once per document load: the tour leaves only by full page loads.
const tracking = () =>
  typeof window === "undefined" || !isPrivateRoute(window.location.pathname);

const App = () => (
  <HelmetProvider>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      {tracking() && <ConsentBanner />}
      <BrowserRouter>
        {tracking() && (
          <>
            <PostHogPageview />
            <Analytics />
            <SpeedInsights />
          </>
        )}
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/blog" element={<Blog />} />
            {/* One page per BLOG_TOPICS id; prerendered from scripts/blog-topics.mjs. */}
            <Route path="/blog/topic/:topicId" element={<BlogTopic />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path="/security" element={<Security />} />
            <Route path="/about" element={<About />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/subprocessors" element={<Subprocessors />} />
            <Route path="/support" element={<Support />} />
            <Route path="/integrations" element={<Integrations />} />
            <Route path="/integrations/plaid" element={<PlaidIntegration />} />
            <Route
              path="/integrations/quickbooks"
              element={<QuickBooksIntegration />}
            />
            <Route
              path="/integrations/hubspot"
              element={<HubSpotIntegration />}
            />
            <Route path="/integrations/slack" element={<SlackIntegration />} />
            <Route path="/use-cases" element={<UseCases />} />
            <Route
              path="/tools/runway-calculator"
              element={<RunwayCalculator />}
            />
            <Route
              path="/tools/payroll-calendar"
              element={<PayrollCalendar />}
            />
            <Route
              path="/tools/13-week-cash-flow-template"
              element={<ThirteenWeekTemplate />}
            />
            <Route
              path="/compare/zensus-vs-float"
              element={<ZensusVsFloat />}
            />
            <Route
              path="/compare/zensus-vs-pulse"
              element={<ZensusVsPulse />}
            />
            <Route
              path="/compare/float-alternatives"
              element={<FloatAlternatives />}
            />
            <Route
              path="/compare/zensus-vs-cash-flow-frog"
              element={<ZensusVsCashFlowFrog />}
            />
            <Route
              path="/quickbooks-cash-flow-forecasting"
              element={<QuickBooksForecasting />}
            />
            <Route path="/llm-info" element={<LlmInfo />} />
            <Route path="/sitemap" element={<Sitemap />} />
            <Route path="/tour" element={<Tour />} />
            {/* Outage page the product app redirects to. noindex, not in the sitemap. */}
            <Route path="/status" element={<Status />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </TooltipProvider>
  </HelmetProvider>
);

export default App;
