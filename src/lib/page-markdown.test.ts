import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { markdownPath } from "../../scripts/page-markdown.mjs";

// Markdown twins of the prerendered pages (scripts/page-markdown.mjs) and the
// Markdown 404 (api/markdown-404.ts). The routing for both lives in
// vercel.json, where a slip is silent until an agent hits it in production.
const vercel = JSON.parse(readFileSync(fileURLToPath(new URL("../../vercel.json", import.meta.url)), "utf-8"));

describe("Markdown twins", () => {
  it("map each route to one .md file beside it", () => {
    expect(markdownPath("/")).toBe("/index.md");
    expect(markdownPath("/pricing")).toBe("/pricing.md");
    expect(markdownPath("/blog/retained-cash-flow")).toBe("/blog/retained-cash-flow.md");
    expect(markdownPath("/integrations/")).toBe("/integrations.md");
  });

  it("are served as Markdown and kept out of the search index", () => {
    const rule = vercel.headers.find((h: { source: string }) => h.source === "/(.*)\\.md");
    const headers = Object.fromEntries(rule.headers.map((h: { key: string; value: string }) => [h.key, h.value]));
    expect(headers["Content-Type"]).toBe("text/markdown; charset=utf-8");
    // The HTML page is the one to rank; the twin repeats it word for word.
    expect(headers["X-Robots-Tag"]).toBe("noindex");
  });

  it("are advertised from the homepage Link header", () => {
    const rule = vercel.headers.find((h: { source: string }) => h.source === "/");
    const link = rule.headers.find((h: { key: string }) => h.key === "Link").value;
    expect(link).toContain('</index.md>; rel="alternate"; type="text/markdown"');
  });
});

describe("Markdown 404 rewrite", () => {
  it("sends only Markdown requests to the handler, as the last rewrite", () => {
    const last = vercel.rewrites[vercel.rewrites.length - 1];
    expect(last.destination).toBe("/api/markdown-404?path=:path*");
    // Vercel applies rewrites after the filesystem, so this catches only
    // paths with no file: real pages keep serving their HTML.
    expect(last.source).toBe("/:path*");
    expect(last.has).toEqual([{ type: "header", key: "accept", value: "(.*)text/markdown(.*)" }]);
  });
});
