# Architecture Bootstrap

## Purpose

This repository is an Astro portfolio site. Canonical implementation lives in `src/`, while `scripts/` provides the release, validation, and operator workflow contract. `package.json` is the source of truth for the supported command surface.

## Workspace boundary

The root dev dependencies include `@shadcn/lint` and Oxlint for the private guide. `npm run brand:check` runs the React rules and the repository checks for Astro, CSS and shared controls. `npm run test:brand` includes both checks in the CircleCI brand job.

The repository root owns the portfolio and the single npm lockfile. The private Astro preview in `apps/brand` consumes `@brainwav/brand-kit` from `packages/brand-kit`. Run `npm run test:brand` for its built output. Only root `dist/` belongs to the portfolio release.

## Read Before Changing Shared Workflow

1. Read `AGENTS.md`, `package.json`, and the specific script you intend to change.
2. Preserve unrelated dirty work and generated runtime output. The primary checkout is not a cleanup target.
3. Treat `harness.contract.json`, `WORKFLOW.md`, hook scripts, and `scripts/new-task.sh` as one operator boundary; update their tests and documentation together when the contract changes.

## Content Source Validation

The public `npm run validate:content-source-boundary` command loads package
metadata, docs and source text. Its private policy evaluates repository-backed
content rules and returns all findings in one call. The CLI owns filesystem
access, exit status and the private failure log. Successful runs leave the
content tree untouched.

The fast validation path applies the strict structure check and disposable
fixtures to the real commands. Review policy changes against the public caller
and a valid and invalid source fixture. [Module contract](../../codestyle/14-patterns.md)

## Historical Diagram Boundary

Jamie retired the diagram dependency and mandatory refresh gate on 18 October
2026. `.diagram/` and `AI/context/diagram-context.md` remain historical reference
captures, not current-source or release evidence. Source changes do not require
installing or running the generator. The obsolete manual Make targets, refresh
scripts and generator-only normaliser were removed as well. A future capture
requires an explicitly selected, supported authoring workflow.

## Validation Boundary

Blog frontmatter owns optional `featureImage` metadata (local source, alt text,
positive integer dimensions). Both featured consumers read the selected entry's
metadata and omit artwork when it is absent, so changing the featured article
cannot inherit another article's illustration. Astro validates this strict
object during content sync; generated-route smoke checks cover both consumers.

Astro's SVGO 4.1.0 uses `css-what` directly and through `css-select`. It asks
for `css-select` 6, whose `domutils` 3 has published advisories with no fixed 3.x
release. The overrides use `css-select` 7.0.0, which brings patched `domutils` 4,
and confine `css-what` 8.1.0 to that SVG processing chain. Check selector
matching and unused rule removal when updating either pin. Remove them once SVGO
resolves patched versions itself and the audit passes.

The npm lockfile resolves Astro 7.5.0, Vite 8.4.2, Undici 8.14.1 through
Unifont, and Zod 4.6.7 through Astro. The Vite release within Astro’s supported
range includes the fix for GHSA-698v-4r3x-3vcv, so the previous Vite 8.1.6 override
has been removed. The ordinary audit job rejects production advisories at low
severity or higher. `audit:strict` checks the production graph at high severity
or higher.

The Lighthouse CI dependency graph uses patched `body-parser` and `ws` release
lines. The `puppeteer-core` 25.16.0 override lets Chromium BiDi use the patched root
Zod. The scoped `pac-proxy-agent@9.1.0` override advances its exact `get-uri` pin
to 8.0.2, which accepts patched `basic-ftp` 6.x. Remove that override when the
modern proxy stack declares the fixed range itself. The get-uri override keeps
both proxy chains on basic-ftp 6.2.6.

Keep Astro at or above 7.4.7 for GHSA-mh32-jxcr-mh9f and GHSA-r3h5-4585-7x3w.
Tooling overrides select effect 3.22.6, fast-uri 3.1.9, ip-address 10.7.7
and qs 6.17.2. Only the older chrome-launcher ^0.13.4 request uses 0.15.2
to remove the rimraf 3 and glob 7 chain. Lighthouse retains its 1.x launcher.
Retire each pin once upstream resolves a patched version and both audits pass.

`src/components/WorkCarousel.astro` owns the All work card markup, pointer
feedback and controls used by both the homepage and case studies. Both callers
pass the complete ordered project list; keep their rendered treatment shared.

Use the narrowest deterministic test first. For operator-contract changes, run the relevant `test:*` script, `npm run validate:operator-contract`, and the hook path that the change affects. Local results establish only local behavior; hosted checks, reviews, and merge readiness remain separate lanes.

The retained manifest's byte and line metadata can be checked without the
removed tool via `npm run test:diagram-freshness-opt-in`. That legacy-named
command checks historical artifact integrity and guards against restoring the
retired mandatory gate. It does not claim source-graph freshness.

For dependency and lockfile changes, update affected architecture documentation,
run source validation and report production and development-tool audits separately.
Generated runtime receipts remain evidence rather than canonical source.

The PR-readiness boundary reads the human approval quorum from active hosted
rulesets and branch protection instead of assuming a second maintainer exists.
Its strongest applicable count and fail-closed policy lookup are covered by
`npm run test:pr-readiness`; independent bot-review and CI lanes remain separate.
The local Codex artifact inventory also recognises an authenticated current-head
completion summary. Negative fixtures reject stale, incomplete, failed or
wrong-author summaries. Global update receipts retain final clearance authority.
Multiple current-head summaries are ambiguous even when one claims no findings;
artifact detection must not filter away a later findings or failure summary.
CodeRabbit's exact current-head chat reply is supported alongside formal reviews;
its strict layout and negative fixtures live in the same readiness boundary.
The local inventory records presence only, while the global update receipt
checks all later concerns before permitting merge.
The local merge phase enforces that separation by consuming the global update
receipt with an exact repository/PR/head/base binding and hosted-state recheck.
The SkillsBar demo's ordered stage names, initial security states,
next-required index, summary and symbols live in
`src/lib/skillsbar-demo-fixtures.ts` so server markup and client enhancement use
the same evidence. Browser contracts check that state with and without JavaScript.

CircleCI owns the repository's pull-request validation workflows, while the
`pages-production` workflow is the only production publication path. It runs
on `main` with the restricted `cloudflare-pages-production` context, validates
the static `dist/` artifact, and uploads it through the pinned Wrangler
contract. Keep those hosted checks and deployment-context claims separate from
local build proof and from Cloudflare custom-domain setup.

The uv, environment and security bootstrap calls preserve the job's existing
GitHub credential in the mise install subprocess. Token precedence is
`GITHUB_TOKEN`, `GH_TOKEN`, then `GITHUB_PERSONAL_ACCESS_TOKEN`; no credential
is created or logged, and the parent environment is unchanged. Removing these
credentials forces public release discovery onto GitHub's shared anonymous
rate limit. `npm run test:operator-workflow-contract` executes each configured
wrapper with isolated fake credentials and a stub mise command.

The `pr-template` job reads the hosted PR body and validates it with the
repository-owned `scripts/validate-pr-template.mjs` contract. Keep that body
schema, `.github/PULL_REQUEST_TEMPLATE.md`, its focused regression fixtures,
and the CircleCI invocation synchronized; do not substitute a packaged schema
that targets a different template version.

The Astro anti-pattern validator is part of the source-quality architecture:
`scripts/test-astro-anti-patterns.mjs` exercises the production validator with
fixture CSS, while `npm run validate:fast` keeps that focused regression test
adjacent to the full source-policy lane.

The tracked environment projection and code-quality debt validator are part of
the operator workflow architecture. When either changes, run
`npm run test:code-quality-debt` and `npm run quality:debt`, and inspect any
baseline update. The focused contract test remains their regression boundary.

The Jose parity workflow treats `docs/reference/jose-ocando/` as its frozen
structural authority. `scripts/jose-parity-cdp.mjs` owns browser capture and
comparison orchestration, while `scripts/jose-parity-measurements.mjs` owns the
deterministic color-resolution and identity-region masking primitives verified
by `npm run test:jose-parity-measurements`. Refreshing the stored reference is
an explicit design-contract change; a comparison with the current live site is
advisory evidence and does not replace that authority.

The shared portfolio shell and CSS simplification boundary are also executable
contracts. `src/styles/shell.css` owns the canonical header/footer gradients,
the navigation background layer, and the route-independent shell surface;
the navigation background remains static rather than moving between controls.
`src/styles/global.css` and page-local styles keep route canvases on the neutral
paper token instead of adding competing top-level gradients. The focused
`scripts/test-css-simplification.mjs` and `scripts/validate-page-surfaces.mjs`
contracts guard both boundaries and the removal of selector families with no
current producers. The José About measurements target the current
`.recognition-list a` markup; update that selector and its focused contract
together when the source structure changes.

The Blog divider hairline is a design-system source contract:
`scripts/lib/surface-hairline-contract.mjs` checks the shared normal and
high-density border widths and the Blog's use of that token.
`npm run test:design-system-contract` covers valid and invalid neighbors, while
`npm run validate:design-system` checks the current source.

Portfolio content is schema-driven. `src/content.config.ts` owns publication
states, proof links, and the optional case-study narrative consumed by
`src/pages/work/[slug].astro`; keep content fixtures and route-level coverage
aligned whenever those schemas change. Shared route inventories must include
new public article and work paths in smoke, accessibility, visual, and Jose CDP
surfaces before those routes are treated as covered.
The source gate runs `scripts/test-built-output-validators.mjs` against a
disposable copy of the built site so sitemap exclusions and About portrait
requirements fail through their actual validator entrypoints.

An optional work `capture` supplies a local product image, descriptive alt text,
intrinsic dimensions, and a required evidence caption. The work route renders
that figure instead of its decorative art; entries without a capture retain
their existing art. `tests/a11y/polish.spec.ts` covers the SkillsBar fixture and
the neighboring Skills SDK fallback.

Browser motion belongs to shared, testable helpers such as
`src/scripts/flip-motion.ts`. Production output and committed dependency
metadata must not require private development tooling or unauthenticated
registries.
The removed Lapse inspector has no remaining CI credential setup; operator
contracts reject its private token wiring. Portfolio artwork is keyed by work
entry identity with a fallback for new entries, independently of link overrides.
`BaseLayout.astro` normalises the route key consumed by editorial CSS so both
slashless and trailing-slash article requests select the same artwork.

The browser routes below are operator tools. Agents follow the browser rules in
`AGENTS.md` and record a check that needs local launch or CDP as blocked.

Accessibility and visual suites share `tests/helpers/test.ts`. Without
`CHROME_CDP_URL` they launch installed stable Chrome with `chromiumSandbox: true`; the approved
managed-browser recovery path connects to the runtime owner's disposable Chrome
profile with `noDefaults: true`, then uses isolated contexts for each test.
CDP runs use one worker so keyboard-focus checks do not compete for the browser.
The test fixture tears down its contexts and lets worker exit disconnect CDP;
it must not call `browser.close()` on the runtime owner's external Chrome.
The About contribution chart permits clipped descendants only inside its named,
keyboard-focusable horizontal scroll region while that region stays within the viewport.
The runtime owner can run `CHROME_CDP_URL=<approved-endpoint> node --test scripts/test-render-flow-scroll.mjs`
after building to verify contained scrolling passes and unclipped or displaced content fails.

The render-flow validator uses the same CDP connection option, creates its own
context, and closes only that context before disconnecting. Never supply an
authenticated browser profile. Visual baselines must be regenerated and checked
again after intentional theme changes; source validation alone cannot prove them.

Social-profile generation also accepts `CHROME_CDP_URL` for the approved disposable
browser, started by its runtime owner with `--force-color-profile=srgb` so exported
pixels retain the exact canvas tokens. `npm run generate:social-assets` creates and closes only its own contexts
in that mode, leaves external Chrome running, and records source and output hashes
in its generation receipt. The receipt does not record the browser build or renderer
mode. Regenerate the receipt when brand-token
sources change; do not manually substitute hashes for a completed generation.

Route-specific editorial rhythm belongs in `src/styles/route-rhythm.css` rather
than the shared shell. Keep its selectors limited to the owning route and run
rendered validation when that stylesheet changes.

The shared `scripts/lib/patched-chrome.mjs` boundary selects the installed `chrome`
channel without a bundled-Chromium fallback and rejects unknown builds or builds
older than 156.0.8078.73 before page/context creation. That floor covers the four
27 October Chromium CVEs; it does not promise the latest release. Missing Chrome,
sandbox denial and old versions block rendered checks; never disable the sandbox
or install a browser as a fallback. CDP endpoints must be explicit loopback HTTP
addresses and remain subject to owner-approved disposable-profile and immutable
artifact requirements. The version check does not prove external launch flags or
profile isolation. CDP parity now creates and closes its own context and leaves
the external browser running. Run `node --test scripts/test-patched-chrome.mjs`
for offline launch/version/connection rejection and source-routing coverage.
