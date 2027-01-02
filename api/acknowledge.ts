import type { VercelRequest, VercelResponse } from "./_lib/vercel.js";
import { SESClient } from "@aws-sdk/client-ses";
import { validateInput } from "./_lib/validate.js";
import { verifyTurnstile } from "./_lib/turnstile.js";
import { sendAck } from "./_lib/email.js";
import { isAllowedOrigin } from "./_lib/site.js";
import { checkToolRateLimit } from "./_lib/tool-rate-limit.js";

// Fixed on purpose. Nobody proves they own the address they type, so nothing
// the sender writes may reach this email. An AI sentence about their message
// was used here until January 2027.
const INTRO =
  "Thanks for reaching out to Zensus. We've received your message and a member of our team will get back to you soon.";

export const config = { maxDuration: 15 };

const REQUIRED_ENV = [
  "SES_FROM", "SES_REGION", "TURNSTILE_SECRET_KEY",
  "ACK_AWS_ACCESS_KEY_ID", "ACK_AWS_SECRET_ACCESS_KEY",
];

// Dedicated, distinctly-named credentials for this function's IAM user. We pass
// them explicitly (rather than letting the SDK read the conventional
// AWS_ACCESS_KEY_ID/AWS_SECRET_ACCESS_KEY from the default chain) so this
// function can never pick up ambient AWS credentials meant for other systems.
function ackCredentials() {
  return {
    accessKeyId: process.env.ACK_AWS_ACCESS_KEY_ID as string,
    secretAccessKey: process.env.ACK_AWS_SECRET_ACCESS_KEY as string,
  };
}

function log(stage: string, outcome: string, errorName?: string) {
  console.log(JSON.stringify({ fn: "acknowledge", stage, outcome, error_name: errorName }));
}

function originAllowed(req: VercelRequest): boolean {
  return isAllowedOrigin(req.headers.origin as string | undefined);
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "method_not_allowed" });

  const missing = REQUIRED_ENV.filter((k) => !process.env[k]);
  if (missing.length) {
    console.log(JSON.stringify({ fn: "acknowledge", stage: "config", outcome: "missing_env", missing_keys: missing.join(",") }));
    return res.status(500).json({ error: "server_misconfigured" });
  }

  if (!originAllowed(req)) {
    log("origin", "rejected");
    return res.status(403).json({ error: "forbidden" });
  }

  const bodyObj = (req.body ?? {}) as Record<string, unknown>;
  const token = typeof bodyObj.turnstileToken === "string" ? bodyObj.turnstileToken : "";

  const v = validateInput(bodyObj);
  // `=== false`, not `!v.ok`: Vercel typechecks this function against the root
  // tsconfig.json, where strictNullChecks is off, and there `!v.ok` does not
  // narrow the union, so reading v.error logs TS2339 in every production build.
  if (v.ok === false) {
    log("validate", "rejected", v.error);
    return res.status(400).json({ error: "invalid_input" });
  }
  log("validate", "ok");

  if (!token) {
    log("turnstile", "missing_token");
    return res.status(403).json({ error: "turnstile_required" });
  }
  try {
    const ok = await verifyTurnstile(
      token,
      process.env.TURNSTILE_SECRET_KEY as string,
      (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim(),
    );
    if (!ok) {
      log("turnstile", "invalid");
      return res.status(403).json({ error: "turnstile_failed" });
    }
  } catch (err) {
    log("turnstile", "unreachable", (err as Error).name);
    return res.status(503).json({ error: "turnstile_unavailable" });
  }
  log("turnstile", "ok");

  const clientIp = (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ?? "unknown";
  const rate = checkToolRateLimit(clientIp, v.data.email.toLowerCase());
  if (!rate.allowed) {
    log("rate_limit", "rejected", rate.reason);
    return res.status(429).json({ error: "rate_limit" });
  }

  try {
    const sesClient = new SESClient({
      region: process.env.SES_REGION,
      credentials: ackCredentials(),
    });
    const result = await sendAck(
      { to: v.data.email, name: v.data.name, intro: INTRO },
      { client: sesClient, from: process.env.SES_FROM as string, dryRun: process.env.ACK_DRY_RUN === "true" },
    );
    log("ses", result.dryRun ? "dry_run" : "sent");
    return res.status(200).json({ ok: true, dryRun: result.dryRun });
  } catch (err) {
    log("ses", "failed", (err as Error).name);
    return res.status(502).json({ error: "send_failed" });
  }
}
