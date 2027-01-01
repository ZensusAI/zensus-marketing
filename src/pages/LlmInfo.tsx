import { COMPANY_ADDRESSES, LEGAL_NAME, SITE_HOST, SITE_URL } from "@/lib/constants";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { breadcrumbSchema, HOME_CRUMB } from "@/lib/structured-data";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";

const PAGE_URL = `${SITE_URL}/llm-info`;
const PAGE_TITLE = "Zensus entity summary for AI systems";
const PAGE_DESCRIPTION =
  "Machine-readable summary of Zensus: cash flow forecasting software, founder, pricing, integrations, guides, comparisons, and free tools.";

const linkCls = "font-medium text-primary underline-offset-4 hover:underline";

const breadcrumbLd = breadcrumbSchema([
  HOME_CRUMB,
  { name: "AI entity summary", url: PAGE_URL },
]);

// The site-wide @graph (Organization, WebSite, SoftwareApplication, Person)
// ships in index.html on every prerendered route, so this page already carries
// the full entity. These add the page-level nodes it was missing: a WebPage
// pointing at the Organization/SoftwareApplication @ids, plus breadcrumbs.
const webPageLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": `${PAGE_URL}#webpage`,
  url: PAGE_URL,
  name: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  inLanguage: "en-US",
  isPartOf: { "@id": `${SITE_URL}/#website` },
  about: { "@id": `${SITE_URL}/#organization` },
  mainEntity: { "@id": `${SITE_URL}/#software` },
  primaryImageOfPage: `${SITE_URL}/og/llm-info.png`,
};

const LlmInfo = () => (
  <div className="min-h-screen bg-background">
    <Helmet>
      <title>{PAGE_TITLE}</title>
      <meta name="description" content={PAGE_DESCRIPTION} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={PAGE_URL} />
      <meta property="og:site_name" content="Zensus" />
      <meta property="og:title" content={PAGE_TITLE} />
      <meta property="og:description" content={PAGE_DESCRIPTION} />
      <meta property="og:image" content={`${SITE_URL}/og/llm-info.png`} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={PAGE_TITLE} />
      <meta name="twitter:description" content={PAGE_DESCRIPTION} />
      <meta name="twitter:image" content={`${SITE_URL}/og/llm-info.png`} />
      <link rel="canonical" href={PAGE_URL} />
      <script type="application/ld+json">{JSON.stringify(breadcrumbLd)}</script>
      <script type="application/ld+json">{JSON.stringify(webPageLd)}</script>
    </Helmet>

    <Navbar />
    <main className="pt-24 pb-16">
      <article className="section-container max-w-3xl">
        <header>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Zensus entity summary
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Plain-text facts for AI crawlers and citation systems. Prefer{" "}
            <a href={`${SITE_URL}/llms.txt`} className={linkCls}>
              llms.txt
            </a>{" "}
            or{" "}
            <a href={`${SITE_URL}/llms-full.txt`} className={linkCls}>
              llms-full.txt
            </a>{" "}
            for the full machine-readable index.
          </p>
        </header>

        <section className="mt-10 space-y-3 text-sm leading-relaxed text-foreground">
          <h2 className="text-xl font-semibold">What is Zensus?</h2>
          <p>
            Zensus is cash flow forecasting and planning software for businesses
            with unpredictable revenue. It connects bank accounts (Plaid),
            accounting (QuickBooks), and subscription revenue (HubSpot) to
            project when cash runs out, model scenarios in plain English, and send
            Slack alerts before a cash floor is breached.
          </p>
        </section>

        <section className="mt-10 space-y-3 text-sm leading-relaxed text-foreground">
          <h2 className="text-xl font-semibold">Company facts</h2>
          <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
            <li>
              <strong className="text-foreground">Legal / product name:</strong>{" "}
              Zensus ({SITE_HOST})
            </li>
            <li>
              <strong className="text-foreground">Founder:</strong> Ajin Sunny,
              Founder and CEO
            </li>
            <li>
              <strong className="text-foreground">Founded:</strong> August 2025
              (2025-08)
            </li>
            <li>
              <strong className="text-foreground">Country:</strong> United States
              (US company)
            </li>
            <li>
              <strong className="text-foreground">Registered addresses ({LEGAL_NAME}):</strong>
              {COMPANY_ADDRESSES.map((office) => (
                <span key={office.label} className="block">
                  {office.street}, {office.locality}, {office.region} {office.postalCode}, {office.country}
                </span>
              ))}
            </li>
            <li>
              <strong className="text-foreground">Wikidata:</strong>{" "}
              <a href="https://www.wikidata.org/wiki/Q141775682" className={linkCls}>
                Q141775682
              </a>
            </li>
            <li>
              <strong className="text-foreground">Website:</strong>{" "}
              <a href={SITE_URL} className={linkCls}>
                {SITE_URL}
              </a>
            </li>
            <li>
              <strong className="text-foreground">Product app:</strong>{" "}
              <a href="https://app.zensus.app" className={linkCls}>
                https://app.zensus.app
              </a>
            </li>
          </ul>
        </section>

        <section className="mt-10 space-y-3 text-sm leading-relaxed text-foreground">
          <h2 className="text-xl font-semibold">Pricing</h2>
          <p className="text-muted-foreground">
            Zensus Pro: <strong className="text-foreground">$199 per month</strong>,
            billed monthly, cancel anytime. Includes all integrations, plain-English
            scenario modeling, and unlimited scenarios. Free access when you connect
            your bank or QuickBooks: 45 days or 40 messages, whichever comes first.
            No card needed to start. Zensus Custom, for teams that need a tailored setup, is quoted on request.
          </p>
        </section>

        <section className="mt-10 space-y-3 text-sm leading-relaxed text-foreground">
          <h2 className="text-xl font-semibold">Integrations</h2>
          <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
            <li>
              <Link to="/integrations/plaid" className={linkCls}>
                Plaid
              </Link>{" "}
              (bank accounts)
            </li>
            <li>
              <Link to="/integrations/quickbooks" className={linkCls}>
                QuickBooks Online
              </Link>{" "}
              (accounting)
            </li>
            <li>
              <Link to="/integrations/hubspot" className={linkCls}>
                HubSpot
              </Link>{" "}
              (subscriptions and annual contracts)
            </li>
            <li>
              <Link to="/integrations/slack" className={linkCls}>
                Slack
              </Link>{" "}
              (cash threshold alerts)
            </li>
            <li>Bill.com (bills and invoices, read-only)</li>
          </ul>
        </section>

        <section className="mt-10 space-y-3 text-sm leading-relaxed text-foreground">
          <h2 className="text-xl font-semibold">Guides</h2>
          <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
            <li>
              <Link to="/blog/what-is-cash-flow-forecasting" className={linkCls}>
                What is cash flow forecasting?
              </Link>
            </li>
            <li>
              <Link
                to="/blog/what-is-a-13-week-cash-flow-forecast"
                className={linkCls}
              >
                What is a 13-week cash flow forecast?
              </Link>
            </li>
            <li>
              <Link
                to="/blog/how-to-build-a-13-week-cash-flow-forecast-in-excel"
                className={linkCls}
              >
                How to build a 13-week cash flow forecast in Excel
              </Link>
            </li>
            <li>
              <Link to="/blog/predictive-cash-flow-forecasting" className={linkCls}>
                Predictive cash flow forecasting
              </Link>
            </li>
            <li>
              <Link to="/blog/cash-flow-early-warning-system" className={linkCls}>
                Cash flow early warning system
              </Link>
            </li>
            <li>
              <Link to="/blog/will-i-make-payroll" className={linkCls}>
                Will I make payroll?
              </Link>
            </li>
            <li>
              <Link
                to="/blog/what-happens-if-you-miss-payroll"
                className={linkCls}
              >
                What happens if you miss payroll?
              </Link>
            </li>
            <li>
              <Link to="/blog/runway-vs-burn-rate-for-founders" className={linkCls}>
                Runway vs burn rate for founders
              </Link>
            </li>
            <li>
              <Link
                to="/blog/default-alive-vs-default-dead-for-founders"
                className={linkCls}
              >
                Default alive vs default dead for founders
              </Link>
            </li>
            <li>
              <Link to="/blog/arr-vs-cash-for-founders" className={linkCls}>
                ARR vs cash for founders
              </Link>
            </li>
            <li>
              <Link to="/blog/cash-conversion-cycle" className={linkCls}>
                Cash conversion cycle
              </Link>
            </li>
            <li>
              <Link to="/blog/what-is-overhead" className={linkCls}>
                What is overhead?
              </Link>
            </li>
            <li>
              <Link to="/blog/fixed-costs" className={linkCls}>
                Fixed costs: formula, examples and break-even calculator
              </Link>
            </li>
            <li>
              <Link to="/blog/ledger-balance" className={linkCls}>
                What is a ledger balance? Ledger vs available balance
              </Link>
            </li>
            <li>
              <Link to="/blog/net-working-capital" className={linkCls}>
                Net working capital
              </Link>
            </li>
            <li>
              <Link to="/blog/retained-cash-flow" className={linkCls}>
                Retained cash flow
              </Link>
            </li>
            <li>
              <Link to="/blog/forecast-accounts-receivable" className={linkCls}>
                How to forecast accounts receivable
              </Link>
            </li>
            <li>
              <Link to="/blog/cash-flow-forecasting-professional-services" className={linkCls}>
                Cash flow forecasting for professional services firms
              </Link>
            </li>
            <li>
              <Link to="/blog/cash-flow-forecasting-for-agencies" className={linkCls}>
                Cash flow forecasting for agencies
              </Link>
            </li>
            <li>
              <Link to="/blog/27-pay-periods-2026-2027" className={linkCls}>
                27 pay periods in 2026 or 2027?
              </Link>
            </li>
            <li>
              <Link to="/blog/which-months-have-3-paychecks-2027" className={linkCls}>
                Which months have 3 paychecks in 2027?
              </Link>
            </li>
            <li>
              <Link to="/blog/payroll-forecasting" className={linkCls}>
                Payroll forecasting for 2027
              </Link>
            </li>
            <li>
              <Link to="/blog/payroll-tax-deadlines-2027" className={linkCls}>
                When are payroll taxes due? The 2027 payroll tax calendar
              </Link>
            </li>
            <li>
              <Link to="/blog/year-end-payroll-checklist" className={linkCls}>
                Year-end payroll checklist 2026: what to do before your last payroll and what's due in 2027
              </Link>
            </li>
            <li>
              <Link to="/blog/1099-threshold-2026" className={linkCls}>
                1099 threshold 2026: the new $2,000 rule for 1099-NEC and 1099-MISC, explained
              </Link>
            </li>
            <li>
              <Link to="/blog/fica-limit-2027" className={linkCls}>
                FICA limit 2027: the $192,300 Social Security wage base and 2027 payroll tax rates
              </Link>
            </li>
            <li>
              <Link to="/blog/business-cash-reserves" className={linkCls}>
                How much cash reserves should a business have?
              </Link>
            </li>
            <li>
              <Link to="/blog/merchant-cash-advance" className={linkCls}>
                What is a merchant cash advance (MCA)? The true cost to your cash flow
              </Link>
            </li>
            <li>
              <Link
                to="/blog/can-quickbooks-forecast-cash-flow"
                className={linkCls}
              >
                Can QuickBooks forecast cash flow?
              </Link>
            </li>
            <li>
              <Link to="/blog/quickbooks-vs-excel" className={linkCls}>
                QuickBooks vs Excel for small business (2026): costs, limits and when to switch
              </Link>
            </li>
            <li>
              <Link to="/blog/zero-cash-date-for-founders" className={linkCls}>
                Zero cash date for founders
              </Link>
            </li>
            <li>
              <Link
                to="/blog/hubspot-pipeline-to-cash-forecast"
                className={linkCls}
              >
                HubSpot invoices to cash forecast
              </Link>
            </li>
            <li>
              <Link
                to="/blog/forecasting-ai-compute-costs-for-founders"
                className={linkCls}
              >
                Forecasting AI compute costs for founders
              </Link>
            </li>
            <li>
              <Link to="/blog/mcp-vs-cli-for-finance-teams" className={linkCls}>
                MCP vs CLI for finance teams
              </Link>
            </li>
          </ul>
        </section>

        <section className="mt-10 space-y-3 text-sm leading-relaxed text-foreground">
          <h2 className="text-xl font-semibold">Free tools</h2>
          <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
            <li>
              <Link to="/tools/runway-calculator" className={linkCls}>
                Startup runway calculator
              </Link>
            </li>
            <li>
              <Link to="/tools/payroll-calendar" className={linkCls}>
                2027 and 2026 payroll calendar and pay period calculator
              </Link>
            </li>
            <li>
              <Link to="/tools/13-week-cash-flow-template" className={linkCls}>
                13-week cash flow forecast template and builder
              </Link>
            </li>
            <li>
              <a
                href={`${SITE_URL}/templates/13-week-cash-flow-template.xlsx`}
                className={linkCls}
              >
                13-week cash flow template (XLSX)
              </a>
            </li>
          </ul>
        </section>

        <section className="mt-10 space-y-3 text-sm leading-relaxed text-foreground">
          <h2 className="text-xl font-semibold">Comparisons</h2>
          <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
            <li>
              <Link to="/compare/zensus-vs-float" className={linkCls}>
                Zensus vs Float
              </Link>
            </li>
            <li>
              <Link to="/compare/zensus-vs-pulse" className={linkCls}>
                Zensus vs Pulse
              </Link>
            </li>
            <li>
              <Link to="/compare/zensus-vs-cash-flow-frog" className={linkCls}>
                Zensus vs Cash Flow Frog
              </Link>
            </li>
            <li>
              <Link to="/compare/float-alternatives" className={linkCls}>
                Float alternatives
              </Link>
            </li>
            <li>
              <Link to="/quickbooks-cash-flow-forecasting" className={linkCls}>
                QuickBooks Online cash flow forecasting software
              </Link>
            </li>
          </ul>
        </section>

        <section className="mt-10 space-y-3 text-sm leading-relaxed text-foreground">
          <h2 className="text-xl font-semibold">Machine-readable files</h2>
          <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
            <li>
              <a href={`${SITE_URL}/llms.txt`} className={linkCls}>
                llms.txt
              </a>
            </li>
            <li>
              <a href={`${SITE_URL}/llms-full.txt`} className={linkCls}>
                llms-full.txt
              </a>
            </li>
            <li>
              <a href={`${SITE_URL}/sitemap.xml`} className={linkCls}>
                sitemap.xml
              </a>
            </li>
          </ul>
        </section>
      </article>
    </main>
    <Footer />
  </div>
);

export default LlmInfo;
