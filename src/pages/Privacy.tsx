import {
  APP_HOST,
  APP_URL,
  COMPANY_ADDRESSES,
  LEGACY_SITE_HOST,
  LEGAL_NAME,
  SITE_HOST,
  SITE_URL,
} from "@/lib/constants";
import { Helmet } from "react-helmet-async";
import { CookieSettingsButton } from "@/components/CookieSettingsButton";
import { breadcrumbSchema, HOME_CRUMB } from "@/lib/structured-data";

const PAGE_URL = `${SITE_URL}/privacy`;
const PAGE_DESCRIPTION =
  "How Zensus collects, uses, and protects your information. Bank credentials stay with Plaid, your data never trains an AI model, and accounts are isolated.";

const breadcrumbs = breadcrumbSchema([
  HOME_CRUMB,
  { name: "Privacy Policy", url: PAGE_URL },
]);

export default function PrivacyPolicy() {
  return (
    <>
      <Helmet>
        <title>Privacy Policy · How Zensus Handles Your Data</title>
        <meta name="description" content={PAGE_DESCRIPTION} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={PAGE_URL} />
        <meta property="og:site_name" content="Zensus" />
        <meta property="og:title" content="Privacy Policy · How Zensus Handles Your Data" />
        <meta property="og:description" content={PAGE_DESCRIPTION} />
        <meta property="og:image" content={`${SITE_URL}/og/privacy.png`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content="Privacy Policy social preview card" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Privacy Policy · How Zensus Handles Your Data" />
        <meta name="twitter:description" content={PAGE_DESCRIPTION} />
        <meta name="twitter:image" content={`${SITE_URL}/og/privacy.png`} />
        <link rel="canonical" href={PAGE_URL} />
        <script type="application/ld+json">{JSON.stringify(breadcrumbs)}</script>
      </Helmet>
      <main className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        {/* Header */}
        <header className="mb-12">
          <h1 className="text-3xl sm:text-4xl font-semibold text-foreground mb-4">
            Privacy Policy
          </h1>
          <p className="text-sm text-muted-foreground">
            Last Updated: January 1, 2027
          </p>
        </header>

        {/* Content */}
        <div className="space-y-10">
          {/* Introduction */}
          <section>
            <p className="text-foreground/80 mb-4">
              We at Zensus Inc. (together with our affiliates, "Zensus," "we," "our," or "us") respect your privacy and are strongly committed to keeping secure any information we obtain from you or about you. This Privacy Policy describes our practices with respect to Personal Data that we collect from or about you when you use our website at{' '}
              <a href={SITE_URL} className="text-primary hover:underline">{SITE_URL}</a>, the product application at{' '}
              <a href={APP_URL} className="text-primary hover:underline">{APP_HOST}</a>,{' '}
              and related services (collectively, "Services"). Our former web address, {LEGACY_SITE_HOST}, now redirects to {SITE_HOST}, and this Policy applies equally to visits that arrive that way.
            </p>
            <p className="text-foreground/80 mb-4">
              Zensus is a B2B SaaS platform that helps businesses manage their cash flow and runway through financial forecasting and scenario analysis tools. We are committed to transparency about how we collect, use, and protect your information.
            </p>

            <p className="text-foreground/80">
              <strong className="text-foreground">Contact Information:</strong><br />
              {LEGAL_NAME}<br />
              {COMPANY_ADDRESSES.map((office) => (
                <span key={office.label}>
                  {office.street}, {office.locality}, {office.region} {office.postalCode}, {office.country}<br />
                </span>
              ))}
              Email: <a href="mailto:support@zensus.app" className="text-primary hover:underline">support@zensus.app</a><br />
              Website: <a href={SITE_URL} className="text-primary hover:underline">{SITE_URL}</a>
            </p>
          </section>

          {/* Section 1 */}
          <section>
            <h2 className="text-2xl font-semibold text-foreground mb-4">1. Personal Data We Collect</h2>

            <p className="text-foreground/80 mb-4">
              We collect Personal Data about you when you use our Services. "Personal Data" means information that identifies, relates to, describes, or is reasonably capable of being associated with you. The categories of Personal Data we collect depend on how you interact with our Services.
            </p>

            <h3 className="text-lg font-medium text-foreground mt-6 mb-3">1.1 Account Information</h3>
            <p className="text-foreground/80 mb-3">When you create an account, we collect:</p>

            <div className="rounded-lg border border-border bg-muted/30 p-5 my-4 space-y-4">
              <div>
                <p className="font-semibold text-foreground mb-2">Via Email Sign-In (Magic Link):</p>
                <ul className="list-disc pl-6 space-y-1 text-foreground/80 text-sm">
                  <li>Email address</li>
                </ul>
              </div>

              <div>
                <p className="font-semibold text-foreground mb-2">Via Google OAuth:</p>
                <ul className="list-disc pl-6 space-y-1 text-foreground/80 text-sm">
                  <li>Email address</li>
                  <li>Full name (if provided by the identity provider)</li>
                  <li>Profile picture URL (if provided by the identity provider)</li>
                  <li>Provider subject identifier</li>
                </ul>
              </div>

              <div>
                <p className="font-semibold text-foreground mb-2">Account Data Stored:</p>
                <ul className="list-disc pl-6 space-y-1 text-foreground/80 text-sm">
                  <li>User ID (unique identifier)</li>
                  <li>Email address</li>
                  <li>Full name (optional)</li>
                  <li>Avatar URL (optional)</li>
                </ul>
              </div>
            </div>

            <h3 className="text-lg font-medium text-foreground mt-6 mb-3">1.2 Financial Data You Provide</h3>
            <p className="text-foreground/80 mb-3">When you use our runway calculator, payroll calendar, or forecast features, we process:</p>

            <div className="rounded-lg border border-border bg-muted/30 p-5 my-4 space-y-4">
              <div>
                <p className="font-semibold text-foreground mb-2">Free marketing tools (runway calculator and payroll calendar):</p>
                <ul className="list-disc pl-6 space-y-1 text-foreground/80 text-sm">
                  <li>Calculator inputs you enter (cash, revenue, expenses, pay dates, payroll amounts, and related fields)</li>
                  <li>Your email address, only if you choose to request a detailed breakdown by email</li>
                  <li>We use your inputs to generate the on-page results in your browser and, when requested, to compose and send a breakdown email via AWS SES</li>
                  <li>If you request the email, we also send your email address, the tool you used and the main figures or dates you entered to our team through Forminit, our form provider, so that we can follow up. Whether you opted in to product updates is recorded with it</li>
                  <li>If you opt in, we may send occasional product updates; you can unsubscribe from those at any time</li>
                </ul>
              </div>

              <div>
                <p className="font-semibold text-foreground mb-2">Runway Calculator Inputs:</p>
                <ul className="list-disc pl-6 space-y-1 text-foreground/80 text-sm">
                  <li>Current cash balance</li>
                  <li>Monthly revenue</li>
                  <li>Expense categories (payroll, rent, software, marketing, etc.)</li>
                </ul>
              </div>

              <div>
                <p className="font-semibold text-foreground mb-2">Forecast File Uploads:</p>
                <ul className="list-disc pl-6 space-y-1 text-foreground/80 text-sm">
                  <li>Excel/CSV files containing financial data</li>
                  <li>Extracted data: cash balances, revenue streams, expenses, period data</li>
                </ul>
              </div>

              <div>
                <p className="font-semibold text-foreground mb-2">QuickBooks Integration (Optional):</p>
                <ul className="list-disc pl-6 space-y-1 text-foreground/80 text-sm">
                  <li>Financial data synced from your QuickBooks account (only with your explicit authorization)</li>
                  <li>You can disconnect QuickBooks at any time</li>
                </ul>
              </div>

              <div>
                <p className="font-semibold text-foreground mb-2">Bank Account Integration via Plaid (Optional):</p>
                <ul className="list-disc pl-6 space-y-1 text-foreground/80 text-sm">
                  <li>If you connect your bank account, we use Plaid Technologies, Inc. to link your financial institution</li>
                  <li>Data synced includes: account names, account types, last 4 digits of account number, and transaction history (dates, amounts, merchant names, and categories)</li>
                  <li>Bank account credentials are never stored by Zensus; they are handled directly and securely by Plaid</li>
                  <li>Plaid's privacy policy applies to data collected during bank linking:{' '}
                    <a href="https://plaid.com/legal/#consumers" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">https://plaid.com/legal/#consumers</a>
                  </li>
                  <li>You can disconnect your bank account at any time from your account settings</li>
                </ul>
              </div>

              <div>
                <p className="font-semibold text-foreground mb-2">HubSpot CRM Integration (Optional):</p>
                <ul className="list-disc pl-6 space-y-1 text-foreground/80 text-sm">
                  <li>If you connect HubSpot, we read invoices and subscriptions, and the companies they belong to, with read-only access. We store the invoices and subscriptions, and we may store the name and HubSpot ID of each company so that we can show who a bill belongs to. HubSpot's permission screen may also list contacts and line items; we do not store those</li>
                  <li>Used to project recurring billing into your runway forecast</li>
                  <li>You can disconnect HubSpot at any time from your account settings</li>
                </ul>
              </div>

              <div>
                <p className="font-semibold text-foreground mb-2">Slack Workspace Integration (Optional):</p>
                <ul className="list-disc pl-6 space-y-1 text-foreground/80 text-sm">
                  <li>If you connect Slack, we store OAuth tokens (encrypted at rest), the channel IDs you select for alert delivery, and the contents of alert messages we send to your workspace</li>
                  <li>Alert message contents are aggregated cash-flow signals; we do not send transaction-level data to Slack</li>
                </ul>
              </div>
            </div>

            <div className="rounded-lg border border-primary/30 bg-primary/5 p-5 my-4">
              <p className="font-semibold text-foreground mb-2">Data Processing Note:</p>
              <p className="text-foreground/80 text-sm">
                Financial data you upload is processed to generate forecasts and runway calculations. We do not share your raw financial data with third parties except as described in Section 3. Your uploaded files are processed and the extracted data is used only to provide the Services you request. We never use your data to train an AI model, and we do not allow our service providers to. If you connect your own Claude or ChatGPT account, the terms of Anthropic or OpenAI and your settings there apply to what is sent there (section 3.1a).
              </p>
            </div>

            <h3 className="text-lg font-medium text-foreground mt-6 mb-3">1.3 Information Collected Automatically</h3>
            <p className="text-foreground/80 mb-3">When you use our Services, we automatically collect:</p>

            <div className="rounded-lg border border-border bg-muted/30 p-5 my-4 space-y-4">
              <div>
                <p className="font-semibold text-foreground mb-2">Server-side Operational Telemetry:</p>
                <ul className="list-disc pl-6 space-y-1 text-foreground/80 text-sm">
                  <li>Request logs (path, status code, timing) retained for operational and security purposes</li>
                  <li>Application logs containing user IDs and request paths (on Google Cloud)</li>
                  <li>Marketing-site request and performance metrics via Vercel hosting</li>
                </ul>
              </div>

              <div>
                <p className="font-semibold text-foreground mb-2">Technical Information:</p>
                <ul className="list-disc pl-6 space-y-1 text-foreground/80 text-sm">
                  <li>Browser type and version</li>
                  <li>IP address (used for general geographic location and abuse prevention; on integration connect we run a server-side IP geolocation / VPN-proxy check via ipapi.co)</li>
                  <li>Time zone. We store one time zone name on your account (for example "America/Chicago") so that emails and alerts arrive in your local time. It comes from your browser, or, until your browser reports one, from the region Cloudflare places your sign-in in. It is a time zone, not your location</li>
                  <li>Referral sources</li>
                </ul>
              </div>

              <div>
                <p className="font-semibold text-foreground mb-2">Free Access Abuse Prevention:</p>
                <ul className="list-disc pl-6 space-y-1 text-foreground/80 text-sm">
                  <li>Each business gets one free access period. To enforce that, we store keyed hashes (HMAC-SHA256 with a secret key), never the original values, of: your sign-in email address; a random identifier for each browser you sign in from (see the zensus_device cookie in section 1.5); the identifiers of the bank accounts and QuickBooks company you connect; and short summaries of past transaction dates and amounts, used to recognize the same bank account connected from another account</li>
                  <li>When you connect a bank or QuickBooks, we use a keyed hash of your IP address to limit how many free access periods start from one network each day. That count expires within two days. If a connection is held because of that limit, the hash is kept with it until the hold is decided</li>
                  <li>We cannot read your email, IP address or bank details back from these hashes: we can only check whether a new value matches one already stored. We use them only to decide whether free access is available, never for advertising or tracking across sites</li>
                </ul>
              </div>

              <div>
                <p className="font-semibold text-foreground mb-2">Marketing-site Sales Intelligence:</p>
                <ul className="list-disc pl-6 space-y-1 text-foreground/80 text-sm">
                  <li>On the public marketing site at <a href={SITE_URL} className="text-primary hover:underline">{SITE_HOST}</a>, and only after you accept cookies, we run Apollo.io's website tracker. Apollo performs reverse-IP lookups against its business database to identify the company an anonymous visitor's IP is associated with; the tracker does not identify the individual visitor. It may set a cookie of its own</li>
                  <li>When you enter your email in the homepage signup, we save that address as a contact in Apollo, so we can follow up with a few emails to help you set up, or to pick up a signup you did not finish. Every one carries an unsubscribe link</li>
                  <li>This only runs on the marketing site, not inside the authenticated product app</li>
                </ul>
              </div>

              <div>
                <p className="font-semibold text-foreground mb-2">Product &amp; Marketing Analytics:</p>
                <ul className="list-disc pl-6 space-y-1 text-foreground/80 text-sm">
                  <li>After you accept cookies, we use PostHog (PostHog, Inc.) for analytics across our marketing site (<a href={SITE_URL} className="text-primary hover:underline">{SITE_HOST}</a>) and the product app (<a href={APP_URL} className="text-primary hover:underline">{APP_HOST}</a>). PostHog records page views, navigation, and funnel events, and sets a first-party analytics cookie scoped to whichever of the two sites you are on. The marketing site and the product app are separate domains, so that cookie is not shared between them and your activity on each is measured separately rather than linked into one profile. This data is stored in PostHog's US cloud.</li>
                  <li>On the marketing site only, PostHog also captures session recordings (replays of on-page interactions) to help us improve the site; form inputs are masked. Session recording does not run in the product app.</li>
                  <li>This activity is pseudonymous (tied to a random identifier, not your name) until you sign in. See{' '}
                    <a href="https://posthog.com/privacy" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">PostHog's Privacy Policy</a>.</li>
                  <li>On the marketing site only, and only after you accept cookies, we also use Microsoft Clarity (Microsoft Corporation) for heatmaps and session recordings that show how visitors use our pages; form inputs are masked. Clarity sets first-party cookies (_clck and _clsk) and does not run in the product app. See the{' '}
                    <a href="https://privacy.microsoft.com/privacystatement" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Microsoft Privacy Statement</a>.</li>
                  <li>On the marketing site only, and only after you accept cookies, we load Google Tag Manager (Google LLC), which runs Google Analytics and the Meta Pixel. Google Consent Mode is set to deny Google's advertising storage. Tag Manager does not run in the product app. See{' '}
                    <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Google's Privacy Policy</a>.</li>
                  <li>The Meta Pixel (Meta Platforms, Inc.) tells us whether our ads on Facebook and Instagram bring people to our site. It sends Meta the pages you view and your actions on them, your IP address, browser details, and Meta's own cookie identifiers (_fbp and _fbc). Meta may link this to your Facebook or Instagram account and use it for advertising, under its own policy. It runs on the marketing site only, only after you accept cookies, and never in the product app. See{' '}
                    <a href="https://www.facebook.com/privacy/policy/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Meta's Privacy Policy</a>.</li>
                </ul>
              </div>

              <div>
                <p className="font-semibold text-foreground mb-2">Support Messages and Booked Calls:</p>
                <ul className="list-disc pl-6 space-y-1 text-foreground/80 text-sm">
                  <li>When you use the contact form on our support page, your name, email address, subject and message go to our team through Forminit, our form provider. We may send an automatic confirmation to your email address through AWS SES</li>
                  <li>When you book a call with us, Calendly collects the name, email address and answers you enter, and shares them with us</li>
                </ul>
              </div>

              <div>
                <p className="font-semibold text-foreground mb-2">Support-form and calculator Bot Protection:</p>
                <ul className="list-disc pl-6 space-y-1 text-foreground/80 text-sm">
                  <li>When you submit the contact form on our support page (<a href={`${SITE_URL}/support`} className="text-primary hover:underline">{SITE_HOST}/support</a>), request a detailed breakdown from our free runway or payroll calculators, or sign in to the product app with an emailed link, we use Cloudflare Turnstile to confirm the submission is not automated. Turnstile runs invisibly and may collect your IP address, user-agent, and a verification token to make that determination. It protects these forms from spam and abuse and does not track you across sites. See Cloudflare's{' '}
                    <a href="https://www.cloudflare.com/turnstile-privacy-policy/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Turnstile Privacy Addendum</a>.</li>
                </ul>
              </div>
            </div>

            <h3 className="text-lg font-medium text-foreground mt-6 mb-3">1.4 Payment Information</h3>
            <p className="text-foreground/80 mb-3">When you subscribe to our paid services:</p>
            <ul className="list-disc pl-6 space-y-1 text-foreground/80">
              <li>Payment card information is processed by Stripe; full card numbers never reach Zensus</li>
              <li>Billing email address</li>
              <li>Stripe customer ID and subscription / price IDs</li>
              <li>Subscription status (active, paused, canceled)</li>
              <li>Transaction history</li>
            </ul>
            <p className="text-foreground/80 mt-3">
              See{' '}
              <a href="https://stripe.com/privacy" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Stripe's Privacy Policy</a>{' '}
              for details on how they handle payment data.
            </p>

            <h3 className="text-lg font-medium text-foreground mt-6 mb-3">1.5 Cookies and Local Storage</h3>
            <p className="text-foreground/80 mb-3">We use cookies and browser storage for:</p>
            <ul className="list-disc pl-6 space-y-1 text-foreground/80">
              <li><strong className="text-foreground">Essential Cookies:</strong> They keep you signed in, and are sent over encrypted connections only. Some are httpOnly, which means scripts on the page cannot read them. The sign-in cookies from our identity provider are not, because the app reads them to keep your session active</li>
              <li><strong className="text-foreground">Your Cookie Choice:</strong> On the marketing site, zensus_cookie_choice remembers whether you accepted or declined, for one year. A second cookie, hero_cta, remembers for 180 days which version of the homepage you were shown. It holds one of two words and no identifier</li>
              <li><strong className="text-foreground">Security Cookie (zensus_device):</strong> On the product app at <a href={APP_URL} className="text-primary hover:underline">{APP_HOST}</a> only, set when you sign in. It holds a random identifier for your browser, contains no personal information, and lasts up to 400 days. Only the app reads it (httpOnly, secure). We store a keyed hash of it with your account to limit free access to one period per business, as described in section 1.3. It is not used for analytics or advertising. If you delete it, the app sets a new one at your next sign-in</li>
              <li><strong className="text-foreground">Analytics Cookies:</strong> Set only after you accept. PostHog sets a first-party analytics cookie scoped to the site you are on, to measure usage and funnels, as described in section 1.3. Our marketing site and product app are separate domains, so this cookie is not shared between them. On the marketing site, Microsoft Clarity sets its own first-party cookies (_clck and _clsk), and Google Analytics sets cookies that start with _ga</li>
              <li><strong className="text-foreground">Advertising Cookies:</strong> On the marketing site only, and only after you accept, the Meta Pixel sets _fbp and _fbc, as described in section 1.3. Apollo may set a cookie of its own</li>
              <li><strong className="text-foreground">Local Storage:</strong> Runway calculator state and analytics identifiers (persisted locally for convenience)</li>
            </ul>
            <p className="text-foreground/80 mt-3">
              Server-side operational telemetry is also collected on Google Cloud and Cloudflare. On the marketing site we ask every visitor before we use analytics or advertising cookies, and you can change your choice at any time with "Cookie settings", below and in the footer of the site. If your browser sends the Global Privacy Control signal and you have not made a choice, we treat that as a "no". Saying no does not affect your ability to use the product; disabling essential cookies will prevent you from using authenticated features.
            </p>
            <p className="mt-3">
              <CookieSettingsButton className="text-primary hover:underline" />
            </p>
          </section>

          {/* Section 2 */}
          <section>
            <h2 className="text-2xl font-semibold text-foreground mb-4">2. How We Use Personal Data</h2>

            <p className="text-foreground/80 mb-4">We use the Personal Data we collect for the following purposes:</p>

            <h3 className="text-lg font-medium text-foreground mt-6 mb-3">2.1 To Provide Our Services</h3>
            <ul className="list-disc pl-6 space-y-1 text-foreground/80">
              <li>Create, maintain, and authenticate your account</li>
              <li>Process your financial data to generate runway calculations and forecasts</li>
              <li>Enable AI-powered scenario analysis using your financial data</li>
              <li>Store and retrieve your runway snapshots</li>
              <li>Sync data from QuickBooks, HubSpot, Plaid, or Slack (if you connect them)</li>
            </ul>

            <h3 className="text-lg font-medium text-foreground mt-6 mb-3">2.2 To Improve Our Services</h3>
            <ul className="list-disc pl-6 space-y-1 text-foreground/80">
              <li>Analyze usage patterns to enhance user experience</li>
              <li>Identify and fix bugs and performance issues</li>
              <li>Develop new features based on user needs</li>
              <li>Generate aggregated, de-identified statistics</li>
            </ul>
            <p className="text-foreground/80 mt-3">
              We never use your data to train an AI model, and we do not allow our service providers to. If you connect your own Claude or ChatGPT account, the terms of Anthropic or OpenAI and your settings there apply to what is sent there (section 3.1a). Our AI scenario analysis runs inference on Claude models hosted on AWS Bedrock under our AWS account; in that configuration Anthropic does not access the data we send to Bedrock for inference. This applies to the assistant inside Zensus, not to the optional Claude and ChatGPT connections (section 3.1a).
            </p>

            <h3 className="text-lg font-medium text-foreground mt-6 mb-3">2.3 To Communicate With You</h3>
            <ul className="list-disc pl-6 space-y-1 text-foreground/80">
              <li>Send service-related notifications and updates</li>
              <li>Respond to your questions and support requests</li>
              <li>Notify you of changes to our Services, policies, or terms</li>
              <li>Send marketing communications (with your consent; you may opt out at any time)</li>
            </ul>

            <h3 className="text-lg font-medium text-foreground mt-6 mb-3">2.4 To Process Payments</h3>
            <ul className="list-disc pl-6 space-y-1 text-foreground/80">
              <li>Process subscription payments via Stripe</li>
              <li>Manage billing and invoicing</li>
              <li>Handle subscription changes and refund requests</li>
            </ul>

            <h3 className="text-lg font-medium text-foreground mt-6 mb-3">2.5 For Security and Legal Compliance</h3>
            <ul className="list-disc pl-6 space-y-1 text-foreground/80">
              <li>Detect and prevent fraud and security incidents</li>
              <li>Prevent abuse of free access, using the hashed identifiers described in section 1.3 (our legitimate interest in offering free access fairly)</li>
              <li>Enforce our Terms of Service</li>
              <li>Comply with legal obligations</li>
              <li>Protect our rights, property, and safety</li>
            </ul>

            <h3 className="text-lg font-medium text-foreground mt-6 mb-3">2.6 Legal Basis for Processing (for EEA/UK users)</h3>
            <p className="text-foreground/80 mb-3">If you are located in the European Economic Area or United Kingdom, we process your Personal Data based on:</p>
            <ul className="list-disc pl-6 space-y-1 text-foreground/80">
              <li><strong className="text-foreground">Contractual Necessity:</strong> To provide the Services you've requested</li>
              <li><strong className="text-foreground">Legitimate Interests:</strong> To improve our Services and ensure security</li>
              <li><strong className="text-foreground">Consent:</strong> For marketing communications, and for analytics and advertising cookies</li>
              <li><strong className="text-foreground">Legal Obligation:</strong> To comply with applicable laws</li>
            </ul>
          </section>

          {/* Section 3 */}
          <section>
            <h2 className="text-2xl font-semibold text-foreground mb-4">3. Disclosure of Personal Data</h2>

            <p className="text-foreground/80 mb-4">
              We do not sell your Personal Data for money. We share your data with third parties only as described below:
            </p>

            <h3 className="text-lg font-medium text-foreground mt-6 mb-3">3.1 Service Providers (Subprocessors)</h3>
            <p className="text-foreground/80 mb-3">
              The principal third-party services we use to operate Zensus are listed below. For the complete and current list, including data shared and country of processing for each, see our public subprocessor page at{' '}
              <a href={`${SITE_URL}/subprocessors`} className="text-primary hover:underline">{`${SITE_URL}/subprocessors`}</a>.
            </p>

            <div className="rounded-lg border border-border bg-muted/30 p-5 my-4 space-y-3">
              <div>
                <p className="font-semibold text-foreground">Google Cloud</p>
                <p className="text-foreground/80 text-sm">Runs the product backend that processes your data, and stores its application logs, server disk copies, and files you upload to your profile. Also runs the malware scan on documents you attach.</p>
              </div>
              <div>
                <p className="font-semibold text-foreground">PlanetScale</p>
                <p className="text-foreground/80 text-sm">Hosts our primary database, which holds your account, financial, and forecast data. The database runs on Amazon Web Services in the United States.</p>
              </div>
              <div>
                <p className="font-semibold text-foreground">Cloudflare</p>
                <p className="text-foreground/80 text-sm">Delivers the product app and carries traffic between you and our backend. Stores documents you attach in the product and our encrypted database backups (R2).</p>
              </div>
              <div>
                <p className="font-semibold text-foreground">Amazon Web Services (AWS)</p>
                <p className="text-foreground/80 text-sm">Runs the Claude models our AI features use (Bedrock, below). Sends the results emails you request from our free calculators, and the confirmation for support messages (SES). Also holds earlier database copies and application logs, from before we moved our main hosting in November 2026, until we delete them.</p>
              </div>
              <div>
                <p className="font-semibold text-foreground">Resend</p>
                <p className="text-foreground/80 text-sm">Sends email from the product, such as alerts, account and billing notices. Receives your email address and the content of the message.</p>
              </div>

              <div>
                <p className="font-semibold text-foreground">AWS Bedrock (Claude models)</p>
                <p className="text-foreground/80 text-sm">AI-powered scenario analysis. Your financial context (cash, MRR, expenses, transaction descriptors and amounts, and the text of documents you attach) is sent to Claude models running on Bedrock inside our AWS account. In this configuration, Anthropic (the maker of the Claude models) does not access the data we send to Bedrock. This applies to the assistant inside Zensus, not to the optional Claude and ChatGPT connections (section 3.1a).</p>
              </div>

              <div>
                <p className="font-semibold text-foreground">Supabase</p>
                <p className="text-foreground/80 text-sm">User authentication and session management, including magic-link sign-in and administrative impersonation token minting.</p>
              </div>

              <div>
                <p className="font-semibold text-foreground">Plaid Inc. (Optional)</p>
                <p className="text-foreground/80 text-sm">If you connect your bank account, we use Plaid to link your financial institution and sync transaction data. We do not store your bank login credentials. See{' '}
                  <a href="https://plaid.com/legal/#consumers" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Plaid's Privacy Policy</a>.
                </p>
              </div>

              <div>
                <p className="font-semibold text-foreground">Intuit QuickBooks (Optional)</p>
                <p className="text-foreground/80 text-sm">If you connect QuickBooks, we sync financial data (purchases, bills, payments, invoices, P&amp;L, Balance Sheet) from your account. You can disconnect at any time.</p>
              </div>

              <div>
                <p className="font-semibold text-foreground">HubSpot Inc. (Optional)</p>
                <p className="text-foreground/80 text-sm">If you connect HubSpot, we sync invoices and subscriptions, and the names of the companies they belong to, to project recurring billing into your runway forecast. Access is read-only. We do not store contacts or line items.</p>
              </div>

              <div>
                <p className="font-semibold text-foreground">BILL (Bill.com) (Optional)</p>
                <p className="text-foreground/80 text-sm">If you connect Bill.com, we sync bills and invoices, including their payment status, with read-only access. We store the sync token you create in BILL, encrypted. You can disconnect at any time.</p>
              </div>

              <div>
                <p className="font-semibold text-foreground">Slack Technologies LLC (Optional)</p>
                <p className="text-foreground/80 text-sm">If you connect Slack, we deliver cash-flow alerts to the channels you select. We store an encrypted workspace OAuth token.</p>
              </div>

              <div>
                <p className="font-semibold text-foreground">Stripe Inc.</p>
                <p className="text-foreground/80 text-sm">Subscription billing, webhooks, and customer portal. Card data stays at Stripe and never reaches Zensus. See{' '}
                  <a href="https://stripe.com/privacy" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Stripe's Privacy Policy</a>.
                </p>
              </div>

              <div>
                <p className="font-semibold text-foreground">Vercel Inc.</p>
                <p className="text-foreground/80 text-sm">Hosting for our marketing site at <a href={SITE_URL} className="text-primary hover:underline">{SITE_HOST}</a>.</p>
              </div>

              <div>
                <p className="font-semibold text-foreground">Forminit, Calendly and Meta</p>
                <p className="text-foreground/80 text-sm">Marketing site only. Forminit carries support messages and calculator requests to our team. Calendly handles calls you book with us. Meta measures our ads, only if you accept cookies.</p>
              </div>

              <div>
                <p className="font-semibold text-foreground">Apollo.io</p>
                <p className="text-foreground/80 text-sm">Reverse-IP sales intelligence on the marketing site only (not the product app). Apollo identifies the company an anonymous visitor's IP is associated with for outbound sales, and holds the email address of visitors who start a trial from the homepage signup, for setup follow-ups.</p>
              </div>
            </div>

            <p className="text-foreground/80 mt-3">
              Additional subprocessors used in narrower contexts (federated identity providers, web fonts, IP geolocation, etc.) are enumerated on the{' '}
              <a href={`${SITE_URL}/subprocessors`} className="text-primary hover:underline">subprocessors page</a>.
              All service providers are contractually obligated to protect your data and use it only for the purposes we specify.
            </p>

            <h3 className="text-lg font-medium text-foreground mt-6 mb-3">3.1a Connecting Zensus to Claude or ChatGPT (optional)</h3>
            <p className="text-foreground/80">
              The assistant inside the Zensus app does not use this connection. If you choose to connect Zensus to your own Claude or ChatGPT account, this section applies.
            </p>
            <p className="text-foreground/80 mt-3">
              <strong className="text-foreground">What Anthropic or OpenAI receives.</strong> When you ask Claude or ChatGPT about Zensus, we send the answer to the one you asked. Anthropic runs Claude, and OpenAI runs ChatGPT. That company can therefore receive and process financial information about your business. Depending on what you ask, this can include:
            </p>
            <ul className="list-disc pl-6 space-y-1 text-foreground/80 mt-2">
              <li>cash balances, runway, burn and cash forecasts;</li>
              <li>recurring expenses and payroll coverage;</li>
              <li>bills, invoices and their ageing;</li>
              <li>the names of customers, vendors and lenders, with related amounts, subscriptions and loan details;</li>
              <li>financial metrics, and the results of what-if calculations.</li>
            </ul>
            <p className="text-foreground/80 mt-3">
              We do not send your bank login details. Nothing is sent until you connect and approve, and only in response to requests from the assistant you connected.
            </p>
            <p className="text-foreground/80 mt-3">
              <strong className="text-foreground">Who is responsible.</strong> You direct us to send this information to your own account. Anthropic or OpenAI handles it under your agreement with them and their privacy policy, not under ours. Whether your chats may be used to train their models depends on your plan and settings there. Please check them before you connect.
            </p>
            <p className="text-foreground/80 mt-3">
              <strong className="text-foreground">What we keep.</strong> For each request we record the account, the connection, the tool used, whether it succeeded, how long it took and when. This record does not include your figures or our answer. We delete it after 90 days.
            </p>
            <p className="text-foreground/80 mt-3">
              <strong className="text-foreground">Stopping.</strong> You can disconnect either one at any time in Settings, under Integrations. A connection unused for 30 days expires. Disconnecting stops future access. It does not delete information already in your Claude or ChatGPT account.
            </p>

            <h3 className="text-lg font-medium text-foreground mt-6 mb-3">3.2 Business Transfers</h3>
            <p className="text-foreground/80">
              If we are involved in a merger, acquisition, or sale of assets, your Personal Data may be transferred. We will notify you of any such change.
            </p>

            <h3 className="text-lg font-medium text-foreground mt-6 mb-3">3.3 Legal Requirements</h3>
            <p className="text-foreground/80 mb-3">We may disclose Personal Data if required by law or to:</p>
            <ul className="list-disc pl-6 space-y-1 text-foreground/80">
              <li>Comply with legal obligations or court orders</li>
              <li>Enforce our Terms of Service</li>
              <li>Protect the rights and safety of Zensus and our users</li>
              <li>Detect and prevent fraud</li>
            </ul>

            <h3 className="text-lg font-medium text-foreground mt-6 mb-3">3.4 With Your Consent</h3>
            <p className="text-foreground/80">
              We may share your Personal Data with third parties when you explicitly consent, such as when you connect QuickBooks, HubSpot, Plaid, Slack, or your Claude or ChatGPT account.
            </p>

            <h3 className="text-lg font-medium text-foreground mt-6 mb-3">3.5 Aggregated Data</h3>
            <p className="text-foreground/80">
              We may share aggregated, de-identified data that cannot identify you for research, analytics, or business purposes.
            </p>
          </section>

          {/* Section 4 */}
          <section>
            <h2 className="text-2xl font-semibold text-foreground mb-4">4. Data Retention</h2>

            <p className="text-foreground/80 mb-4">
              We retain your Personal Data for as long as necessary to provide the Services, comply with legal obligations, and enforce our agreements.
            </p>

            <div className="rounded-lg border border-border bg-muted/30 p-5 my-4 space-y-4">
              <div>
                <p className="font-semibold text-foreground mb-2">Account Data:</p>
                <p className="text-foreground/80 text-sm">Retained while your account is active plus 90 days after closure (unless you request immediate deletion)</p>
              </div>

              <div>
                <p className="font-semibold text-foreground mb-2">Financial Data (Uploads, Calculations, Synced Transactions):</p>
                <p className="text-foreground/80 text-sm">Retained while your account is active. You may request deletion at any time.</p>
              </div>

              <div>
                <p className="font-semibold text-foreground mb-2">Integration Tokens (Plaid, QuickBooks, HubSpot, Slack):</p>
                <p className="text-foreground/80 text-sm">Stored encrypted at rest while the integration is connected. Deleted on disconnect or account closure.</p>
              </div>

              <div>
                <p className="font-semibold text-foreground mb-2">Runway Snapshots:</p>
                <p className="text-foreground/80 text-sm">Retained while your account is active for historical tracking</p>
              </div>

              <div>
                <p className="font-semibold text-foreground mb-2">Payment Records:</p>
                <p className="text-foreground/80 text-sm">Transaction records retained for 7 years for tax and accounting purposes</p>
              </div>

              <div>
                <p className="font-semibold text-foreground mb-2">Administrative-Access Audit Records:</p>
                <p className="text-foreground/80 text-sm">Identifying fields (your email, IP, user agent, and any free-text reason) are automatically redacted 24 months after the access event. The non-identifying audit metadata (admin email, timestamps, session outcome) is retained as a permanent security record. See § 4.2 below.</p>
              </div>

              <div>
                <p className="font-semibold text-foreground mb-2">Free Access Hashes:</p>
                <p className="text-foreground/80 text-sm">The list of browsers you have signed in from is deleted when your account is deleted. The hashes recorded when free access starts (of your email address, the browsers you used, your bank accounts and QuickBooks company, and past transaction summaries) are kept after your account is deleted, without any link to you, so that the same business cannot start a second free access period with a new account. The IP address count expires within two days.</p>
              </div>

              <div>
                <p className="font-semibold text-foreground mb-2">Server Logs and Telemetry:</p>
                <p className="text-foreground/80 text-sm">Typically retained for up to 30 days for operational and security purposes.</p>
              </div>

              <div>
                <p className="font-semibold text-foreground mb-2">Local Storage (Browser):</p>
                <p className="text-foreground/80 text-sm">Runway calculator state persists locally until you clear browser data or sign out</p>
              </div>
            </div>

            <h3 className="text-lg font-medium text-foreground mt-6 mb-3">4.1 Data Deletion</h3>
            <p className="text-foreground/80 mb-3">When you request deletion or close your account:</p>
            <ul className="list-disc pl-6 space-y-1 text-foreground/80">
              <li>We securely delete or anonymize your data</li>
              <li>Service providers are instructed to delete your data</li>
              <li>Some data may be retained for legal or regulatory purposes (e.g., payment records for tax)</li>
              <li>The free access hashes described in section 4 are kept without any link to you</li>
              <li>Backup copies may persist for a limited period. The encrypted daily database backups we store with Cloudflare are deleted after 90 days. Copies from our previous AWS hosting are kept until we delete them</li>
            </ul>

            <h3 className="text-lg font-medium text-foreground mt-6 mb-3">4.2 Administrative Access to Your Account</h3>
            <div className="rounded-lg border border-border bg-muted/30 p-5 my-4">
              <p className="text-foreground/80 text-sm mb-3">
                A small number of authorized Zensus employees can access user accounts to provide support, investigate incidents, or comply with legal process. Every such access is recorded in an audit log capturing the admin's identity, the time of access, the originating IP and user agent, and a stated reason. Administrative access requires a second authentication factor (TOTP) and is rate-limited.
              </p>
              <p className="text-foreground/80 text-sm">
                To balance our duty to maintain a durable security record with your right to data minimization, the user-identifying fields on each audit record (your email, the IP it was accessed from, the user agent, and the free-text reason) are automatically redacted by a scheduled job 24 months after the access event. The structural metadata (admin email, timestamps, session outcome) is retained as a permanent security record.
              </p>
            </div>
          </section>

          {/* Section 5 */}
          <section>
            <h2 className="text-2xl font-semibold text-foreground mb-4">5. Your Rights</h2>

            <p className="text-foreground/80 mb-4">
              Depending on your location, you may have certain rights regarding your Personal Data. We honor these rights regardless of your location.
            </p>

            <h3 className="text-lg font-medium text-foreground mt-6 mb-3">5.1 Access and Portability</h3>
            <ul className="list-disc pl-6 space-y-1 text-foreground/80">
              <li><strong className="text-foreground">Right to Access:</strong> Request a copy of the Personal Data we hold about you</li>
              <li><strong className="text-foreground">Right to Data Portability:</strong> Request your data in a structured, machine-readable format</li>
            </ul>
            <p className="text-foreground/80 mt-3">
              To request an export of your personal data, contact us by email (see § 5.5).
            </p>

            <h3 className="text-lg font-medium text-foreground mt-6 mb-3">5.2 Correction and Deletion</h3>
            <ul className="list-disc pl-6 space-y-1 text-foreground/80">
              <li><strong className="text-foreground">Right to Rectification:</strong> Correct inaccurate or incomplete data</li>
              <li><strong className="text-foreground">Right to Erasure:</strong> Request deletion of your Personal Data</li>
            </ul>

            <h3 className="text-lg font-medium text-foreground mt-6 mb-3">5.3 Restriction and Objection</h3>
            <ul className="list-disc pl-6 space-y-1 text-foreground/80">
              <li><strong className="text-foreground">Right to Restrict Processing:</strong> Limit how we use your data</li>
              <li><strong className="text-foreground">Right to Object:</strong> Object to processing for marketing purposes</li>
            </ul>

            <h3 className="text-lg font-medium text-foreground mt-6 mb-3">5.4 Marketing Opt-Out</h3>
            <p className="text-foreground/80">
              You can unsubscribe from marketing emails using the link in the email. We will still send essential service-related communications.
            </p>

            <h3 className="text-lg font-medium text-foreground mt-6 mb-3">5.5 How to Exercise Your Rights</h3>
            <p className="text-foreground/80 mb-3">To exercise any of these rights:</p>
            <ol className="list-decimal pl-6 space-y-1 text-foreground/80">
              <li>Email us at <a href="mailto:support@zensus.app" className="text-primary hover:underline">support@zensus.app</a></li>
              <li>Specify which right(s) you wish to exercise</li>
              <li>We will verify your identity and respond within 30 days</li>
            </ol>

            <h3 className="text-lg font-medium text-foreground mt-6 mb-3">5.6 Complaints</h3>
            <p className="text-foreground/80 mb-3">If you believe we have not complied with privacy laws, you may lodge a complaint with:</p>
            <ul className="list-disc pl-6 space-y-1 text-foreground/80">
              <li>Us directly at <a href="mailto:support@zensus.app" className="text-primary hover:underline">support@zensus.app</a></li>
              <li>Your local data protection authority (for EEA/UK residents)</li>
              <li>The Federal Trade Commission (for U.S. residents)</li>
            </ul>
          </section>

          {/* Section 6 */}
          <section>
            <h2 className="text-2xl font-semibold text-foreground mb-4">6. Children</h2>

            <div className="rounded-lg border border-yellow-500/50 bg-yellow-500/10 p-5 my-4">
              <p className="font-semibold text-foreground mb-2">Age Requirement</p>
              <p className="text-foreground/80 text-sm">
                Our Services are designed for businesses and are not intended for individuals under 18. We do not knowingly collect Personal Data from anyone under 18. If you believe a child has provided data to us, contact us at{' '}
                <a href="mailto:support@zensus.app" className="text-primary hover:underline">support@zensus.app</a>{' '}
                and we will delete it promptly.
              </p>
            </div>
          </section>

          {/* Section 7 */}
          <section>
            <h2 className="text-2xl font-semibold text-foreground mb-4">7. Security</h2>

            <p className="text-foreground/80 mb-4">
              We implement appropriate technical and organizational measures to protect your Personal Data.
            </p>

            <div className="rounded-lg border border-border bg-muted/30 p-5 my-4 space-y-4">
              <div>
                <p className="font-semibold text-foreground mb-2">Technical Safeguards:</p>
                <ul className="list-disc pl-6 space-y-1 text-foreground/80 text-sm">
                  <li><strong className="text-foreground">Encryption:</strong> TLS 1.2 or later in transit; AES-256-GCM at rest for OAuth tokens and TOTP secrets</li>
                  <li><strong className="text-foreground">Authentication:</strong> Sign-in tokens in cookies sent over encrypted connections only, PKCE for OAuth</li>
                  <li><strong className="text-foreground">Infrastructure:</strong> Google Cloud, PlanetScale, Cloudflare, and AWS. Our database, its backups, and stored documents are encrypted at rest</li>
                  <li><strong className="text-foreground">Access Controls:</strong> Role-based access; administrative access protected by TOTP and recorded in an audit log</li>
                </ul>
              </div>

              <div>
                <p className="font-semibold text-foreground mb-2">Payment Security:</p>
                <ul className="list-disc pl-6 space-y-1 text-foreground/80 text-sm">
                  <li>Payment processing through PCI DSS compliant Stripe</li>
                  <li>We do not store full payment card numbers</li>
                </ul>
              </div>
            </div>

            <h3 className="text-lg font-medium text-foreground mt-6 mb-3">7.1 Your Responsibilities</h3>
            <ul className="list-disc pl-6 space-y-1 text-foreground/80">
              <li>Keep your email account secure (used for magic link authentication)</li>
              <li>Log out from shared devices</li>
              <li>Report suspicious activity to us</li>
            </ul>

            <h3 className="text-lg font-medium text-foreground mt-6 mb-3">7.2 Breach Notification</h3>
            <p className="text-foreground/80">
              In the event of a data breach affecting your Personal Data, we will notify affected users without undue delay, consistent with our obligations under applicable law. Notice will include the nature of the breach, the categories of data affected, the steps we are taking to address it, and the steps you can take to protect yourself.
            </p>
          </section>

          {/* Section 8 */}
          <section>
            <h2 className="text-2xl font-semibold text-foreground mb-4">8. U.S. State Privacy Rights</h2>

            <p className="text-foreground/80 mb-4">
              If you are a resident of California, Virginia, Colorado, Connecticut, Utah, or other states with privacy laws, you have additional rights.
            </p>

            <h3 className="text-lg font-medium text-foreground mt-6 mb-3">8.1 California Residents (CCPA/CPRA)</h3>
            <div className="rounded-lg border border-border bg-muted/30 p-5 my-4 space-y-4">
              <div>
                <p className="font-semibold text-foreground mb-2">Categories of Personal Information Collected:</p>
                <ul className="list-disc pl-6 space-y-1 text-foreground/80 text-sm">
                  <li>Identifiers (email, name, federated identity provider subject)</li>
                  <li>Financial information (data you upload or sync for runway/forecast)</li>
                  <li>Internet activity (limited server-side telemetry; marketing-site analytics, the Meta Pixel and reverse-IP intelligence via Apollo, each only if you accept cookies); the email entered in the homepage signup, held in Apollo</li>
                  <li>Geolocation (general location from IP address)</li>
                </ul>
              </div>

              <div>
                <p className="font-semibold text-foreground mb-2">Your Rights:</p>
                <ul className="list-disc pl-6 space-y-1 text-foreground/80 text-sm">
                  <li>Right to Know what data we collect and share</li>
                  <li>Right to Delete your Personal Information</li>
                  <li>Right to Correct inaccurate information</li>
                  <li>Right to Opt-Out of sale or sharing, with "Cookie settings" in section 1.5</li>
                  <li>Right to Non-Discrimination for exercising your rights</li>
                </ul>
              </div>
            </div>

            <p className="text-foreground/80 mb-3">
              <strong className="text-foreground">We do not sell Personal Information for money, and we never share your financial data for advertising.</strong> If you accept cookies on our marketing site, the Meta Pixel sends Meta information about your visit to measure our ads. Some state laws may call this "sharing" for cross-context behavioral advertising. You can stop it at any time with "Cookie settings" in section 1.5 or in the footer of the site, and we honor the Global Privacy Control signal when you have not made a choice.
            </p>

            <h3 className="text-lg font-medium text-foreground mt-6 mb-3">8.2 Other State Residents</h3>
            <p className="text-foreground/80">
              If you are a resident of Virginia, Colorado, Connecticut, Utah, or Nevada, you have similar rights to access, correct, delete, and port your data. Contact us at{' '}
              <a href="mailto:support@zensus.app" className="text-primary hover:underline">support@zensus.app</a>{' '}
              to exercise these rights.
            </p>
          </section>

          {/* Section 9 */}
          <section>
            <h2 className="text-2xl font-semibold text-foreground mb-4">9. Changes to This Privacy Policy</h2>

            <p className="text-foreground/80 mb-4">
              We may update this Privacy Policy from time to time. When we make changes:
            </p>

            <ul className="list-disc pl-6 space-y-1 text-foreground/80">
              <li>We will update the "Last Updated" date at the top</li>
              <li>For material changes, we will notify you via email or prominent notice in the Services</li>
              <li>Your continued use after changes constitutes acceptance</li>
            </ul>

            <p className="text-foreground/80 mt-4">
              If you do not agree to changes, you must stop using the Services and may delete your account.
            </p>
          </section>

          {/* Section 10 */}
          <section>
            <h2 className="text-2xl font-semibold text-foreground mb-4">10. Contact Us</h2>

            <p className="text-foreground/80 mb-4">
              If you have questions about this Privacy Policy or our privacy practices:
            </p>

            <div className="rounded-lg border border-border bg-muted/30 p-5 my-4">
              <p className="font-semibold text-foreground mb-2">{LEGAL_NAME}</p>
              <p className="text-foreground/80 text-sm mb-2">
                <strong className="text-foreground">Registered addresses:</strong>
                {COMPANY_ADDRESSES.map((office) => (
                  <span key={office.label} className="block">
                    {office.street}, {office.locality}, {office.region} {office.postalCode}, {office.country}
                  </span>
                ))}
              </p>
              <p className="text-foreground/80 text-sm">
                <strong className="text-foreground">Email:</strong>{' '}
                <a href="mailto:support@zensus.app" className="text-primary hover:underline">support@zensus.app</a><br />
                <strong className="text-foreground">Website:</strong>{' '}
                <a href={SITE_URL} className="text-primary hover:underline">{SITE_URL}</a>
              </p>
              <p className="text-foreground/80 text-sm mt-2">
                <strong className="text-foreground">For Privacy Requests:</strong> Use subject line "Privacy Request" or "Data Rights Request"
              </p>
            </div>

            <h3 className="text-lg font-medium text-foreground mt-6 mb-3">Response Times</h3>
            <ul className="list-disc pl-6 space-y-1 text-foreground/80">
              <li>General questions: 5 business days</li>
              <li>Data access/deletion requests: 30 days</li>
              <li>Security concerns: 24-48 hours</li>
            </ul>
          </section>

          {/* Final Statement */}
          <div className="rounded-lg border-2 border-primary/30 bg-primary/5 p-6 mt-12 text-center">
            <p className="font-semibold text-foreground mb-2">
              Thank you for trusting Zensus with your data.
            </p>
            <p className="text-sm text-muted-foreground">
              We are committed to protecting your privacy and being transparent about our data practices.
            </p>
            <p className="text-sm text-muted-foreground mt-4">
              © {new Date().getFullYear()} Zensus Inc. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </main>
    </>
  );
}
