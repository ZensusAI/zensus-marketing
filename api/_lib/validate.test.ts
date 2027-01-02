import { describe, it, expect } from "vitest";
import { validateInput } from "./validate";

const good = { name: "Ada Lovelace", email: "ada@example.com", subject: "Hi", message: "I have a question about runway." };

describe("validateInput", () => {
  it("accepts a good payload and trims", () => {
    const r = validateInput({ ...good, name: "  Ada  " });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data.name).toBe("Ada");
  });
  it("rejects when the honeypot is filled", () => {
    expect(validateInput({ ...good, _gotcha: "bot" }).ok).toBe(false);
  });
  it("rejects a missing field", () => {
    expect(validateInput({ ...good, message: "" }).ok).toBe(false);
  });
  it("rejects a bad email", () => {
    expect(validateInput({ ...good, email: "nope" }).ok).toBe(false);
  });
  it("rejects anything that is not one bare address", () => {
    for (const email of ["x<victim@example.com>", "a@example.com,b@example.com", '"Call 555"@example.com', "a@exa\nmple.com", "a@example.com>", "a@-", "a@example"]) {
      expect(validateInput({ ...good, email }).ok, email).toBe(false);
    }
  });
  it("accepts ordinary addresses and lowercases them", () => {
    for (const email of ["Ada.O'Neil+zensus@Mail.Example.co.uk", "a_b-c@example.io"]) {
      const r = validateInput({ ...good, email });
      expect(r.ok && r.data.email).toBe(email.toLowerCase());
    }
  });
  it("rejects an oversized message", () => {
    expect(validateInput({ ...good, message: "x".repeat(5001) }).ok).toBe(false);
  });
  it("rejects non-object input", () => {
    expect(validateInput("nope").ok).toBe(false);
  });
});
