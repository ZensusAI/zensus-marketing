# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository purpose

Marketing site for Zensus (`zensus.finance`; it moved from `zensus.app` on 2026-09-13, and the old apex and `www` redirect here). The **product app** lives at a separate domain (`app.zensus.app`) and is not in this repo. This repo serves the public landing, pricing, blog, security, integrations (hub + per-provider sub-pages for Plaid, QuickBooks, HubSpot, and Slack), `/privacy`, `/terms`, and `/subprocessors` pages. One legacy route is permanently redirected at the edge via `vercel.json`, not by a React component: `/features` goes to the homepage. Everything else is a real React route served from this repo. Old pre-migration app paths on the apex (`/runway`, `/forecast`, `/talk`) intentionally return 404; do not add redirects for them, and expect Search Console to list them under "Not found (404)" until Google drops them. Keep any edge redirect single-hop to a 200 page and never redirect to a URL with a `#fragment`; Google Search Console reports fragment targets as "Redirect error".

## Commands

```sh
npm run dev        # Vite dev server on http://localhost:8080 (port set in vite.config.ts, not default 5173)
npm run build      # Production build
npm run build:dev  # Build with development mode (unminified output, useful for debugging)
npm run lint       # ESLint
npm run typecheck  # tsc -b (see note below)
npm run preview    # Preview the production build locally
```

**Typechecking requires `npm run typecheck` (`tsc -b`), not `tsc --noEmit`.** The root
`tsconfig.json` is a solution file: `"files": []` plus project references to
`tsconfig.app.json` (src), `tsconfig.node.json` (vite.config.ts) and
`tsconfig.api.json` (api). A bare `tsc --noEmit` therefore checks nothing and exits 0
no matter what is broken, including JSX syntax errors. Build mode follows the
references and actually checks.

`tsconfig.api.json` sets `strictNullChecks: true` while the root config has it off.
That is deliberate, not drift: the validators return a discriminated union
(`{ ok: true; data } | { ok: false; error }`), and with `strictNullChecks` off
TypeScript does not narrow it on `!v.ok`, so correct code reports "Property 'error'
does not exist". Raising it repo-wide is a larger job; the file says so.

**Vercel runs its own typecheck on functions and does not read `tsconfig.api.json`.**
Its Node builder checks each function against the nearest `tsconfig.json` above it,
which for `api/` is the root one (`strictNullChecks` off, node16/nodenext module
resolution), logs any errors into the build, and deploys anyway. Handler code
therefore has to pass under both configs: the handlers write `if (v.ok === false)`,
which narrows under either, rather than `if (!v.ok)`, which reports TS2339 in every
production build log. Handlers and `api/_lib` also import with explicit `.js`
extensions, which that module resolution requires; keep it that way.

Tests run on **vitest** (`npx vitest run`, or `npm run test:watch`). Config lives in
the `test` block of `vite.config.ts`; specs are `api/**/*.test.ts` and
`src/**/*.test.{ts,tsx}`. **Handler tests live in `api/_tests/`, never directly in
`api/`:** Vercel deploys every file under `api/` as a public serverless function
unless its name or a parent directory starts with `_` or `.`, and
`api/_tests/function-entrypoints.test.ts` fails if a test file lands in a function
path. Several guard invariants that are otherwise silent when
broken, notably `src/lib/route-coverage.test.ts` (every route in `App.tsx`,
`scripts/prerender.mjs`, `public/sitemap.xml`, and `scripts/generate-og.mjs` must
agree) and `src/components/landing/Hero.test.tsx` (the homepage H1 must appear
exactly once in the DOM text), and `src/lib/site-url.test.ts` (see below).
Run the suite before opening a PR.

CI runs on **AWS CodeBuild**, project `zensus-marketing-pr-ci` (account 857664077878,
us-east-1). The project is defined in the `ZensusCi` CDK stack of the `ZensusAI/zensus`
repo (`infra/ci/lib/projects/marketing-pr-ci.ts`; runbook `docs/runbooks/codebuild-ci.md`
there, section "Marketing site CI"). It builds every pull request into `main` and every
push to `main`, started by allowed GitHub accounts only, and posts the commit status
**`CI passed`**. **Its buildspec is not in this repo**: it is the trusted runner
`infra/ci/lib/projects/marketing-pr-ci-runner.sh` in the monorepo, so a pull request here
cannot change how the build runs. The runner clones the commit as an unprivileged user,
installs Node from `.nvmrc` (a bare major version, or it fails), and runs this repo's
`scripts/ci/pr-ci.sh` as that user with a fresh environment. `pr-ci.sh` merges the PR
into `main` (so the merge result is tested, as GitHub's `pull_request` did), runs `npm ci --ignore-scripts`, then the em-dash check,
lint, `npm run typecheck` and the test suite. Every check runs even if an earlier one
fails. Run it locally with `BASE_REF=refs/heads/main bash scripts/ci/pr-ci.sh`.
`src/lib/ci-buildspec.test.ts` fails if a buildspec appears in this repo or the script
loses a check.

`.nvmrc` says **24** because that is what the Vercel project builds with
(`nodeVersion: "24.x"`). Keep those two in step: testing on a different major than
production builds on is how something passes CI and then fails the deploy. CI
deliberately does **not** build: Vercel already builds each PR as a preview and each push
to `main` for production, and that build is slow (Puppeteer prerenders every route). CI
covers exactly what the Vercel build does not: the tests and the typechecker.

Security has two layers. The project uses its own fine-grained GitHub token, scoped to this
repo with commit statuses and webhooks only, never the monorepo's shared connection (whose token
reaches the private monorepo too). And no code from a pull request runs as root: the runner
clones the commit anonymously as an unprivileged user and proves that user can reach no
credential before running `pr-ci.sh`. Never add a `buildspec.yml`, `git-credential-helper`
or a secret here; the repo is public and the build needs none.

`.github/workflows/ci.yml` is the GitHub Actions workflow this replaced. It is disabled,
not deleted, as the way back: `gh workflow enable ci.yml`.

## Single-origin invariant

Every absolute URL the site emits derives from one value, so changing domains is a
one-line edit. It is declared three times because three runtimes need it and none can
import the others: `src/lib/constants.ts` (app bundle), `scripts/site.mjs` (build
scripts), `api/_lib/site.ts` (serverless handlers). Do not hardcode the origin; import
`SITE_URL` (or `SITE_HOST` for the display form, used by the OG card footer and the
XLSX template). Blog prose links are site-relative (`/blog/x`, `/#features`) for the
same reason.

Three other named hosts exist and deliberately do **not** follow `SITE_URL`:
`APP_URL` / `APP_HOST` (the product app, a separate registrable domain),
`LEGACY_SITE_URL` / `LEGACY_SITE_HOST` (the previous origin, which now 301s here and
is still accepted by `isAllowedOrigin`), and mail on `@zensus.app`, which did not move.
Use the constants rather than writing any of them as a literal.

**`index.html` is stamped, not templated.** It is static, so it cannot import the
constants, and it carries the site-wide schema.org `@graph`: the `@id` values search
and AI engines use as this site's entity identity. It holds `__SITE_URL__`,
`__SITE_HOST__` and `__LEGACY_SITE_HOST__` placeholders that the `stamp-index-html`
plugin in `vite.config.ts` fills at build and in dev. Never write a real origin there.
The `Organization` `alternateName` array intentionally lists the legacy host alongside
the current one so engines merge the old and new identity rather than treating them as
two entities. The `WebSite` array lists the current host only, and must stay that way:
Google reads a lowercase domain in `WebSite.alternateName` as a site name it may show
in results, and while the legacy host was listed there it kept labelling
`zensus.finance` pages with the old domain. `src/lib/site-url.test.ts` checks both.

`src/lib/site-url.test.ts` enforces all of this: the three declarations agree (for both
the current and legacy origin), and no hardcoded host appears in `src/`, `api/`,
`scripts/` or root `index.html`. It checks two shapes, because the first alone missed
nine real cases during the domain move: origins carrying a scheme
(`https://zensus.<tld>`) and the **bare host in display copy** (`zensus.app/support`,
the visible text of a link whose `href` was already correct, one instance URL-encoded
inside a query string). A host preceded by `.` or `@` is exempt, which is what lets the
cookie scope, the product subdomains and mail addresses through.

## Lockfile policy

**This project is pinned to npm.** `bun.lock`, `bun.lockb`, `pnpm-lock.yaml`, and `yarn.lock` are gitignored to prevent cross-tool drift. Do not commit or generate them; always use `npm install`.

**Dependency install scripts are denied** (`allowScripts` in `package.json`). The build needs none of them, checked with a clean `npm ci` and a full build. If npm lists a new package as "not yet covered", confirm the build works without its script and run `npm install-scripts deny <pkg>`; approve one only if the build fails without it.

**Dependency pins that exist for security.** `overrides` in `package.json` holds `katex`, `postcss-selector-parser` and `vite` at fixed versions their parents do not ask for yet; drop one once `npm ls` shows the parent asking for a safe version. `xlsx` installs from `vendor/xlsx-0.20.3.tgz` because SheetJS stopped publishing to npm and the npm copy has a known hole; the file is the unmodified download from `cdn.sheetjs.com` (SHA-256 `8dc73fc3b00203e72d176e85b50938627c7b086e607c682e8d3c22c02bb99fe8`). Do not add `@vercel/node` back: handlers take their request and response types from `api/_lib/vercel.ts`, and the package brings a whole function builder with its own vulnerable dependencies. `npm audit` should report 0.

## Conventions

- **No em-dashes.** Anywhere. Code, blog content, copy, comments, commit messages. Use commas, parentheses, semicolons, or split sentences instead. The site's voice reads as a series of plain declarative sentences; em-dashes break that rhythm and AI engines quote them awkwardly.
- **`main` is branch-protected.** Ship via PR + GitHub UI merge (squash preferred), not direct push. Direct pushes leave a warning even when an account bypasses the rule. Workflow: branch from `origin/main`, push the branch, open a PR, click "Squash and merge". `main` auto-deploys to Vercel on merge.
- **Write blog content for humans and AI engines.** Use the real Zensus brand name in examples (not placeholders like ACME) so AI crawlers reinforce the entity. Structure prose for plain-text citability: short standalone sentences, lead-in lines into bullet lists, FAQs. See the Blog publishing section below.

## Architecture

**Stack:** React 18 + TypeScript + Vite (SWC) + Tailwind + shadcn/ui + React Router v6 + TanStack Query. Path alias `@` → `src/`.

**Routing (`src/App.tsx`):** Single `BrowserRouter`. Home is eager; every other route (Pricing, Blog, Security, Integrations, and per-provider integration pages) is lazy-loaded under a `Suspense` boundary. The catch-all `*` stays last (a comment in the file calls this out). `/status` is the static outage page the product app redirects to when its backend is down: it is `noindex`, prerendered, and deliberately absent from the sitemap, OG cards and `/sitemap` page (`NOINDEX_ROUTES` in `route-coverage.test.ts`). It makes no network calls; edit `src/config/status.ts` and redeploy to change it. Product-surface redirects live in `vercel.json`, not in React, so hitting `/privacy` etc. never touches the SPA.

**Landing page composition (`src/pages/Index.tsx`):** Renders the prerendered content immediately (the old 300ms skeleton gate was removed because it delayed LCP), then hash-scrolls to any `#section` in the URL after mount. Section components live under `src/components/landing/` and are composed top-to-bottom inside `<Index>`. Four sections are pinned and scroll-scrubbed (`PinnedSection` + `useScrollProgress`); under reduced motion or on a viewport under 720px tall they render static (`useStaticPins`, mirrored by a CSS media query in `src/index.css`). The homepage is prerendered at 1440x900 with normal motion; other routes are prerendered with reduced motion.

**Styling:** shadcn/ui (slate base) with CSS variables. `tailwind.config.ts` defines custom animations (`fade-in`, `fade-in-up`, `slide-in-*`, `pulse-glow`, `shine`) that the landing sections rely on; prefer these over adding new one-offs. Never write an arbitrary `duration-[250ms]`, `delay-[...]` or `ease-[...]`: `tailwindcss-animate` defines the same utilities, so Tailwind finds the class ambiguous and leaves it out of the stylesheet. Add a named value to the config instead (`duration-250`, `ease-ui`); `src/lib/tailwind-timings.test.ts` checks this. Fonts are **Geist** (sans/display) and **Geist Mono**, wired through `fontFamily.sans`, `fontFamily.display`, and `fontFamily.mono` in `tailwind.config.ts`. They are **self-hosted**, not loaded from Google Fonts: the variable woff2 files live in `public/fonts/` (one file per family covers all weights, vendored from `@fontsource-variable/geist` + `@fontsource-variable/geist-mono`), `@font-face` declarations are at the top of `src/index.css`, and the sans file is preloaded in `index.html`. This removes a render-blocking cross-origin request to `fonts.googleapis.com`/`fonts.gstatic.com` that delayed first paint on slow connections. Do not re-add a Google Fonts `<link>`.

## SEO and prerender

Every route listed in `src/App.tsx` is also listed in `scripts/prerender.mjs` (static routes plus `/blog/<slug>` from `scripts/blog-slugs.mjs`). `public/sitemap.xml` is generated by `scripts/generate-sitemap.mjs` before the Vite build (static URLs plus blog slugs). The production build runs `vite build` then `scripts/generate-og.mjs` (per-route Open Graph PNGs into `dist/og/`) then `scripts/prerender.mjs` (Puppeteer walks each route and writes `dist/<route>/index.html` so Googlebot sees real HTML on first fetch; it also rewrites the app's module `<script>` into a small loader that starts the bundle only after window load and the first largest-contentful-paint, or on the first tap, key press or focus, so the 160 KB bundle stops competing with the hero on slow mobile connections; see `deferAppScript`) then `scripts/prune-build.mjs` (drops each blog source PNG from `dist/` once its `.webp` twin exists; `vercel.json` redirects old `.png` URLs to the twin) then `scripts/indexnow-ping.mjs` (POSTs every sitemap URL to the IndexNow API so Bing and Yandex learn about changes immediately; gated on `VERCEL=1` + `VERCEL_ENV=production` so local builds never ping). The key comes from the `INDEXNOW_KEY` env var on Vercel if set, otherwise from the single `public/<32-hex>.txt` proof file. This build step is the **only** IndexNow mechanism; a GitHub Actions workflow that duplicated it was removed on 2026-09-13 (it had never submitted anything, because its required repository secret was never set). See `docs/indexnow.md`. When adding a new static route, update `App.tsx`, `scripts/prerender.mjs` (`STATIC_ROUTES`), and re-run `node scripts/generate-sitemap.mjs`. For a new blog post, add `src/content/blog/<slug>.mdx` with exported `meta` (slug must match filename); sitemap, prerender, and OG pick it up automatically.

**Markdown twins.** For every route, prerender also writes a Markdown copy of the page's `<main>` beside the HTML (`/pricing` becomes `/pricing.md`, the homepage `/index.md`) and adds `<link rel="alternate" type="text/markdown">` to the page. The converter is `scripts/page-markdown.mjs`; it reads the same rendered DOM as the HTML snapshot, so the Markdown never says more than a visitor can read (serving machines different content is cloaking under Google's spam policies, which is also why there is no user-agent sniffing). `vercel.json` serves `*.md` as `text/markdown` with `X-Robots-Tag: noindex` so the HTML stays the page that ranks, and its one rewrite sends a request with `Accept: text/markdown` for a path with no file to `api/markdown-404.ts`, which answers 404 with a Markdown body. Rewrites run after the filesystem, so that rewrite never touches a real page.

Per-route `<title>`, description, canonical, and og/twitter tags are emitted by `react-helmet-async` inside each page component. The FAQ section emits the only `FAQPage` JSON-LD block; site-wide Organization / WebSite / SoftwareApplication lives in `index.html`. Breadcrumb JSON-LD is built via `src/lib/structured-data.ts`.

## Blog publishing

**Add a post:** drop `src/content/blog/<slug>.mdx` exporting a `meta` object (slug must match filename). `scripts/blog-slugs.mjs` discovers it; sitemap, prerender, OG, and IndexNow pick it up on the next build. No edits to `App.tsx`, `STATIC_ROUTES`, or any script needed.

**How posts load.** `src/lib/blog.ts` reads every post's `meta` through `<slug>.mdx?meta` (served by `scripts/blog-meta-plugin.mjs`, which needs the block to start with `export const meta = {` and close with `};` on its own line) and loads the article itself only when the post is opened. Keep the article import lazy: an eager one puts the text of every post on every blog page (300 KB compressed at 32 posts). `src/lib/blog-loading.test.ts` checks both.

**Topic pages.** Every post sets one `topic` from `BLOG_TOPICS` in `src/lib/blog.ts`, and each topic has a prerendered hub at `/blog/topic/<id>` (`src/pages/BlogTopic.tsx`) with its own `seoTitle`, `metaDescription` and `intro`. A post's breadcrumb runs Home / Blog / topic / post through it. `scripts/blog-topics.mjs` repeats the ids, names and descriptions for prerender, sitemap and OG cards, and `blog-topics.test.ts` fails if the two lists differ. The old `/blog?topic=<id>` view is a permanent redirect in `vercel.json`. A topic id never changes once published; adding a topic means updating both lists and that redirect.

**Meta fields.** Required: `title`, `description`, `date`, `category`, `readTime`, `slug`, `ogImage` (**site-relative path**, e.g. `/og/blog/<slug>.png`; `BlogPost.tsx` resolves it
against `SITE_URL` because Open Graph needs an absolute URL). Optional but encouraged: `seoTitle` (short string for the `<title>` tag, since `meta.title` can be long for the visible H1 and `BlogPosting.headline`), `ogTitle` / `ogSubtitle` (short for OG cards), `dateModified`, `faqs` (5 entries power both the in-page accordion and `FAQPage` JSON-LD), `tags` (drives the index `?tag=` filter), `featured`, `thumbnail`, `author` (key into `src/lib/authors.ts`, defaults to `ajin`).

**Voice and structure** (optimized for AI citation as well as human reading):
- Lead with `<p id="blog-article-lead" className="text-lg leading-relaxed text-muted-foreground">` and one declarative sentence.
- Use `<p className="mb-2 font-medium text-foreground">Lead-in line:</p>` followed by a `<ul>` of short bullets, so every fact stands alone as a quotable line.
- H2 headings (`##` in MDX) are auto-wired through `CopyHeader`: each heading gets a slugged `id`, hover reveals a link icon, click copies the anchor URL and smooth-scrolls.
- Include 5 `faqs` covering natural People-Also-Ask shapes ("what is X", "how does X differ from Y", "is X safer than Y"). They populate the visible FAQ accordion and the `FAQPage` JSON-LD that targets Google's PAA box.
- Include backlinks to other posts (`/blog/<other-slug>`), product pages (`/integrations`, `/integrations/<provider>`, `/security`, `/subprocessors`, `/pricing`), and authoritative external primary sources. Both internal and outbound links help citation and ranking. When a new post lands, add a reciprocal link from the older post to the new one to build a topical cluster.

**Components** in `src/components/blog/`:
- `BlogCallout` (forest CTA panel with Talk to us and Explore pricing buttons; one at the end of a post).
- `BlogFigure` (image + caption, wraps `<figure>` + `<figcaption>`).
- `BlogTable` (data table with row and column headers, a caption, mono right-aligned amounts, and red or green row tints). Markdown tables get the same look through `src/mdx-components.tsx`.
- The article page follows handoff 16-blog-post-template: `meta.thumbnail` is the 16:9 hero, so do not repeat it as the first figure. Body type (paragraphs, lists, lead, quotes, code chips) lives under `.blog-article-body` in `src/index.css`, because MDX does not replace the raw `<p>` and `<ul>` posts write.
- The page chrome (`ArticleToc`, `KeepReading`, `BlogPostFaq`, `CopyHeader`, `PostCard`, `FeaturedCarousel`, `BlogBanners`) does not need to be touched per post.

**Illustrations.** Drop PNGs into `public/blog/<slug>/<descriptive-kebab-name>.png`. Reference them with `<BlogFigure>` and **entity-dense alt text** (alt is what AI engines index, so name the entities: "QuickBooks", "MCP server", "OAuth padlock", etc.) plus a caption that restates the section's point. After dropping new images, run `node scripts/optimize-blog-images.mjs`: it scans `public/blog/**/*.png`, resizes anything wider than 1600 px, re-encodes with high PNG compression, and writes a `.webp` twin beside each PNG. Source PNGs from generative image tools are typically 5–6 MB; the optimizer brings them to ~300–500 KB without visible quality loss. **Reference the `.webp`, not the PNG, and pass `width` and `height`** (the image's real pixel size) on every `<BlogFigure>`; the `thumbnail` in `meta` takes the `.webp` too. The PNG stays in the repo as the editable source. `src/lib/blog-images.test.ts` fails if a post references a PNG, omits the dimensions, or points at a file that is not there. Each twin is under half its PNG's size, and the blog index's largest paint is a thumbnail, so a PNG there costs seconds on a phone.

## Deployment

Deployed via Vercel. `main` auto-deploys to production. Optional **Vercel Production** env var: `INDEXNOW_KEY` (32-char hex, same as `public/<key>.txt`) so IndexNow pings do not rely only on the committed key file. CI (lint, typecheck, tests) runs on AWS CodeBuild, not GitHub Actions (see Commands above); it needs no secrets, and this repo has none.

## ESLint note

`@typescript-eslint/no-unused-vars` is disabled in `eslint.config.js`. Don't rely on it to flag dead code; remove unused identifiers yourself.
