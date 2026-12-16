import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// CI runs on AWS CodeBuild (project zensus-marketing-pr-ci, in the ZensusCi stack of the
// ZensusAI/zensus repo). Its buildspec lives in that repo, not here, so a pull request cannot
// change how the build runs: it runs scripts/ci/pr-ci.sh as an unprivileged user with no AWS
// credential. These tests keep this side of that arrangement honest.
const path = (p: string) => fileURLToPath(new URL(`../../${p}`, import.meta.url));
const script = readFileSync(path("scripts/ci/pr-ci.sh"), "utf-8");

describe("CodeBuild CI", () => {
  it("keeps no buildspec in this repo, so a pull request cannot redefine the build", () => {
    expect(existsSync(path("buildspec.yml"))).toBe(false);
    expect(existsSync(path("buildspecs"))).toBe(false);
  });

  it("runs the same four checks ci.yml ran, on the Node version in .nvmrc", () => {
    for (const cmd of ["node scripts/check-em-dashes.mjs", "npm run lint", "npm run typecheck", "npm test"]) {
      expect(script).toContain(cmd);
    }
    expect(script).toContain(".nvmrc");
  });

  it("runs no install scripts, refuses to run as root, and uses no credential", () => {
    expect(script).toContain("npm ci --ignore-scripts");
    expect(script).toMatch(/refusing to run as root/);
    expect(script).not.toMatch(/git-credential-helper|secretsmanager|ssm get-parameter|aws /);
  });
});
