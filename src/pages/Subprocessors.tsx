import { SITE_HOST, SITE_URL } from "@/lib/constants";
import { Helmet } from "react-helmet-async";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import { TalkToUsButton } from "@/components/landing/TalkToUsButton";
import { breadcrumbSchema, HOME_CRUMB } from "@/lib/structured-data";

const PAGE_URL = `${SITE_URL}/subprocessors`;
const PAGE_DESCRIPTION =
  "The third-party services Zensus uses to process customer data. Updated whenever we add or remove a subprocessor.";

const breadcrumbs = breadcrumbSchema([
  HOME_CRUMB,
  { name: "Subprocessors", url: PAGE_URL },
]);

type Subprocessor = {
  name: string;
  country: string;
  purpose: string;
  dataCategories: string;
};

type Category = {
  title: string;
  vendors: Subprocessor[];
};

const CATEGORIES: Category[] = [
  {
    title: "Cloud infrastructure and hosting",
    vendors: [
      {
        name: "Google Cloud",
        country: "United States",
        purpose:
          "Runs the product backend, its application logs and server disk copies, and the malware scan on documents you attach.",
        dataCategories:
          "All customer data classes while they are processed. Stored here: profile images, application logs with user IDs and request paths, and server disk copies.",
      },
      {
        name: "PlanetScale",
        country: "United States",
        purpose:
          "Hosts the primary product database and its backups. The database runs on Amazon Web Services.",
        dataCategories:
          "All customer data held in the database: account, financial, and forecast data. Encrypted in transit and at rest.",
      },
      {
        name: "Cloudflare",
        country: "United States",
        purpose:
          "Delivers the product app, carries traffic between you and the product backend, and stores attached documents and database backups (R2).",
        dataCategories:
          "Requests and responses passing through the app and API, including IP addresses. Documents you attach. Database backups, which we encrypt before upload.",
      },
      {
        name: "Amazon Web Services",
        country: "United States",
        purpose:
          "Sends the results emails you request from the free calculators and the confirmation for support messages (SES), and holds copies from before we moved our main hosting in November 2026. AI inference on AWS is listed separately below.",
        dataCategories:
          "Email address and calculator results. Earlier database copies and application logs, kept until we delete them.",
      },
      {
        name: "Vercel",
        country: "United States",
        purpose: `Hosting for the public marketing site at ${SITE_HOST}.`,
        dataCategories:
          "HTTPS request logs, build artifacts. No customer account data.",
      },
    ],
  },
  {
    title: "Identity and authentication",
    vendors: [
      {
        name: "Supabase",
        country: "United States",
        purpose: "Identity provider for sign-in, sessions, and account recovery.",
        dataCategories:
          "Email address, hashed password, session tokens.",
      },
      {
        name: "Google (Sign-In)",
        country: "United States",
        purpose: "Optional Google OAuth sign-in.",
        dataCategories:
          "Email, name, Google sub identifier (only if you choose Google sign-in).",
      },
    ],
  },
  {
    title: "Financial data and integrations",
    vendors: [
      {
        name: "Plaid",
        country: "United States",
        purpose:
          "Bank account linking and read-only access to transactions and balances.",
        dataCategories:
          "Account metadata, balances, transactions. Your bank login is held by Plaid and never reaches Zensus.",
      },
      {
        name: "Intuit (QuickBooks Online)",
        country: "United States",
        purpose:
          "Read-only sync of accounting data: purchases, bills, payments, invoices, P&L, balance sheet.",
        dataCategories:
          "OAuth tokens, accounting object data (only if you connect QuickBooks).",
      },
      {
        name: "HubSpot",
        country: "United States",
        purpose:
          "Read-only sync of CRM data and subscription tracking for accounts-receivable forecasting.",
        dataCategories:
          "OAuth tokens, invoices, subscriptions, admin email (only if you connect HubSpot). We may also store the name and HubSpot ID of the company each invoice or subscription belongs to. Contacts and line items are not stored.",
      },
      {
        name: "BILL (Bill.com)",
        country: "United States",
        purpose:
          "Read-only sync of accounts payable and receivable data you choose to connect: bills and invoices, including their payment status.",
        dataCategories:
          "The sync token you create in BILL (stored encrypted with AES-256-GCM), bills and invoices from Bill.com, including their payment status (only if you connect Bill.com).",
      },
      {
        name: "Stripe",
        country: "United States",
        purpose: "Subscription billing and payment processing for Zensus itself.",
        dataCategories:
          "Stripe customer ID, billing email, subscription metadata. Card details are handled directly by Stripe and never reach Zensus.",
      },
    ],
  },
  {
    title: "Communications",
    vendors: [
      {
        name: "Resend",
        country: "United States",
        purpose:
          "Sends email from the product, such as alerts, account and billing notices.",
        dataCategories: "Email address and message content.",
      },
      {
        name: "Slack",
        country: "United States",
        purpose:
          "Delivery of cash-flow alerts to a customer-selected Slack channel; processing of in-Slack actions (snooze, threshold adjust). Feedback you send from the product app is also posted to our own Slack workspace.",
        dataCategories:
          "Workspace metadata, channel IDs, alert message contents, interactivity payloads (only if you connect Slack). For feedback: your message and email address.",
      },
    ],
  },
  {
    title: "AI and machine learning",
    vendors: [
      {
        name: "Amazon Web Services (Bedrock)",
        country: "United States",
        purpose:
          "Hosted inference for the AI features used to generate scenarios, categorize transactions, and power the conversational assistants. In this configuration, Anthropic (the maker of the Claude models) does not access the data we send to Bedrock.",
        dataCategories:
          "User prompts, conversation history, financial context (cash, MRR, expense breakdown, billing timeline), sanitized transaction descriptors, and the contents of documents you attach.",
      },
    ],
  },
  {
    title: "Security and abuse prevention",
    vendors: [
      {
        name: "Sentry",
        country: "United States",
        purpose: "Error and performance monitoring for the product backend.",
        dataCategories:
          "Error details and traces, with request bodies, cookies, and headers removed before sending.",
      },
      {
        name: "ipapi.co",
        country: "United States",
        purpose:
          "VPN and proxy detection on integration connect, as a fraud signal.",
        dataCategories:
          "End-user IP address at the moment of integration connect.",
      },
    ],
  },
  {
    title: "Analytics and marketing intelligence",
    vendors: [
      {
        name: "PostHog",
        country: "United States",
        purpose:
          "Product and marketing-site analytics, plus session replay on the marketing site only. Session replay does not run in the product app, and analytics stay off until you accept on either site.",
        dataCategories:
          "Page views, product events, and email address. On the marketing site, session replays with form inputs masked.",
      },
      {
        name: "Microsoft Clarity",
        country: "United States",
        purpose:
          "Heatmaps and session recordings on the marketing site only, after the visitor accepts cookies. Clarity does not run in the product app.",
        dataCategories:
          "Page views, clicks, scrolls, and session replays with form inputs masked; device, browser, and approximate location derived from IP address.",
      },
      {
        name: "Google (Tag Manager and Analytics)",
        country: "United States",
        purpose:
          "Loads Google Analytics and the Meta Pixel on the marketing site, after the visitor accepts cookies. Google Consent Mode keeps Google's advertising storage denied. Tag Manager does not run in the product app.",
        dataCategories:
          "Page URL, browser and device details, and IP address, and the pages and actions of the visit.",
      },
      {
        name: "Meta (Meta Pixel)",
        country: "United States",
        purpose:
          "Measures whether our Facebook and Instagram ads bring visitors to the marketing site, after the visitor accepts cookies. Meta may also use this data under its own policy. It does not run in the product app.",
        dataCategories:
          "Pages viewed and actions taken on the marketing site, IP address, browser details, and Meta cookie identifiers.",
      },
      {
        name: "Apollo.io",
        country: "United States",
        purpose:
          "Marketing-site visitor identification for outbound sales, and the contact record for visitors who sign up from the homepage. Apollo matches visitor IP addresses against its database of company IPs and reports which businesses are browsing our site. The tracker runs only after the visitor accepts cookies. When you enter your email in the homepage signup, it is saved in Apollo so we can send your setup follow-ups.",
        dataCategories:
          "Visitor IP, user-agent, pageview events; email address entered in the homepage signup.",
      },
      {
        name: "Vercel (Web Analytics and Speed Insights)",
        country: "United States",
        purpose:
          "First-party, cookieless marketing-site performance metrics.",
        dataCategories:
          "Aggregated page-load timings and route-level traffic counts. No persistent identifiers.",
      },
    ],
  },
  {
    title: "Customer support",
    vendors: [
      {
        name: "Forminit",
        country: "United States",
        purpose:
          "Carries messages from the marketing-site support form, and requests for a calculator breakdown by email, to our team.",
        dataCategories:
          "Name, email address, subject and message. For a calculator request: email address, the tool used, and the main figures or dates you entered.",
      },
      {
        name: "Calendly",
        country: "United States",
        purpose:
          "Scheduling for calls you book with us.",
        dataCategories:
          "Name, email address, meeting time, and the answers you enter when booking.",
      },
      {
        name: "Google Workspace",
        country: "United States",
        purpose:
          "Our company email, including messages you send to our support address.",
        dataCategories:
          "Your email address and the content of your message.",
      },
      {
        name: "Linear",
        country: "United States",
        purpose: "Tracking feedback sent from the product app.",
        dataCategories: "Feedback text and the sender's email address.",
      },
    ],
  },
  {
    title: "Bot and abuse protection",
    vendors: [
      {
        name: "Cloudflare (Turnstile)",
        country: "United States",
        purpose:
          `Invisible bot and abuse protection on the marketing-site support form (${SITE_HOST}/support), so the contact and acknowledgment flow cannot be used to send spam. It also protects email sign-in in the product app with a CAPTCHA.`,
        dataCategories:
          "Visitor IP, user-agent, and a verification token (transmitted to Cloudflare when the support form or the email sign-in form is submitted).",
      },
    ],
  },
];

const Subprocessors = () => (
  <div className="min-h-screen bg-background">
    <Helmet>
      <title>Subprocessors · Third-Party Services Zensus Uses</title>
      <meta name="description" content={PAGE_DESCRIPTION} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={PAGE_URL} />
      <meta property="og:site_name" content="Zensus" />
      <meta property="og:title" content="Subprocessors · Third-Party Services Zensus Uses" />
      <meta property="og:description" content={PAGE_DESCRIPTION} />
      <meta property="og:image" content={`${SITE_URL}/og/subprocessors.png`} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content="Zensus Subprocessors social preview card" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content="Subprocessors · Third-Party Services Zensus Uses" />
      <meta name="twitter:description" content={PAGE_DESCRIPTION} />
      <meta name="twitter:image" content={`${SITE_URL}/og/subprocessors.png`} />
      <link rel="canonical" href={PAGE_URL} />
      <script type="application/ld+json">{JSON.stringify(breadcrumbs)}</script>
    </Helmet>
    <Navbar />
    <main className="pt-24 pb-16">
      <div className="section-container max-w-3xl">
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight mb-4">
          Subprocessors
        </h1>
        <p className="text-sm text-muted-foreground mb-6">
          Last updated: January 1, 2027
        </p>
        <p className="text-lg text-muted-foreground mb-12">
          Zensus uses trusted third-party services to operate our platform.
          This page lists every external provider that processes data on
          our behalf, grouped by the role they play.
        </p>

        {CATEGORIES.map((category) => (
          <section key={category.title} className="mb-10">
            <h2 className="text-xl font-semibold mb-4 text-foreground">
              {category.title}
            </h2>
            <div className="space-y-5">
              {category.vendors.map((vendor) => (
                <div
                  key={vendor.name}
                  className="rounded-lg border border-border bg-muted/30 p-5"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                    <h3 className="text-base font-semibold text-foreground">
                      {vendor.name}
                    </h3>
                    <span className="text-xs text-muted-foreground">
                      {vendor.country}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3 leading-relaxed">
                    {vendor.purpose}
                  </p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    <span className="font-semibold text-foreground/80">
                      Data shared:
                    </span>{" "}
                    {vendor.dataCategories}
                  </p>
                </div>
              ))}
            </div>
          </section>
        ))}

        <section className="mb-10">
          <h2 className="text-xl font-semibold mb-3 text-foreground">
            How we manage subprocessor changes
          </h2>
          <div className="text-muted-foreground leading-relaxed space-y-3">
            <p>
              We update this page whenever we add, remove, or materially
              change a subprocessor. For changes that affect customer data,
              we aim to give reasonable advance notice (typically 30 days)
              on this page and, where appropriate, by email to
              account administrators.
            </p>
            <p>
              All subprocessors are bound by data-processing terms with us
              that meet the requirements of applicable privacy regulations
              including GDPR Article 28 where it applies. We rely on the
              EU-US Data Privacy Framework, the UK Extension to the DPF,
              the UK International Data Transfer Addendum, and Standard
              Contractual Clauses for cross-border transfers as needed.
            </p>
          </div>
        </section>

        <section className="mb-10">
          <h2 className="text-xl font-semibold mb-3 text-foreground">
            Questions
          </h2>
          <div className="text-muted-foreground leading-relaxed space-y-3">
            <p>
              For questions about this list or any subprocessor, email{" "}
              <a
                href="mailto:support@zensus.app"
                className="text-primary hover:underline"
              >
                support@zensus.app
              </a>
              .
            </p>
          </div>
        </section>

        <div className="mt-12 text-center">
          <TalkToUsButton size="lg" />
        </div>
      </div>
    </main>
    <Footer />
  </div>
);

export default Subprocessors;
