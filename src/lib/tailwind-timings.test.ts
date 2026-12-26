import { describe, expect, it } from "vitest";

const sources = import.meta.glob<string>("../**/*.tsx", { eager: true, query: "?raw", import: "default" });

// tailwindcss-animate defines the same duration, delay and ease utilities as
// Tailwind, so an arbitrary value matches both and is left out of the
// stylesheet with only a build warning. Named values (tailwind.config.ts) work.
describe("transition timings", () => {
  it("uses named values, since arbitrary ones are silently dropped", () => {
    const found = Object.entries(sources).flatMap(([file, text]) =>
      [...text.matchAll(/\b(?:duration|delay|ease)-\[/g)].map((m) => `${file}: ${text.slice(m.index, m.index! + 30)}`),
    );
    expect(found).toEqual([]);
  });
});
