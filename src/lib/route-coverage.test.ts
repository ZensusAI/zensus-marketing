// Route coverage invariant.
//
// Four files must agree on the site's URL set, and nothing enforces that at
// build time: src/App.tsx (what React serves), scripts/prerender.mjs
// (what Googlebot and AI crawlers get as static HTML), public/sitemap.xml
// (what crawlers are told exists), and scripts/generate-og.mjs (the social
// card per route). A route added to App.tsx but forgotten in STATIC_ROUTES
// ships as an empty SPA shell to every crawler, which is silent and severe.
//
// Blog posts are derived from src/content/blog/*.mdx by blog-slugs.mjs, and
// blog topic pages from scripts/blog-topics.mjs (kept equal to BLOG_TOPICS by
// blog-topics.test.ts), so they cannot drift by construction; they are
// asserted here anyway to catch a stale committed sitemap or a script that
// stops reading the list.

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { BLOG_TOPICS } from "./blog";
import { SITE_URL } from "./constants";
import { isPrivateRoute } from "./private-routes";

const repoRoot = fileURLToPath(new URL("../..", import.meta.url));
const read = (...parts: string[]) =>
  readFileSync(join(repoRoot, ...parts), "utf-8");

// Derived rather than written out, so a domain change does not turn this
// invariant into a false failure that invites someone to "fix" it by editing
// the expectation. If the committed sitemap is stale after a domain change,
// this test should fail loudly and be fixed by regenerating the sitemap.
const ORIGIN = SITE_URL;

/**
 * Routes that are served and prerendered but deliberately kept out of search
 * and navigation: no sitemap entry, no social card, no /sitemap page link.
 * /status is the outage page the product app redirects to; it is noindex.
 */
const NOINDEX_ROUTES = ["/status"];

/**
 * Static route paths declared in App.tsx, minus :params, the catch-all
 * and PRIVATE_ROUTES (which private-routes.test.ts checks are absent from every
 * list this file checks they are present in).
 */
function appRoutes(): string[] {
  const source = read("src", "App.tsx");
  return [...source.matchAll(/path="([^"]+)"/g)]
    .map((m) => m[1])
    .filter((p) => p.startsWith("/") && !p.includes(":"))
    .filter((p) => !isPrivateRoute(p))
    .sort();
}

/** The STATIC_ROUTES array literal in the prerender script. */
function prerenderRoutes(): string[] {
  const source = read("scripts", "prerender.mjs");
  const block = source.match(/const STATIC_ROUTES = \[([\s\S]*?)\];/);
  if (!block) throw new Error("STATIC_ROUTES array not found in prerender.mjs");
  return [...block[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]).sort();
}

/** Every <loc> in the committed sitemap, as an origin-relative path. */
function sitemapPaths(): string[] {
  const xml = read("public", "sitemap.xml");
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((m) => m[1].replace(ORIGIN, ""))
    .map((p) => (p === "" ? "/" : p))
    .sort();
}

/** Post slugs on disk, the source of truth blog-slugs.mjs reads. */
function mdxSlugs(): string[] {
  return readdirSync(join(repoRoot, "src", "content", "blog"))
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => f.replace(/\.mdx$/, ""))
    .sort();
}

/** Card slugs in generate-og.mjs, e.g. "tools-runway-calculator". */
function ogCardSlugs(): string[] {
  const source = read("scripts", "generate-og.mjs");
  return [...source.matchAll(/^\s*slug:\s*"([^"]+)"/gm)]
    .map((m) => m[1])
    .sort();
}

/** "/tools/runway-calculator" -> "tools-runway-calculator", "/" -> "home". */
function routeToCardSlug(route: string): string {
  return route === "/" ? "home" : route.slice(1).replace(/\//g, "-");
}

describe("route coverage", () => {
  const allApp = appRoutes();
  const app = allApp.filter((p) => !NOINDEX_ROUTES.includes(p));
  const staticSitemap = sitemapPaths().filter((p) => !p.startsWith("/blog/"));
  const topicPaths = BLOG_TOPICS.map((t) => `/blog/topic/${t.id}`).sort();

  it("declares at least the routes we know shipped", () => {
    // Guards against a regex that silently matches nothing and passes.
    expect(app.length).toBeGreaterThanOrEqual(21);
    expect(mdxSlugs().length).toBeGreaterThanOrEqual(13);
  });

  it("prerenders every static route in App.tsx", () => {
    expect(prerenderRoutes()).toEqual(allApp);
  });

  it("lists every static route in the sitemap", () => {
    expect(staticSitemap).toEqual(app);
  });

  it("lists every blog post in the sitemap", () => {
    const inSitemap = sitemapPaths()
      .filter((p) => p.startsWith("/blog/") && !p.startsWith("/blog/topic/"))
      .map((p) => p.replace("/blog/", ""))
      .sort();
    expect(inSitemap).toEqual(mdxSlugs());
  });

  it("lists every blog topic page in the sitemap", () => {
    expect(sitemapPaths().filter((p) => p.startsWith("/blog/topic/"))).toEqual(topicPaths);
  });

  it("routes, prerenders and cards every blog topic page", () => {
    expect(read("src", "App.tsx")).toContain('path="/blog/topic/:topicId"');
    const prerender = read("scripts", "prerender.mjs");
    expect(prerender).toMatch(/import \{ getTopicRoutes \} from "\.\/blog-topics\.mjs"/);
    expect(prerender).toMatch(/\.\.\.getTopicRoutes\(\)/);
    const og = read("scripts", "generate-og.mjs");
    expect(og).toMatch(/\.\.\.TOPIC_CARDS/);
    expect(read("src", "pages", "BlogTopic.tsx")).toContain("/og/blog-topic-${topic.id}.png");
  });

  it("generates an Open Graph card for every static route", () => {
    expect(ogCardSlugs()).toEqual(app.map(routeToCardSlug).sort());
  });

  // The /sitemap page lists every URL in sitemap.xml on its own
  // (src/pages/Sitemap.test.tsx), but a static route's name and one-liner
  // come from STATIC_PAGES. Without an entry it still appears, under "Other
  // pages" with a name made from its path, so require the copy here.
  it("gives every static route a name on the /sitemap page", () => {
    const source = read("src", "pages", "Sitemap.tsx");
    const block = source.match(/const STATIC_PAGES[^=]*= \{([\s\S]*?)\n\};/);
    if (!block) throw new Error("STATIC_PAGES not found in Sitemap.tsx");
    const named = new Set([...block[1].matchAll(/^\s*"(\/[^"]*)":\s*\{/gm)].map((m) => m[1]));
    expect(app.filter((p) => !named.has(p))).toEqual([]);
  });

  it("keeps noindex routes out of the sitemap and social cards, but serves them", () => {
    for (const route of NOINDEX_ROUTES) {
      expect(allApp).toContain(route);
      expect(sitemapPaths()).not.toContain(route);
      expect(ogCardSlugs()).not.toContain(routeToCardSlug(route));
    }
  });
});
