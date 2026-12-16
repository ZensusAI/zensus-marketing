#!/usr/bin/env bash
# The marketing site's CI checks, run on AWS CodeBuild (project zensus-marketing-pr-ci).
#
# The project's buildspec is not in this repo: it lives in the ZensusCi stack of ZensusAI/zensus
# (infra/ci/lib/projects/marketing-pr-ci-runner.sh), so a pull request cannot change how it runs.
# That runner installs Node from .nvmrc, then runs this script as an unprivileged user with a
# fresh environment that holds no AWS credential. Run it the same way locally:
#   BASE_REF=refs/heads/main bash scripts/ci/pr-ci.sh
#
# What it checks is what .github/workflows/ci.yml checked: em-dashes, lint, typecheck and the
# test suite. It does not build: Vercel builds every pull request as a preview and every push to
# main for production, and that build is slow (Puppeteer prerenders every route).
#
# Every check runs even when an earlier one fails, so one run reports everything that is wrong.
# The script exits non-zero if any check failed, which marks the build, and so the "CI passed"
# status on the commit, as failed.
set -uo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/../.."

step() { printf '\n==> %s\n' "$*"; }

# Package code runs below, and never as root: in CodeBuild, root holds the build role. The runner
# never starts this as root; this refuses if anything else does.
if [ "$(id -u)" = "0" ]; then
  echo "pr-ci: refusing to run as root" >&2
  exit 1
fi

# Node from .nvmrc, which matches the Vercel project's Node version (the runner installs it).
# Keep the two in step: testing on a different major than production builds on is how something
# passes CI and then fails the deploy.
want="$(tr -d '[:space:]v' < .nvmrc)"
case "$(node -v 2>/dev/null)" in
  "v$want" | "v$want".*) echo "pr-ci: node $(node -v), npm $(npm -v), as $(id -un)" ;;
  *) echo "pr-ci: wanted Node $want from .nvmrc, have $(node -v 2>/dev/null || echo none)" >&2; exit 1 ;;
esac

# A pull request is tested merged into its base, as GitHub's pull_request event did: a change
# that is fine alone but breaks against what landed on main since fails here, not after merging.
# The runner passes the base ref only for pull requests; a push to main is tested as is.
base="${BASE_REF:-}"
if [ -n "$base" ]; then
  step "Merging ${base#refs/heads/} into the pull request"
  # By URL, anonymously: the repo is public, and no credential exists here to use.
  if ! git fetch --quiet --no-tags https://github.com/ZensusAI/zensus-marketing.git "+$base:refs/ci/base"; then
    echo "pr-ci: could not fetch $base" >&2
    exit 1
  fi
  if ! git -c user.name=ci -c user.email=ci@zensus.app merge --quiet --no-edit --no-ff refs/ci/base >/dev/null 2>&1; then
    git merge --abort >/dev/null 2>&1 || true
    echo "pr-ci: the pull request does not merge cleanly into ${base#refs/heads/}; merge or rebase it first" >&2
    exit 1
  fi
  echo "pr-ci: testing $(git rev-parse --short HEAD), the pull request merged with ${base#refs/heads/}"
fi

# `npm ci`, never `npm install`: a lockfile that has drifted from package.json fails here instead
# of resolving to something nobody has tested. This repo is pinned to npm (CLAUDE.md).
# --ignore-scripts: no package's install script runs. The checks below need none of them.
step "npm ci"
npm ci --ignore-scripts --no-audit --no-fund || exit 1

failed=()
check() {
  local name="$1"
  shift
  step "$name"
  local start=$SECONDS
  if "$@"; then
    echo "pr-ci: $name passed in $((SECONDS - start)) s"
  else
    echo "pr-ci: $name FAILED" >&2
    failed+=("$name")
  fi
}

check "No em-dashes" node scripts/check-em-dashes.mjs
check "Lint" npm run lint
# `tsc -b`, never `tsc --noEmit`: the root tsconfig is a solution file, so --noEmit checks nothing.
check "Typecheck" npm run typecheck
# Includes the guard tests that fail silently when broken: site-url, route-coverage, Hero H1.
check "Tests" npm test

echo
if [ ${#failed[@]} -gt 0 ]; then
  echo "pr-ci: FAILED: ${failed[*]}"
  exit 1
fi
echo "pr-ci: all checks passed"
