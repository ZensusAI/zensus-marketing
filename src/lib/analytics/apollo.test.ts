import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("Apollo website tracker", () => {
  const listeners = new Map<string, () => void>();
  const appended: { src?: string }[] = [];

  beforeEach(() => {
    vi.resetModules();
    vi.useFakeTimers();
    listeners.clear();
    appended.length = 0;
    vi.stubGlobal("window", {
      addEventListener: (name: string, fn: () => void) => listeners.set(name, fn),
      removeEventListener: (name: string) => listeners.delete(name),
    });
    vi.stubGlobal("document", {
      createElement: () => ({}),
      head: { appendChild: (el: { src?: string }) => appended.push(el) },
    });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("loads nothing until the visitor accepts", async () => {
    await import("./apollo");
    vi.advanceTimersByTime(60_000);
    expect(listeners.size).toBe(0);
    expect(appended).toHaveLength(0);
  });

  it("loads once on the first interaction after an accept", async () => {
    const { startApollo } = await import("./apollo");
    startApollo();
    startApollo();
    listeners.get("scroll")?.();
    vi.advanceTimersByTime(60_000);
    expect(appended).toHaveLength(1);
    expect(appended[0].src).toContain("https://assets.apollo.io/");
  });

  it("does not load if the visitor declines before interacting", async () => {
    const { startApollo, stopApollo } = await import("./apollo");
    startApollo();
    stopApollo();
    vi.advanceTimersByTime(60_000);
    expect(listeners.size).toBe(0);
    expect(appended).toHaveLength(0);
  });

  it("is not loaded from index.html, where it would run without consent", () => {
    expect(readFileSync("index.html", "utf8")).not.toMatch(/apollo\.io/i);
  });
});
