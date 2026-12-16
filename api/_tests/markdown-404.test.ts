/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, expect, it, vi } from "vitest";
import handler, { notFoundMarkdown } from "../markdown-404";
import { SITE_URL } from "../_lib/site";

function res() {
  const r: any = { headers: {} as Record<string, string> };
  r.setHeader = vi.fn((k: string, v: string) => {
    r.headers[k.toLowerCase()] = v;
    return r;
  });
  r.status = vi.fn(() => r);
  r.send = vi.fn(() => r);
  return r;
}

describe("api/markdown-404", () => {
  it("answers 404 with a Markdown body, never 200", () => {
    const r = res();
    handler({ query: { path: "blog/no-such-post" } } as any, r);
    expect(r.status).toHaveBeenCalledWith(404);
    expect(r.headers["content-type"]).toBe("text/markdown; charset=utf-8");
    expect(r.headers["vary"]).toBe("Accept");
    const body: string = r.send.mock.calls[0][0];
    expect(body.startsWith("# Page not found\n")).toBe(true);
    expect(body).toContain("`/blog/no-such-post`");
  });

  it("points at pages that exist, on the canonical origin", () => {
    const body = notFoundMarkdown("x");
    for (const path of ["/index.md", "/sitemap.md", "/llms.txt", "/sitemap.xml"]) {
      expect(body).toContain(`](${SITE_URL}${path})`);
    }
  });

  it("cannot be made to break out of the code span or add lines", () => {
    const body = notFoundMarkdown(["a`b\n# Injected <script>", "ignored"]);
    expect(body).toContain("`/ab# Injected script`");
    expect(body.split("\n").filter((l) => l.startsWith("# "))).toEqual(["# Page not found"]);
    expect(notFoundMarkdown("y".repeat(500)).length).toBeLessThan(1200);
    expect(notFoundMarkdown(undefined)).toContain("`/`");
  });
});
