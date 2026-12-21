import type { FaqItem } from "@/lib/structured-data";

export interface CompareTableRow {
  label: string;
  competitor: string;
  zensus: string;
}

export interface CompareRelatedLink {
  to: string;
  label: string;
  why: string;
}

export interface ComparePageConfig {
  slug: string;
  competitorName: string;
  competitorSite: string;
  competitorPricingUrl: string;
  pageTitle: string;
  metaTitle: string;
  metaDescription: string;
  ogSubtitle: string;
  lead: string;
  competitorBestFor: string;
  zensusBestFor: string;
  competitorStrengths: string[];
  zensusStrengths: string[];
  pricingSummary: {
    competitor: string;
    zensus: string;
  };
  tableRows: CompareTableRow[];
  faqs: FaqItem[];
  /** In-body links to the Zensus pages that go deeper on what this
   *  comparison turns on, each with one line on why. Shown under "Where each
   *  tool wins"; the page otherwise linked only to pricing and the other
   *  comparisons. */
  related: CompareRelatedLink[];
  /** Caption under the table, when this page's vendor facts were read on a
   *  different date from COMPARE_METHODOLOGY. */
  methodology?: string;
  /** ISO date for the WebPage markup's lastReviewed, when it differs from
   *  METHODOLOGY_REVIEWED. Keep it in step with `methodology`: the caption a
   *  reader sees and the date an engine reads must be the same day. */
  reviewed?: string;
}

const METHODOLOGY_DATE = "September 2026";

/**
 * The day the vendor pages were last read, for the comparison pages' WebPage
 * markup. It is the date on docs/comparison-substantiation-2026-09-21.md.
 * Change it together with METHODOLOGY_DATE at each re-verification.
 */
export const METHODOLOGY_REVIEWED = "2026-09-21";

export const COMPARE_METHODOLOGY = `Based on publicly available vendor pages, ${METHODOLOGY_DATE}.`;

export const FLOAT_COMPARE: ComparePageConfig = {
  slug: "zensus-vs-float",
  related: [
    {
      to: "/integrations/plaid",
      label: "Live bank feeds through Plaid",
      why: "how Zensus reads bank balances directly instead of through the accounting sync.",
    },
    {
      to: "/integrations/hubspot",
      label: "HubSpot subscriptions in the forecast",
      why: "how annual and quarterly contracts land on the day they pay.",
    },
    {
      to: "/blog/what-is-a-13-week-cash-flow-forecast",
      label: "What is a 13-week cash flow forecast?",
      why: "the weekly view both tools offer, and why it beats a monthly one.",
    },
    {
      to: "/tools/runway-calculator",
      label: "Free runway calculator",
      why: "your zero-cash date before you try either tool.",
    },
  ],
  competitorName: "Float",
  competitorSite: "https://floatapp.com",
  competitorPricingUrl: "https://floatapp.com/pricing",
  pageTitle: "Zensus vs Float",
  metaTitle: "Zensus vs Float: Cash Flow Forecasting Comparison (2026)",
  metaDescription:
    "Compare Zensus and Float for cash flow forecasting: pricing, bank feeds, scenario planning, integrations, and who each tool is actually for.",
  ogSubtitle:
    "Honest comparison of Zensus and Float on pricing, integrations, scenarios, and who each tool fits best.",
  lead:
    "Float and Zensus both help businesses forecast cash flow, but they solve different problems for different teams. Float is a mature accounting-connected forecasting platform built for finance teams, with plans tied to company revenue. Zensus is built for variable revenue, live bank data, and subscription-aware projections with a flat price.",
  competitorBestFor:
    "Float is a strong fit if you already run on Xero or QuickBooks Online and want an established forecasting product for a finance team: a 13-week rolling view, monthly forecasts out to 36 months on the Growth and Scale plans, unlimited users, and up to 8 scenarios. Its Essentials plan is $130 per month billed monthly ($105 billed annually), below Zensus's $199. The Scale plan consolidates up to 5 entities, which multi-entity finance teams need.",
  zensusBestFor:
    "Zensus is a stronger fit if your cash picture depends on when money actually hits the bank, not just accounting recognition. That includes annual and quarterly contracts synced from HubSpot, live Plaid bank feeds, plain-English scenario questions, and Slack alerts when a 30-day projection crosses a cash floor you set.",
  competitorStrengths: [
    "Lower entry price: Float Essentials is $130/mo billed monthly, or $105/mo billed annually, on Float's public USD pricing page",
    "13-week rolling view on every plan, and forecasts out to 36 months on Growth and Scale (12 months on Essentials)",
    "Unlimited users and up to 8 scenarios on every plan, including a dedicated new-hire modelling tool",
    "Multi-entity consolidation on the Scale plan (up to 5 entities, more at extra cost)",
    "14-day free trial with no credit card required",
  ],
  zensusStrengths: [
    "Live bank feed via Plaid, not only accounting data",
    "HubSpot subscription sync for annual and quarterly contract timing",
    "Built-in plain-English cash flow agent (no external AI connector)",
    "Slack threshold alerts on your 30-day cash projection",
    "Flat $199/mo self-serve pricing; connect a bank or QuickBooks and the first 45 days or 40 messages are free, whichever comes first, with no card to start",
  ],
  pricingSummary: {
    competitor:
      "Float publishes three plans on its USD pricing page, tied to company revenue. Essentials, for companies below £2m in revenue, is $130/mo billed monthly or $105/mo billed annually. Growth, for companies above that, is $265/mo or $215/mo. Scale, for multi-entity teams, is $389/mo or $315/mo and covers up to 5 entities. Essentials forecasts 12 months ahead; Growth and Scale forecast 36. 14-day free trial, no credit card required. Prices as of September 2026.",
    zensus:
      "Zensus Pro is $199 per month, billed monthly, cancel anytime. One public plan includes Plaid, QuickBooks, HubSpot, Slack, the cash flow agent, and unlimited scenarios. Free access when you connect a bank or QuickBooks: 45 days or 40 messages, whichever comes first, with no card to start.",
  },
  tableRows: [
    {
      label: "Starting price (USD)",
      competitor: "$130/mo billed monthly, $105/mo billed annually (Essentials)",
      zensus: "$199/mo flat",
    },
    {
      label: "Free trial",
      competitor: "14 days, no credit card",
      zensus: "Free access: 45 days or 40 messages, whichever comes first, after you connect a bank or QuickBooks; no card to start",
    },
    {
      label: "Primary data sources",
      competitor: "Xero, QuickBooks Online (accounting)",
      zensus: "Plaid bank, QuickBooks, HubSpot",
    },
    {
      label: "Live bank feed (Plaid)",
      competitor: "No direct bank connection; bank data arrives through Xero or QuickBooks, synced every 24 hours (Float product page)",
      zensus: "Yes",
    },
    {
      label: "CRM / subscription-aware forecasting",
      competitor: "Not on Float public pages",
      zensus: "HubSpot subscriptions",
    },
    {
      label: "Forecast views",
      competitor: "13-week rolling (weekly) and monthly; up to 36 months on Growth and Scale",
      zensus: "Monthly, weekly, daily drill-down",
    },
    {
      label: "Scenario planning",
      competitor: "Line toggles and what-if scenarios, including new hires (up to 8 scenarios)",
      zensus: "Plain-English agent scenarios",
    },
    {
      label: "Cash threshold alerts",
      competitor: "Risk visibility in the forecast; threshold alerts not found on Float public pages",
      zensus: "Slack alerts on 30-day projection",
    },
    {
      label: "Multi-company management",
      competitor: "Scale plan: up to 5 entities, with consolidation",
      zensus: "One company per Zensus account",
    },
    {
      label: "Self-serve signup",
      competitor: "Yes",
      zensus: "Yes",
    },
  ],
  faqs: [
    {
      question: "Is Zensus or Float better for cash flow forecasting?",
      answer:
        "Float is stronger if you want a proven accounting-connected forecast for a finance team, with unlimited users and multi-entity consolidation. Zensus is stronger if you need live bank data, HubSpot subscription timing, plain-English scenarios, and Slack alerts in one flat-priced plan.",
    },
    {
      question: "How does Float pricing compare to Zensus?",
      answer:
        "Float's public USD pricing starts at $130 per month billed monthly, or $105 per month billed annually, for Essentials, its plan for companies below £2m in revenue. Growth is $265 per month and Scale is $389 per month. Zensus is $199 per month flat with every integration included. Float Essentials costs less than Zensus; Zensus costs less than Float Growth and Scale.",
    },
    {
      question: "Does Float connect to Plaid or HubSpot?",
      answer:
        "Float's public pages describe connections to Xero and QuickBooks Online, and say Float does not connect directly to your bank: bank data arrives through the accounting platform. HubSpot CRM sync was not found on Float's public pages as of September 2026.",
    },
    {
      question: "What are good Float alternatives?",
      answer:
        "It depends on why you are leaving Float. Cash Flow Frog and Zensus add a direct bank feed through Plaid, Pulse is the lowest-cost option at $29 a month, Futrli adds daily and 3-way forecasting, and Helm prices per connected business. The Float alternatives page on this site compares all five on price, trial, bank feed, and CRM, from each vendor's own pages.",
    },
    {
      question: "Can I try both before deciding?",
      answer:
        "Yes. Float offers a 14-day free trial with no credit card required. Zensus gives free access when you connect a bank or QuickBooks: 45 days or 40 messages, whichever comes first, with no card to start.",
    },
  ],
  methodology: "Prices checked December 2026.",
  reviewed: "2026-12-10",
};

export const PULSE_COMPARE: ComparePageConfig = {
  slug: "zensus-vs-pulse",
  related: [
    {
      to: "/quickbooks-cash-flow-forecasting",
      label: "QuickBooks cash flow forecasting",
      why: "what Zensus adds on top of QuickBooks Online.",
    },
    {
      to: "/blog/can-quickbooks-forecast-cash-flow",
      label: "Can QuickBooks forecast cash flow?",
      why: "what QuickBooks can forecast on its own, from its 13-week grid to its limits.",
    },
    {
      to: "/integrations/slack",
      label: "Slack cash alerts",
      why: "how Zensus warns you when projected cash crosses a threshold you set.",
    },
    {
      to: "/blog/will-i-make-payroll",
      label: "Will I make payroll?",
      why: "the weekly method a cash flow tool should automate.",
    },
  ],
  competitorName: "Pulse",
  competitorSite: "https://pulseapp.com",
  competitorPricingUrl: "https://pulseapp.com/pricing",
  pageTitle: "Zensus vs Pulse",
  metaTitle: "Zensus vs Pulse: Cash Flow Forecasting Comparison (2026)",
  metaDescription:
    "Compare Zensus and Pulse for cash flow management: pricing, QuickBooks sync, scenarios, automation, and who each tool fits best.",
  ogSubtitle:
    "Honest comparison of Zensus and Pulse on price, data sources, automation, and the businesses each fits.",
  lead:
    "Pulse and Zensus both help business owners answer whether they can afford a hire or survive a slow month. Pulse is a focused, lower-cost cash flow workbook with QuickBooks Online sync. Zensus automates projections from bank, accounting, and CRM data with a plain-English cash flow agent.",
  competitorBestFor:
    "Pulse is a strong fit if you want a simple, affordable cash flow tool (Basics is $29/mo on Pulse's pricing page; the $59/mo Small Business Plan adds QuickBooks Online sync), prefer to model income and expenses yourself, and want scenario toggles without a higher automation layer.",
  zensusBestFor:
    "Zensus is a stronger fit if you want projections that update from connected data, subscription contracts that land in lumps, live bank balances via Plaid, and plain-English what-if questions without rebuilding spreadsheets.",
  competitorStrengths: [
    "Lower price: Pulse Basics at $29/mo on Pulse's public pricing page",
    "Small Business Plan at $59/mo adds QuickBooks Online sync, multiple financial accounts, and invited users; Premium at $89/mo adds unlimited accounts and currency conversion",
    "30-day free trial on new accounts",
    "Simple scenario toggles to test income and expense changes quickly",
    "Works with any currency, with currency conversion on Premium",
  ],
  zensusStrengths: [
    "Live Plaid bank feed plus QuickBooks plus HubSpot in one forecast",
    "Automatic projection refresh as transactions and subscriptions change",
    "Plain-English cash flow agent instead of manual entry only",
    "Slack alerts when cash projection crosses your floor",
    "Built for annual and quarterly contract timing, not flat monthly spreads",
  ],
  pricingSummary: {
    competitor:
      "Pulse Basics is $29 per month for core cash flow views. The Small Business Plan is $59 per month and adds QuickBooks Online sync, multiple financial accounts, and invited users. Premium (Extra Features) is $89 per month and adds unlimited financial accounts and currency conversion. New accounts get a 30-day free trial; Pulse charges the card used at signup when the trial ends. Prices as of September 2026.",
    zensus:
      "Zensus Pro is $199 per month, billed monthly, cancel anytime. Includes Plaid, QuickBooks, HubSpot, Slack, the cash flow agent, and unlimited scenarios. Free access when you connect a bank or QuickBooks: 45 days or 40 messages, whichever comes first, with no card to start.",
  },
  tableRows: [
    {
      label: "Starting price (USD)",
      competitor: "$29/mo (Basics)",
      zensus: "$199/mo flat",
    },
    {
      label: "Higher tiers",
      competitor: "$59/mo (adds QuickBooks Online sync); $89/mo (unlimited accounts, currency conversion)",
      zensus: "One public plan; Custom is quoted",
    },
    {
      label: "Free trial",
      competitor: "30 days; card required at signup",
      zensus: "Free access: 45 days or 40 messages, whichever comes first, after you connect a bank or QuickBooks; no card to start",
    },
    {
      label: "QuickBooks Online sync",
      competitor: "Yes, from the $59/mo Small Business Plan (Pulse pricing page)",
      zensus: "Yes",
    },
    {
      label: "Live bank feed (Plaid)",
      competitor: "Not on Pulse public pages",
      zensus: "Yes",
    },
    {
      label: "HubSpot / CRM subscriptions",
      competitor: "Not on Pulse public pages",
      zensus: "HubSpot subscriptions",
    },
    {
      label: "Forecast automation",
      competitor: "Manual entries with QBO sync",
      zensus: "Auto-refresh from connected sources",
    },
    {
      label: "Scenario planning",
      competitor: "Toggle entries on/off",
      zensus: "Plain-English agent scenarios",
    },
    {
      label: "Slack alerts",
      competitor: "Not on Pulse public pages",
      zensus: "Yes",
    },
    {
      label: "Multi-currency",
      competitor: "Any currency; conversion on Premium",
      zensus: "One currency per forecast; no conversion",
    },
  ],
  faqs: [
    {
      question: "Is Zensus or Pulse better for cash flow?",
      answer:
        "Pulse is better if you want a low-cost, hands-on cash flow workbook with QuickBooks sync. Zensus is better if you want automated projections from bank and CRM data, subscription-aware timing, and a plain-English cash flow agent.",
    },
    {
      question: "How much does Pulse cost compared to Zensus?",
      answer:
        "On Pulse's public pricing page, Basics is $29 per month, the Small Business Plan with QuickBooks Online sync is $59 per month, and Premium is $89 per month. Zensus is $199 per month flat with all integrations included.",
    },
    {
      question: "What are good Pulse app alternatives?",
      answer:
        "Teams comparing Pulse often look at Float, Cash Flow Frog, spreadsheet templates, and automation-first tools like Zensus when they outgrow manual entry.",
    },
    {
      question: "Does Pulse connect to Plaid or HubSpot?",
      answer:
        "Pulse's public site describes QuickBooks Online sync. Plaid bank feeds and HubSpot were not found on Pulse's public pages as of September 2026.",
    },
    {
      question: "Which tool is better for agencies and service businesses?",
      answer:
        "Pulse markets to agencies and service businesses that want simple cash flow habits. Zensus targets businesses with variable revenue, annual contracts, and payroll timing risk who need live data and alerts.",
    },
  ],
  methodology: "Prices checked December 2026.",
  reviewed: "2026-12-10",
};

/**
 * Zensus vs Cash Flow Frog. Every Cash Flow Frog fact was read from
 * cashflowfrog.com on 5 October 2026 and is quoted, with its URL, in
 * docs/comparison-substantiation-2026-10-05-cash-flow-frog.md. The monthly
 * prices were read in a browser with the Monthly tab selected: the pricing
 * page opens on Yearly, so a plain fetch shows yearly prices only.
 *
 * Cash Flow Frog is cheaper than Zensus at four of its five revenue tiers and
 * connects to more accounting systems. The page has to say so plainly.
 */
export const CASH_FLOW_FROG_COMPARE: ComparePageConfig = {
  slug: "zensus-vs-cash-flow-frog",
  related: [
    {
      to: "/quickbooks-cash-flow-forecasting",
      label: "QuickBooks cash flow forecasting",
      why: "how Zensus reads QuickBooks Online and adds your bank and HubSpot.",
    },
    {
      to: "/integrations/hubspot",
      label: "HubSpot subscriptions in the forecast",
      why: "the CRM connection this comparison turns on.",
    },
    {
      to: "/blog/what-is-cash-flow-forecasting",
      label: "What is cash flow forecasting?",
      why: "the methods and time horizons behind both tools.",
    },
    {
      to: "/security",
      label: "How Zensus handles your financial data",
      why: "what is stored, what is never stored, and how it is protected.",
    },
  ],
  competitorName: "Cash Flow Frog",
  competitorSite: "https://cashflowfrog.com",
  competitorPricingUrl: "https://cashflowfrog.com/pricing/",
  pageTitle: "Zensus vs Cash Flow Frog",
  metaTitle: "Zensus vs Cash Flow Frog: Pricing and Features (2026)",
  metaDescription:
    "Zensus vs Cash Flow Frog, compared from each vendor's own pages: price by revenue tier, free trial, accounting and HubSpot connections, scenarios, and alerts.",
  ogSubtitle:
    "Price by revenue tier, accounting and HubSpot connections, scenarios, and alerts, from each vendor's own pages.",
  lead:
    "Cash Flow Frog and Zensus both forecast cash from connected accounting and bank data. Cash Flow Frog costs less at most company sizes, connects to more accounting systems, and consolidates multiple entities and currencies. Zensus connects to HubSpot directly, has a plain-English cash flow agent built in, and sends Slack alerts, at one flat price.",
  competitorBestFor:
    "Cash Flow Frog is a strong fit if price matters most, if your books are in Xero, Sage Intacct, Odoo, Zoho Books, FreshBooks, or QuickBooks Desktop, if you need several entities or currencies in one view, or if you are an accountant managing forecasts for clients. Its Pro Plan starts at $69 a month for companies with up to $1M in revenue.",
  zensusBestFor:
    "Zensus is a stronger fit if you run on QuickBooks Online and bill through HubSpot, want subscriptions placed on their real billing dates without a Zapier step, want to ask what-if questions inside the product, and want a Slack alert when your projection drops below a cash floor you set.",
  competitorStrengths: [
    "Lower price at most sizes: $69/mo up to $1M in revenue, $89/mo to $5M, $129/mo to $10M, and $179/mo to $20M on monthly billing, with lower yearly rates",
    "Seven accounting systems: QuickBooks Online, QuickBooks Desktop, Xero, Sage Intacct, Odoo, Zoho Books, and FreshBooks, plus Excel or CSV import",
    "14-day free trial with no credit card, and a 30-day money-back guarantee",
    "Unlimited entities consolidated into one cash view, with native multi-currency",
    "Up to 10 users on every tier, and a separate plan for accountants priced by number of client companies",
    "A connector that lets Claude, ChatGPT, Copilot, or Gemini read and change the forecast, included in the plan",
    "ISO 27001 certification, stated on its own pages",
  ],
  zensusStrengths: [
    "Direct HubSpot connection for invoices and subscriptions, with no Zapier step",
    "Subscriptions placed on their own billing dates, so an annual contract is one payment, not twelve",
    "A plain-English cash flow agent built into the product, with nothing external to connect",
    "Slack alerts when your 30-day projection crosses your cash floor",
    "One flat price at any revenue: $199/mo",
  ],
  pricingSummary: {
    competitor:
      "Cash Flow Frog has one Pro Plan, priced by your annual revenue. On monthly billing it is $69 a month up to $1M in revenue, $89 from $1M to $5M, $129 from $5M to $10M, $179 from $10M to $20M, and $249 above $20M. Yearly billing lists at $55 a month for the first tier, and the page also showed an \"Early bird\" yearly rate of $33 a month when it was read. Every tier lists forecasting up to 36 months, scenario planning, and up to 10 users. The trial is 14 days with no credit card. Prices in USD, as of 5 October 2026.",
    zensus:
      "Zensus Pro is $199 per month, billed monthly, cancel anytime, at any revenue. It includes Plaid, QuickBooks, HubSpot, Slack, the cash flow agent, and unlimited scenarios. Free access when you connect a bank or QuickBooks: 45 days or 40 messages, whichever comes first, with no card to start.",
  },
  tableRows: [
    {
      label: "Price, up to $1M revenue (USD)",
      competitor: "$69/mo on monthly billing; $55/mo billed yearly, with a $33/mo \"Early bird\" yearly rate shown",
      zensus: "$199/mo",
    },
    {
      label: "Price, above $20M revenue (USD)",
      competitor: "$249/mo on monthly billing; $199/mo billed yearly, with a $119/mo \"Early bird\" yearly rate shown",
      zensus: "$199/mo",
    },
    {
      label: "Free trial",
      competitor: "14 days; no credit card",
      zensus: "Free access: 45 days or 40 messages, whichever comes first, after you connect a bank or QuickBooks; no card to start",
    },
    {
      label: "Accounting systems",
      competitor: "QuickBooks Online, QuickBooks Desktop, Xero, Sage Intacct, Odoo, Zoho Books, FreshBooks",
      zensus: "QuickBooks Online",
    },
    {
      label: "Bank feed",
      competitor: "Plaid, for banks in the US and Canada",
      zensus: "Plaid",
    },
    {
      label: "HubSpot",
      competitor: "No CRM connection, per its own pages; deals can be pushed in through Zapier",
      zensus: "Direct connection: invoices and subscriptions (not deals)",
    },
    {
      label: "Spreadsheet import",
      competitor: "Excel or CSV import",
      zensus: "No",
    },
    {
      label: "Forecast horizon and views",
      competitor: "Up to 36 months; daily, weekly, monthly, quarterly",
      zensus: "36 months by default; monthly, weekly, daily, and a 13-week view",
    },
    {
      label: "Scenarios",
      competitor: "Built by hand from a copy of the base forecast; plain-English scenarios through an external assistant",
      zensus: "Plain-English cash flow agent, built in",
    },
    {
      label: "Multi-currency",
      competitor: "Native, with consolidated conversion across entities",
      zensus: "One currency per forecast; no conversion",
    },
    {
      label: "Cash alerts",
      competitor: "Threshold alerts not found on Cash Flow Frog's public pages; scheduled report delivery is offered",
      zensus: "Slack alert when the 30-day projection crosses your cash floor",
    },
  ],
  faqs: [
    {
      question: "Is Zensus or Cash Flow Frog better for cash flow forecasting?",
      answer:
        "Cash Flow Frog is the better fit if price is the deciding factor, if your books are in Xero, Sage Intacct, Odoo, Zoho Books, FreshBooks, or QuickBooks Desktop, or if you need several entities or currencies in one view. Zensus is the better fit if you run on QuickBooks Online and HubSpot and want subscriptions on their real billing dates, plain-English scenarios inside the product, and Slack alerts.",
    },
    {
      question: "How much does Cash Flow Frog cost compared to Zensus?",
      answer:
        "Cash Flow Frog prices by annual revenue. On monthly billing its Pro Plan is $69 a month up to $1M in revenue, $89 to $5M, $129 to $10M, $179 to $20M, and $249 above $20M, with lower rates on yearly billing. Zensus Pro is $199 a month at any revenue. Cash Flow Frog is cheaper at every tier below $20M. Prices as of 5 October 2026.",
    },
    {
      question: "Does Cash Flow Frog connect to HubSpot?",
      answer:
        "Cash Flow Frog's own pages say it has no CRM connection, and describe pushing expected deal closings from HubSpot or Salesforce into a forecast through Zapier. Zensus connects to HubSpot directly and reads invoices and subscriptions. It does not read deals.",
    },
    {
      question: "Can I ask Cash Flow Frog or Zensus a what-if question in plain English?",
      answer:
        "With Cash Flow Frog you connect an external assistant: it publishes a connector for Claude, ChatGPT, Copilot, and Gemini that can read and change the forecast, included in its plan. Inside the product, a scenario is built by hand from a copy of the base forecast. Zensus has a plain-English cash flow agent built in.",
    },
    {
      question: "Does Cash Flow Frog or Zensus send cash alerts?",
      answer:
        "Threshold, Slack, or email cash alerts were not found on Cash Flow Frog's public pages as of 5 October 2026; it offers scheduled report delivery. Zensus posts a Slack alert when your 30-day projection drops below the cash floor you set.",
    },
    {
      question: "Which one works with Xero?",
      answer:
        "Cash Flow Frog. It lists Xero among seven accounting systems it connects to. Zensus connects to QuickBooks Online only.",
    },
  ],
  methodology:
    "Based on each vendor's own public pages, read on 5 October 2026.",
  reviewed: "2026-10-05",
};

/** One row of the Float alternatives page. Every competitor fact is sourced in
 * docs/comparison-substantiation-2026-09-21.md; re-verify with the quarterly
 * review. "Not found" means not on the vendor's public pages, never a claim
 * that the capability does not exist. */
export interface AlternativeEntry {
  id: string;
  name: string;
  site: string;
  sourceUrl: string;
  isZensus?: boolean;
  isReference?: boolean;
  price: string;
  trial: string;
  accounting: string;
  bankFeed: string;
  crm: string;
  bestFor: string;
  summary: string;
  differs: string[];
  tradeoffs: string[];
}

export interface AlternativesPageConfig {
  slug: string;
  pageTitle: string;
  metaTitle: string;
  metaDescription: string;
  lead: string;
  disclosure: string;
  whyIntro: string;
  whyLeave: string[];
  stayIntro: string;
  whenStay: string[];
  tableIntro: string;
  /** The table's reference row; not one of the alternatives. */
  float: AlternativeEntry;
  entries: AlternativeEntry[];
  howToChoose: { situation: string; pick: string }[];
  faqs: FaqItem[];
  /** Caption sentence for when the vendor prices were read. Falls back to
   *  COMPARE_METHODOLOGY. */
  methodology?: string;
  /** ISO date for the WebPage markup's lastReviewed, paired with `methodology`. */
  reviewed?: string;
}

export const FLOAT_ALTERNATIVES: AlternativesPageConfig = {
  slug: "float-alternatives",
  pageTitle: "Float alternatives for cash flow forecasting",
  metaTitle: "Best Float Alternatives (2026): 5 Cash Flow Apps Compared",
  metaDescription:
    "Comparing 5 Float alternatives for cash flow forecasting: Pulse, Cash Flow Frog, Futrli, Helm and Zensus, by price, bank feed, CRM sync and free trial.",
  lead:
    "The right Float alternative depends on why you are leaving Float: the price, the missing direct bank feed, revenue that starts in a CRM, or wanting a simpler tool.",
  methodology:
    "Prices checked December 2026 against each vendor's public pricing page (Helm: September 2026).",
  reviewed: "2026-12-10",
  disclosure:
    "Zensus publishes this page and is one of the tools on it. Every fact about another product comes from that vendor's own public pages as of September 2026, with a link to the source, and each tool's trade-offs sit next to its strengths, including ours.",
  whyIntro:
    "Float is an established, accounting-connected forecasting product. The usual reasons to look elsewhere come straight from Float's own pages:",
  whyLeave: [
    "No direct bank feed. Float says it \"doesn't connect directly to your bank\"; bank data arrives through Xero or QuickBooks Online, which Float syncs every 24 hours.",
    "Two accounting platforms. \"Currently, Float integrates with Xero and QuickBooks Online.\"",
    "Plans tied to revenue. Essentials ($130/mo, or $105/mo billed annually) is for companies below £2m in revenue; above that, Growth is $265/mo, or $215/mo billed annually.",
    "Forecast length by plan. Essentials forecasts 12 months ahead; 36-month forecasts need Growth or Scale.",
    "No CRM connection on Float's public pages, so HubSpot invoices and subscriptions are not a listed data source.",
    "Built for finance teams. Float describes itself as \"cash visibility for scaling finance teams\", with typical US customers at $5M to $10M in revenue.",
  ],
  stayIntro:
    "Float is still the better fit in several cases, and at the entry level it costs less than Zensus:",
  whenStay: [
    "You run on Xero. Zensus does not connect to Xero; Float does.",
    "You want unlimited users and up to 8 scenarios, including a dedicated new-hire modelling tool, on every plan.",
    "You need multi-entity consolidation: Float's Scale plan covers up to 5 entities.",
    "Price: Float Essentials at $130/mo ($105/mo billed annually) costs less than Zensus Pro at $199/mo.",
  ],
  tableIntro:
    "Listed by the starting price each vendor shows, lowest first, with Float at the top for reference. Billing periods are stated because some vendors quote an annual plan as a monthly price. \"Not found\" means it was not on the vendor's public pages, not that the product lacks it.",
  float: {
    id: "float",
    name: "Float",
    site: "https://floatapp.com",
    sourceUrl: "https://floatapp.com/pricing",
    isReference: true,
    price: "$130/mo, or $105/mo billed annually (Essentials)",
    trial: "14 days, no card",
    accounting: "Xero, QuickBooks Online",
    bankFeed: "No; bank data comes through the accounting platform",
    crm: "Not found",
    bestFor: "",
    summary: "",
    differs: [],
    tradeoffs: [],
  },
  entries: [
    {
      id: "pulse",
      name: "Pulse",
      site: "https://pulseapp.com",
      sourceUrl: "https://pulseapp.com/pricing",
      price: "$29/mo (Basics); QuickBooks sync from $59/mo",
      trial: "30 days; card charged when it ends",
      accounting: "QuickBooks Online, from the $59 plan",
      bankFeed: "Not found",
      crm: "Not found",
      bestFor: "small businesses that want a simple, low-cost cash flow workbook and are happy to enter projections by hand.",
      summary:
        "Pulse is a focused cash flow tool that Pulse says is \"specifically designed for small businesses\". Basics is $29 a month. The $59 Small Business Plan adds QuickBooks Online sync, multiple financial accounts, and invited users, and the $89 plan adds unlimited accounts and currency conversion.",
      differs: [
        "Much lower price: $29/mo to start, against $130/mo for Float Essentials",
        "Daily, weekly, monthly, or yearly views; Float's views are weekly and monthly",
        "Works with any currency, with conversion on the $89 plan",
        "Scenario toggles: switch entries and accounts on and off to test a change",
      ],
      tradeoffs: [
        "QuickBooks Online is the only accounting sync, and it starts on the $59 plan",
        "Projections are largely entered by hand",
        "The 30-day trial charges the card used at signup when it ends",
        "Bank feed, CRM, and alerts not found on Pulse's pages",
      ],
    },
    {
      id: "futrli",
      name: "Futrli",
      site: "https://www.futrli.com",
      sourceUrl: "https://www.futrli.com/pricing",
      price: "$40/mo excl. VAT (Single plan, 1 to 5 licenses)",
      trial: "14 days, no card",
      accounting: "Xero, QuickBooks Online, Sage; Excel",
      bankFeed: "Not found",
      crm: "Not found",
      bestFor: "sole traders, small businesses, and accounting practices that want daily forecasts and 3-way forecasting.",
      summary:
        "Futrli is a forecasting tool with plans for businesses and for accountants, priced by the number of licenses. The Single plan, for 1 to 5 licenses and aimed at sole traders, is $40 a month excluding VAT. Every plan includes unlimited users, daily cash flow forecasting, budgets and scenario modelling, and 3-way forecasting.",
      differs: [
        "Daily cash flow forecasting; Float's views are weekly and monthly",
        "3-way forecasting: profit and loss, balance sheet, and cash flow together",
        "Sage and Excel alongside Xero and QuickBooks Online",
        "Plans for accounting practices, priced by license count",
      ],
      tradeoffs: [
        "Prices are set by region; the page shows each visitor a local price",
        "The next plan up is $250/mo for 6 to 18 licenses, sized for practices",
        "Direct bank feed, CRM, and cash alerts not found on its pages",
      ],
    },
    {
      id: "helm",
      name: "Helm",
      site: "https://takethehelm.app",
      sourceUrl: "https://takethehelm.app/pricing/",
      price: "$50/mo for the first connected business (currency not stated)",
      trial: "14 days; card terms not stated",
      accounting: "Xero, QuickBooks Online, Sage Accounting",
      bankFeed: "Not found",
      crm: "Not found",
      bestFor: "small businesses and the advisors who manage cash for several clients, priced per connected business.",
      summary:
        "Helm is a cash flow forecasting tool priced per connected business: the first connection costs $50 a month, and the pricing page does not state the currency. It syncs with Xero, QuickBooks Online, and Sage Accounting, and builds 12-month forecasts with unlimited scenarios and unlimited users.",
      differs: [
        "Sage Accounting sync, alongside Xero and QuickBooks Online",
        "Unlimited scenarios, against Float's 8",
        "Priced per connected business, for advisors managing several clients",
      ],
      tradeoffs: [
        "12-month forecasts, against up to 36 months on Float Growth and Scale",
        "The pricing page does not state a currency",
        "Direct bank feed, CRM, and cash alerts not found on its pages",
      ],
    },
    {
      id: "cash-flow-frog",
      name: "Cash Flow Frog",
      site: "https://cashflowfrog.com",
      sourceUrl: "https://cashflowfrog.com/pricing/",
      price: "$69/mo, or $55/mo billed yearly (up to $1M revenue; rises with revenue)",
      trial: "14 days, no card; 30-day money-back guarantee",
      accounting: "QuickBooks Online and Desktop, Xero, Sage Intacct, Odoo, Zoho Books, FreshBooks",
      bankFeed: "Yes, via Plaid",
      crm: "No; vendor says no CRM connection",
      bestFor: "small and mid-sized businesses, and the accountants and bookkeepers who advise them, that want a direct bank feed and a low entry price.",
      summary:
        "Cash Flow Frog is a cash flow forecasting tool with one Pro plan whose price \"is set automatically based on your annual revenue\", from $69 a month on monthly billing, or $55 a month billed yearly, for companies with up to $1M in revenue. It connects to more accounting platforms than any other tool here and reads bank deposits and withdrawals directly through Plaid.",
      differs: [
        "Direct bank feed through Plaid, which Float does not have",
        "Seven accounting platforms, including QuickBooks Desktop, against Float's two",
        "Daily, weekly, monthly, and quarterly views, up to 36 months rolling",
        "An MCP server connects the forecast to Claude, ChatGPT, Copilot, Gemini, and other assistants",
      ],
      tradeoffs: [
        "Price rises with your revenue band",
        "No CRM connection; HubSpot appears only as a Zapier pairing",
        "Scenario questions go through an external AI assistant, not a built-in one",
        "Slack or email cash alerts not found on its pages",
      ],
    },
    {
      id: "zensus",
      name: "Zensus",
      site: "",
      sourceUrl: "/pricing",
      isZensus: true,
      price: "$199/mo, billed monthly (Zensus Pro)",
      trial: "Free access: 45 days or 40 messages, whichever comes first, after you connect a bank or QuickBooks; no card to start",
      accounting: "QuickBooks",
      bankFeed: "Yes, via Plaid",
      crm: "HubSpot subscriptions",
      bestFor: "businesses with variable revenue, such as annual and quarterly contracts or late-paying clients, that run on QuickBooks and HubSpot and want a live bank feed.",
      summary:
        "Zensus connects bank accounts through Plaid, QuickBooks, and HubSpot, and projects cash from when money actually lands, including annual and quarterly contracts synced from HubSpot. You ask scenario questions in plain English, and Slack alerts fire when the 30-day projection crosses a cash floor you set. Zensus Pro is $199 a month with every integration included.",
      differs: [
        "Live bank feed through Plaid, not only accounting data",
        "HubSpot subscription sync, so contract renewals land in the month the cash arrives",
        "Plain-English scenario questions built in",
        "Slack alerts when the 30-day projection crosses your cash floor",
        "One flat price that does not rise with your revenue",
      ],
      tradeoffs: [
        "Costs more than Float Essentials ($130/mo), though less than Float Growth ($265/mo)",
        "No Xero connection",
        "One company per account, with no multi-entity consolidation",
      ],
    },
  ],
  howToChoose: [
    {
      situation: "The lowest price",
      pick: "Pulse at $29/mo, then Futrli at $40/mo excluding VAT.",
    },
    {
      situation: "A direct bank feed",
      pick: "Cash Flow Frog or Zensus, which both connect banks through Plaid.",
    },
    {
      situation: "Revenue that starts in HubSpot",
      pick: "Zensus, which syncs HubSpot subscriptions natively.",
    },
    {
      situation: "Xero",
      pick: "Cash Flow Frog, Futrli, or Helm, or stay on Float. Zensus does not connect to Xero.",
    },
    {
      situation: "Daily forecasts",
      pick: "Pulse, Cash Flow Frog, and Futrli all show daily views, and Zensus has a daily drill-down. Float's views are weekly and monthly.",
    },
    {
      situation: "An accountant managing several clients",
      pick: "Futrli's practice plans, Helm's per-business pricing, or Cash Flow Frog, which is built for accountants and bookkeepers as well as businesses.",
    },
    {
      situation: "Several entities",
      pick: "Float's Scale plan, which consolidates up to 5 entities.",
    },
    {
      situation: "Cash alerts in Slack",
      pick: "Zensus, which sends a Slack alert when the 30-day projection crosses a cash floor you set.",
    },
  ],
  faqs: [
    {
      question: "What is the best alternative to Float?",
      answer:
        "It depends on why you are leaving. Cash Flow Frog and Zensus add a direct bank feed through Plaid, which Float does not have. Pulse is the lowest-cost option at $29 a month. Futrli adds daily and 3-way forecasting, and Helm prices per connected business for advisors. Zensus is built around HubSpot contract timing and Slack alerts. If you need multi-entity consolidation, Float's Scale plan may still fit best.",
    },
    {
      question: "Is there a cheaper alternative to Float?",
      answer:
        "Yes. Pulse starts at $29 a month, Futrli at $40 a month excluding VAT, Helm at $50 a month for the first connected business, in a currency its page does not state, and Cash Flow Frog at $69 a month on monthly billing for companies with up to $1M in revenue. All four start below Float Essentials at $130 a month. Zensus does not: Zensus Pro is $199 a month, more than Float Essentials but less than Float Growth at $265.",
    },
    {
      question: "Which Float alternatives connect directly to a bank?",
      answer:
        "Cash Flow Frog and Zensus both connect bank accounts through Plaid. Float says it does not connect directly to your bank; it takes bank data from Xero or QuickBooks Online and syncs every 24 hours.",
    },
    {
      question: "Which Float alternatives work with HubSpot?",
      answer:
        "Zensus syncs HubSpot subscriptions natively, so contract renewals land in the month the cash arrives. Cash Flow Frog says it has no CRM connection and lists HubSpot only as a Zapier pairing. A HubSpot connection was not found on the public pages of Float, Pulse, Futrli, or Helm as of September 2026.",
    },
    {
      question: "Do Float alternatives have free trials?",
      answer:
        "Yes, all of them. Float, Cash Flow Frog, and Futrli offer 14 days with no credit card, and Cash Flow Frog adds a 30-day money-back guarantee. Helm offers 14 days; its page does not say whether a card is needed. Pulse offers 30 days and charges the card used at signup when the trial ends. Zensus gives free access when you connect a bank or QuickBooks: 45 days or 40 messages, whichever comes first, with no card to start.",
    },
  ],
};

/** Every comparison page, for the "More comparisons" links on each one. */
export const COMPARE_LINKS: { to: string; label: string }[] = [
  { to: "/compare/zensus-vs-float", label: "Zensus vs Float" },
  { to: "/compare/zensus-vs-pulse", label: "Zensus vs Pulse" },
  { to: "/compare/zensus-vs-cash-flow-frog", label: "Zensus vs Cash Flow Frog" },
  { to: "/compare/float-alternatives", label: "Float alternatives" },
];

export const COMPARE_PAGES: Record<string, ComparePageConfig> = {
  "zensus-vs-float": FLOAT_COMPARE,
  "zensus-vs-pulse": PULSE_COMPARE,
  "zensus-vs-cash-flow-frog": CASH_FLOW_FROG_COMPARE,
};

export const COMPARE_SLUGS = Object.keys(COMPARE_PAGES);
