import type { FaqItem } from "@/lib/structured-data";

/**
 * Every line of /security (handoff 17-security). Each fact was checked against
 * the app code, production settings and live headers on 20 December 2026, so a change here is a
 * change to a public security claim: confirm it in production first.
 */

export const LAST_REVIEWED = "20 December 2026";

export const FACTS: { label: string; value: string; note: string }[] = [
  { label: "Token encryption", value: "AES-256-GCM", note: "AES-256-GCM before storage" },
  { label: "Encryption at rest", value: "On", note: "Your database, its backups and attached documents" },
  { label: "Backups", value: "Twice daily", note: "Point-in-time recovery, plus an encrypted nightly copy kept 90 days" },
  { label: "Database location", value: "Virginia", note: "Database and servers in Virginia, sign-in in Ohio, files in eastern North America" },
];

export const STORE_GROUPS: { title: string; summary: string; items: string[] }[] = [
  {
    title: "From your connections",
    summary: "What Zensus syncs to forecast your cash.",
    items: [
      "Access tokens for each connected provider, and the Bill.com sync token you create, encrypted with AES-256-GCM.",
      "Transactions and balances. We fetch up to 12 months of history and keep transactions while the connection is active.",
      "Invoices, bills, and subscriptions from QuickBooks and HubSpot, if you connect them.",
      "Bills and invoices from Bill.com, including their payment status, if you connect it.",
    ],
  },
  {
    title: "What you add",
    summary: "Entered by you, kept in your account.",
    items: [
      "Expenses and adjustments you enter yourself.",
      "Scenario chat history for your account only.",
      "Up to 30 short facts about your business that the assistant remembers, stored for your account only.",
    ],
  },
  {
    title: "For your account",
    summary: "What runs your forecast and keeps sign-in secure.",
    items: [
      "Derived runway projections and alert state.",
      "Your email address, plus the IP address and browser for two-factor security events, kept for up to a year.",
      "Feedback you send us and your profile image.",
      "Two-factor settings. Your authenticator secret is encrypted with AES-256-GCM, and recovery codes are stored as hashes.",
      "If you add a passkey, only its public key and ID. The private key never leaves your device or password manager, and we store no biometric data.",
    ],
  },
];

export const NEVER_STORES: { item: string; holder: string }[] = [
  { item: "Bank or QuickBooks passwords.", holder: "Plaid and Intuit hold those." },
  { item: "Payment card details.", holder: "Stripe holds those." },
];

export const KEEP_OR_REMOVE = [
  "Disconnecting a bank revokes access and deletes its transactions.",
  "Disconnecting QuickBooks or HubSpot stops syncing and clears the access tokens. The data already synced stays in your account until you ask us to delete it.",
  "Disconnecting Bill.com deletes its credentials and the bills and invoices it synced. Disconnecting does not revoke the sync token, so delete it in BILL too.",
  "To delete your account or export your data, contact support.",
];

export type ComplianceStatus = "Active" | "Completed" | "Not yet";

export const COMPLIANCE: { area: string; detail: string; status: ComplianceStatus }[] = [
  {
    area: "Encryption",
    detail: "AES-256-GCM for tokens, encryption at rest for the database, backups and attached documents, TLS in transit",
    status: "Active",
  },
  { area: "Hosting", detail: "Google Cloud and PlanetScale (on AWS) in Virginia, Supabase sign-in in Ohio, Cloudflare for the app and stored files", status: "Active" },
  { area: "Backups", detail: "Encrypted backups twice daily with point-in-time recovery, plus a nightly encrypted copy kept 90 days", status: "Active" },
  { area: "Data isolation", detail: "Per-user, enforced by the application", status: "Active" },
  { area: "AI training", detail: "None on your data", status: "Active" },
  { area: "HTTP headers", detail: "HSTS, enforced CSP, X-Frame-Options and frame-ancestors on our website, app and API", status: "Active" },
  {
    area: "Two-factor authentication",
    detail: "Required with a bank connected, with an authenticator app or a passkey",
    status: "Active",
  },
  { area: "Internal access", detail: "MFA required by written policy, access reviewed every quarter", status: "Active" },
  { area: "Audit logging", detail: "Google Cloud audit logs kept 400 days, AWS CloudTrail in every region kept one year", status: "Active" },
  {
    area: "Plaid security attestations",
    detail: "All completed, 11 November 2026",
    status: "Completed",
  },
  { area: "SOC 2", detail: "Not certified", status: "Not yet" },
];

export const FAQS: FaqItem[] = [
  {
    question: "Is my financial data safe with Zensus?",
    answer:
      "Your database, its backups and the documents you attach are encrypted at rest. Integration tokens are also encrypted with AES-256-GCM, and data moves over TLS. Every request is tied to your signed-in user, and your data is filtered by that user.",
  },
  {
    question: "Does Zensus support two-factor authentication?",
    answer:
      "Yes. You can use an authenticator app or a passkey, and you get 10 single-use recovery codes. Two-factor authentication is required to connect or reconnect a bank and while a bank is connected, and it cannot be turned off until you disconnect the bank. Without a bank connected it is optional. We email you when these settings change.",
  },
  {
    question: "Does Zensus store my bank password?",
    answer:
      "No. You connect through OAuth or Plaid, and Plaid and Intuit hold those credentials. Zensus only ever receives scoped tokens, never your bank or QuickBooks password. For Bill.com, you create a sync token in BILL, and Zensus stores it encrypted with AES-256-GCM.",
  },
  {
    question: "Can Zensus move my money?",
    answer: "No. Zensus reads your financial data. It never writes to your bank, QuickBooks, HubSpot, or Bill.com.",
  },
  {
    question: "Does Zensus use my data to train AI?",
    answer:
      "No. Your data never trains a model of ours or our providers'. Scenarios in Zensus run on Claude models hosted on AWS Bedrock in our AWS account, and Anthropic does not access the data we send to Bedrock. If you choose to connect your own Claude or ChatGPT account, what it receives is covered by your agreement with Anthropic or OpenAI and your settings there.",
  },
  {
    question: "Where is my financial data stored?",
    answer:
      "Your database runs on PlanetScale in AWS us-east-1 (Virginia), and the servers that process your data run on Google Cloud in Virginia. Sign-in identities are held by Supabase on AWS in Ohio. Documents you attach and our encrypted nightly backups are stored with Cloudflare in eastern North America.",
  },
  {
    question: "What happens when I disconnect a bank?",
    answer: "Zensus revokes its access and deletes that bank's transactions.",
  },
  {
    question: "Can Zensus staff see my data?",
    answer:
      "One named Zensus admin can open your account for support. Each session needs that admin's second factor and a written reason, ends within an hour, and is logged. The admin cannot connect a bank to your account.",
  },
  {
    question: "Is Zensus SOC 2 certified?",
    answer: "Not yet. We would rather tell you exactly where we stand than imply a certification we do not hold.",
  },
];

export type ReviewerGroup = {
  title: string;
  intro?: string;
  /** Exact values, set in Geist Mono. */
  mono?: boolean;
  rows: [string, string][];
};

export const REVIEWER_GROUPS: ReviewerGroup[] = [
  {
    title: "Controls at a glance",
    mono: true,
    rows: [
      ["Token encryption", "AES-256-GCM before storage"],
      ["Encryption at rest", "Database, backups and attached documents"],
      ["Encryption in transit", "TLS, required by the database"],
      ["Connections", "OAuth, Plaid Link, and a Bill.com sync token you create. Providers hold your logins"],
      ["Sign-in", "Google or an emailed link, then your second factor if it is on"],
      ["Email sign-in", "Protected by a CAPTCHA (Cloudflare Turnstile)"],
      ["Two-factor authentication", "Required with a bank connected. Authenticator app or passkey"],
      ["Recovery codes", "10 single-use codes, stored as hashes"],
      ["Account isolation", "Every request tied to your signed-in user"],
      ["Staff access", "One named admin, second factor and written reason, under an hour, logged"],
      ["Internal MFA", "Required by our access policy, enforced on Google Workspace, GitHub and Cloudflare"],
      ["Audit logging", "Google Cloud audit logs kept 400 days, AWS CloudTrail kept one year"],
      ["No AI training", "Your data never trains a model of ours or our providers'"],
      ["Data location", "Database and servers in Virginia, sign-in in Ohio, files in eastern North America"],
      ["Backups", "Twice daily with point-in-time recovery, plus a nightly encrypted copy kept 90 days"],
      ["Security headers", "HSTS, enforced CSP and clickjacking protection on our website, app and API"],
    ],
  },
  {
    title: "How your data flows",
    intro:
      "You connect through OAuth or Plaid, or with a sync token you create in BILL. Your logins stay with the provider. Zensus holds only scoped tokens, and stores what it needs to compute your runway.",
    rows: [
      [
        "1. Your banks, QuickBooks, HubSpot, Bill.com",
        "You authorize access through OAuth or Plaid. For Bill.com, you create a sync token in BILL.",
      ],
      ["2. Scoped tokens", "Each provider holds the credentials. Zensus encrypts every token with AES-256-GCM."],
      ["3. Zensus reads what it needs", "Enough to project your runway. Zensus never writes to your bank, books, CRM or Bill.com."],
      ["4. Encrypted at rest", "Your database and its backups in Virginia, and attached documents with Cloudflare."],
      [
        "Slack",
        "If you connect Slack, Zensus posts your cash alerts to the channel you choose. Slack is used only for alerts and their buttons.",
      ],
    ],
  },
  {
    title: "How your data is protected",
    rows: [
      [
        "Two-factor authentication",
        "Two-factor authentication is required to connect or reconnect a bank and while a bank is connected. Otherwise it is optional. You can use an authenticator app or a passkey, and you get 10 single-use recovery codes, stored as hashes. Since 11 November 2026, an account with a bank connected and no two-factor can only set it up, disconnect the bank, or manage billing. Two-factor cannot be turned off while a bank is connected. Repeated wrong codes lock the attempt, and we email you when these settings change. Turning it on or off also signs out your other sessions.",
      ],
      [
        "Passkeys",
        "If you add a passkey, Zensus stores only its public key and ID. The private key never leaves your device or password manager. Zensus stores no biometric data.",
      ],
      [
        "Sign-in",
        "You sign in with Google or an emailed link, then your second factor if it is on. Email sign-in is protected by a CAPTCHA (Cloudflare Turnstile).",
      ],
      [
        "Encryption at rest",
        "Your database and its backups are encrypted at rest, and so are the documents you attach. Integration tokens are also encrypted with AES-256-GCM before storage.",
      ],
      [
        "Backups and recovery",
        "The database is backed up twice a day, with point-in-time recovery back to the oldest backup, and runs with two standby copies in AWS us-east-1. We also keep our own encrypted nightly copy for 90 days, locked against deletion for the first 30.",
      ],
      ["Database access", "The database accepts encrypted connections only, and its deletion needs two admins."],
      [
        "Data residency",
        "The database runs on PlanetScale in AWS us-east-1 (Virginia), and the servers that process your data run on Google Cloud in Virginia. Sign-in identities are held by Supabase on AWS in Ohio. Documents you attach and our encrypted nightly backups are stored with Cloudflare in eastern North America.",
      ],
      [
        "AI and your data",
        "Your data never trains a model of ours or our providers'. Scenarios in Zensus run on Claude models hosted on AWS Bedrock in our AWS account, and Anthropic does not access the data we send to Bedrock. If you choose to connect your own Claude or ChatGPT account, what it receives is covered by your agreement with Anthropic or OpenAI and your settings there. We keep your chat history in your account so Claude can follow the conversation. The assistant can remember up to 30 short facts about your business, stored for your account only. No data crosses between accounts.",
      ],
      [
        "Staff access",
        "One named Zensus admin can open your account for support. Each session needs that admin's second factor and a written reason, ends within an hour, and is logged. The admin cannot connect a bank to your account, and the admin account itself must have two-factor on.",
      ],
      [
        "Our own access controls",
        "Our access policy requires multi-factor authentication on the internal systems we use, including AWS, Plaid, Stripe, Intuit and HubSpot. It is enforced organization-wide on Google Workspace (staff accounts), GitHub and Cloudflare. Production server access is closed by default and opened only for a single task. We review who has access every quarter under a written access control policy.",
      ],
      [
        "Monitoring",
        "Google Cloud keeps audit logs of administrative activity for 400 days. On AWS, CloudTrail records account activity in every region with tamper-evident log files kept for one year, GuardDuty threat detection is on, and IAM Access Analyzer flags anything shared outside our account. The production server has no ports open to the internet: web traffic reaches it through Cloudflare, and administrative access goes through Google Cloud's identity-aware proxy.",
      ],
      [
        "Connections and webhooks",
        "Incoming webhooks from Plaid, QuickBooks, HubSpot, Slack, and Stripe are signature-checked. OAuth connections are tied to the browser that started them.",
      ],
      [
        "Application safeguards",
        "The product uses a strict cross-origin allowlist, an enforced Content Security Policy, global rate limiting, and validation on every API input. Our website, app and API send HSTS, and a CSP frame-ancestors rule and X-Frame-Options block clickjacking.",
      ],
      [
        "Analytics",
        "Product analytics stay off until you consent. Session replay is blocked in the product app.",
      ],
      [
        "Pipeline security",
        "Every code pull request is scanned for secrets and cannot merge with a finding. We run Semgrep static analysis across the codebase every month. Dependencies are tracked with automated vulnerability alerts, and pull requests that change dependencies are audited for known vulnerabilities.",
      ],
    ],
  },
  {
    title: "What changed",
    intro: "Security updates to the product and this page, newest first.",
    rows: [
      ["11 November 2026", "Two-factor authentication required for every account with a bank connected."],
      ["11 November 2026", "Plaid security attestations completed."],
      ["10 November 2026", "Passkeys added as a second factor."],
      ["10 November 2026", "Bill.com added as a read-only connection."],
      [
        "10 November 2026",
        "Staff access reviewed under a written access control policy, with multi-factor authentication required on internal systems.",
      ],
      ["9 November 2026", "Account activity logging added across every AWS region."],
      ["20 December 2026", "Hosting details updated after our move from AWS to Google Cloud, PlanetScale and Cloudflare."],
      ["November 2026", "Two-factor authentication added, with an authenticator app and recovery codes."],
      ["November 2026", "Session replay blocked in the product app."],
      ["November 2026", "Every claim on this page rechecked against the product and its production settings."],
    ],
  },
];
