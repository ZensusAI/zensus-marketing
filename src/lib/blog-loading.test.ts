import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { getAllPosts, getAllPostSlugs, getPostBySlug, type BlogPostModule } from "./blog";

const articles = import.meta.glob<BlogPostModule>("../content/blog/*.mdx");

describe("blog post loading", () => {
  it("reads the same metadata without the article as with it", async () => {
    const posts = getAllPosts();
    expect(posts.length).toBe(Object.keys(articles).length);
    for (const [path, load] of Object.entries(articles)) {
      const slug = path.match(/([^/]+)\.mdx$/)![1];
      expect(getPostBySlug(slug)?.meta, slug).toEqual((await load()).meta);
    }
  }, 60_000);

  it("keeps one article component per post, and none for an unknown slug", () => {
    for (const slug of getAllPostSlugs()) {
      expect(getPostBySlug(slug)!.Content).toBe(getPostBySlug(slug)!.Content);
    }
    expect(getPostBySlug("no-such-post")).toBeNull();
  });

  it("never loads the articles eagerly", () => {
    const source = readFileSync(new URL("./blog.ts", import.meta.url), "utf-8");
    const globs = [...source.matchAll(/import\.meta\.glob<\w+>\([^)]*\)/g)].map((m) => m[0]);
    expect(globs).toHaveLength(2);
    for (const glob of globs) if (/eager/.test(glob)) expect(glob).toContain('query: "?meta"');
  });
});
