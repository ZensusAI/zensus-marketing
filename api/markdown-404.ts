import type { VercelRequest, VercelResponse } from "./_lib/vercel.js";
import { SITE_URL } from "./_lib/site.js";

/**
 * The 404 page in Markdown, for a client that asks for Markdown
 * (Accept: text/markdown) at a path that does not exist. vercel.json routes
 * such requests here with a catch-all rewrite, which Vercel only applies when
 * no file matched, so real pages and browsers (which never ask for Markdown)
 * are untouched and still get the HTML 404.
 *
 * The status stays 404: the body only says where to go instead.
 */
export function notFoundMarkdown(rawPath: unknown): string {
  const first = Array.isArray(rawPath) ? rawPath[0] : rawPath;
  // The path is echoed back inside a code span, so drop anything that could
  // break out of it or start a new line, and cap the length.
  const path = `/${String(first ?? "").replace(/^\/+/, "")}`
    .replace(/[`\r\n<>]/g, "")
    .slice(0, 200);
  return [
    "# Page not found",
    "",
    `There is no page at \`${path}\` on Zensus. It may have moved, or the link may have a typo.`,
    "",
    "Every page on this site has a Markdown version at the same address with `.md` on the end. To find the page you wanted:",
    "",
    `- [Home page](${SITE_URL}/index.md)`,
    `- [Site map](${SITE_URL}/sitemap.md), every page on the site with a one-line summary`,
    `- [llms.txt](${SITE_URL}/llms.txt), a plain-text summary of Zensus and its pages`,
    `- [sitemap.xml](${SITE_URL}/sitemap.xml), the machine-readable list of URLs`,
    "",
  ].join("\n");
}

export default function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Content-Type", "text/markdown; charset=utf-8");
  res.setHeader("Vary", "Accept");
  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=3600");
  res.setHeader("X-Robots-Tag", "noindex");
  res.status(404).send(notFoundMarkdown(req.query.path));
}
