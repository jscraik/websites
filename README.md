# Jamie Scott Craik’s portfolio

This Astro site introduces Jamie’s move from Army instruction and leadership into software development. On **Work**, each main project explains what Jamie did, what you can check and what remains unfinished. For example, the Skills SDK case study shows how a validator handled the same invalid skill before and after a fix.

[jscraik.com](https://jscraik.com) is the single public portfolio front door. brAInwav is the identity behind Jamie’s work. The portfolio’s guiding principle is “Making AI-assisted developer work inspectable.” Keep claims about employment, affiliation, adoption, readiness and outcomes within the evidence each project provides.

## Quick Start

Use Node.js 26.15.0, the [contributor version](.mise.toml), and npm. Run these commands from the repository root.

```sh
npm ci
ASTRO_TELEMETRY_DISABLED=1 npm run dev -- --host 127.0.0.1
```

Open the local URL Astro prints. Select **Work** and look for **Work you can check**. If you see the private brand guide, check that you opened the URL from the portfolio server. When you finish, press Ctrl+C if Astro is still running in your terminal. If Astro started in the background, use `npm run dev -- status` to confirm the URL, then `npm run dev -- stop` to stop that server.

## Try the SkillsProof demo

The demo uses fixed examples. It runs no commands, reads no local skills and makes no requests to the Tessl Registry. Enable JavaScript to change scenarios.

1. On **Work**, find **SkillsProof** and select **Try the demo**.
2. In **Security review required**, two checks have passed and **Security** needs review. Select another stage to inspect it. The next required check stays the same.
3. Under **Demo scenario**, select **Identity missing**. The inspector explains why the missing package identifier holds up later checks.
4. Expand **Show command** to read the suggested command. If the control is hidden, select the **Identity** stage in this scenario.

## Local npm workspaces

The root install covers both workspaces. Run `npm run build` to generate the portfolio in `dist/`, then `npm run preview` to try the replacement. The development server shows the original Astro pages that supply the content.

The [portfolio renderer](scripts/portfolio/site/build.mjs) reads those pages and builds the interactive version at the same URLs. It uses the shared controls and selected artwork from the guide. Only the root `dist/` goes to Pages. Run `npm run test:portfolio` after the build to check the project examples, focus and cube controls.

Run `npm run validate:js-budget` to measure compressed JavaScript. The initial budget is 150,000 bytes across all pages, including static imports and preloads. The remaining files share 175,000 bytes. A shared file counts once, with initial use taking priority. The keyboard loads on request. On the missing page, pointing at the keys or focusing one loads the 3D view. The links work without it.

| Workspace | Purpose | Root command |
| --- | --- | --- |
| [apps/brand](apps/brand/README.md) | Private brAInwav guide preview on port 4322 | `npm run dev:brand` |
| [packages/brand-kit](packages/brand-kit) | Draft guide, tokens, fonts, licences and supplied artwork | `npm run test:brand` |

Run `npm run build:all` to build both sites locally. The preview writes to `apps/brand/dist/`. Keep that directory separate from the portfolio upload. The draft kit has no authority over the canonical contract below.

## Canonical Brand Contract

Version 1.1.0 of the brAInwav Design System projects the accepted `jamie-brain-brand-system/v1` decision dated 2026-07-15.

- `src/styles/brand-tokens.json` is the canonical machine-readable consumer contract.
- `BRAND_GUIDELINES.md` is the human usage and claims-boundary contract.
- `scripts/validate-design-system.mjs` rejects drift in positioning, identity, site roles, product covers, provenance, evidence maturity, accessibility, and stress-test acceptance.
- `jscraik.com` is the accepted single front door. brAInwav is Jamie's identity and shared presentation system, not a second website. Technical depth routes to public ChatGPT Sites, GitBooks, GitHub repositories, READMEs, documentation, diagrams, tests, implementation excerpts, and bounded evidence receipts when each project is ready to make its own public claims.
- The SkillsProof vertical slice is the first implementation target. The generator, covers, rendered acceptance, deployment, usability, and adoption are not proved by the contract alone.

## Contributor setup

Read [Contributing](CONTRIBUTING.md) for branch, review and evidence requirements.

The site installs without the private Lapse development inspector or an
`@aiforui` registry credential. The Emil design skills are independent of this
optional inspector.

For a managed contributor setup, run `bash scripts/check-environment.sh`
after installing dependencies. A successful site build alone does not check
the contributor tools. See the [tooling policy](docs/agents/02-tooling-policy.md)
if mise reports a trust error.

Run `mise exec -- npm run codestyle:validate -- --fast` for formatting,
documentation, source checks and Astro diagnostics. Omit `--fast` to check
for growth against the repository debt baseline too. See [Codestyle](CODESTYLE.md)
for the files covered by the strict rules.
CircleCI governance jobs check the executor's Node version against the
contributor pin before installing dependencies. The production publish job also
provisions jq before source validation so Codestyle can inspect package scripts.

For a content edit, run `npm run validate:portfolio-content` and `npm run validate:content-source-boundary`. Run `npm run validate:fast` for the wider source checks and `npm run test:smoke` to build and check selected routes. See [Proof Boundaries](#proof-boundaries) for what each check covers.

CircleCI's `pr-template` job validates the hosted PR body against the current checked-in template through `npm run validate:pr-template`; the repository template, validator fixtures, and hosted invocation form one versioned contract.

Linear remains the issue intake route. Task branches and PRs can be created without a Linear issue.

For agent/worktree operation, use `bash scripts/new-task.sh --prepare <task-slug>` and run `bash scripts/preflight-branch-transition.sh --target origin/main --format json` before branch movement. The preflight only reports local untracked-path collisions; it never cleans, stashes, or overwrites them.

## Site Map

These paths describe the local portfolio. The **Contact** link in the header uses your email app. The old `/contact/` address redirects to About, and `/work/brainwav-io/` to Work.

| Route | What you’ll find |
| --- | --- |
| `/` | Jamie’s introduction, selected projects and career history. |
| `/proof/` | **Work** lists the main projects and links to a smaller one. |
| `/now/` | **About** covers Jamie’s job goal, Army career and how they work now. |
| `/work/skills-sdk/` | **Skills SDK** shows a validation failure and the fix. |
| `/work/skillsbar/` | **SkillsProof** explains how to tell whether checks apply to the current skill. |
| `/demos/skillsbar/` | [Interactive SkillsProof example](#try-the-skillsproof-demo) with sample data. |
| `/work/cli-proof-series/` | **CLI Tools** describes the command-line projects. |

Astro builds routes from pages under `src/pages/` and portfolio content collections under src/content/. See [where to edit portfolio content](docs/implementation-notes/content-source-boundary.md#where-to-edit-content) before changing a project listing or case study.

## Project Layout

| Path | What lives there |
| --- | --- |
| src/pages/ | Astro routes for the public site. |
| src/components/ | Shared headers, footers, project listings and case study components. |
| src/lib/ | Navigation, project summaries and helpers for collection entries. |
| src/content.config.ts | Astro Content Collections schema for work and proof content. |
| src/content/work/ | Featured work and case study entries. |
| src/content/proof/ | Proof notes with claims, evidence, caveats and next steps. |
| src/styles/global.css | Shared visual system and page layout rules. |
| public/ | Static images and public assets. |
| scripts/ | Repo-owned validators and reference-capture utilities. |
| tests/ | Playwright smoke, visual, accessibility, and Jose screenshot/parity checks. |
| docs/reference/jose-ocando/ | Stored Jose Ocando reference capture and rendered artifact index. |
| docs/implementation-notes/ | Proof-boundary notes and repeated-regression guardrail rationale. |
| AGENTS.md | Agent operating guidance for this repo. |
| BRAND_GUIDELINES.md | Brand, visual direction, and public-proof copy boundaries. |
| src/styles/brand-tokens.json | Versioned machine-readable positioning, identity, visual, cover, provenance, and evidence contract. |

## Proof Boundaries

This repo separates local build proof, visual-reference proof, and public readiness.

- npm run build proves Astro can build the current source tree.
- npm run validate:portfolio-content proves collection entries include required portfolio metadata and local links.
- npm run validate:content-source-boundary proves the repo-file-backed content boundary is still documented and enforced.
- npm run test:smoke proves selected generated routes contain expected text after a local build.
- npm run validate:page-surfaces proves specific shared CSS regressions are absent.
- npm run validate:jose-claim-boundary proves the docs and scripts still preserve the "capture is not parity" claim boundary.
- npm run validate:design-system proves the required versioned contract fields, guide/README snippets, and token/CSS invariants are present; it does not prove rendered quality or product implementation.
- npm run capture:jose-reference refreshes stored Jose reference artifacts, but capture output is not proof that Jamie's site matches Jose.
- npm run test:jose-parity is the visual parity guardrail. A visual-match claim needs this command against a current local candidate URL and a passing result. A blocked run leaves the comparison unverified.

The Astro config sets the canonical site URL to https://jscraik.com, but hosted deployment, production reach, external review, and PR readiness are separate evidence lanes.

## Jose Reference Workflow

The stored Jose reference bundle lives in docs/reference/jose-ocando/ and includes captured pages, CSS, screenshots, accessibility text, and computed-style artifacts. Use it when comparing structure, typography, spacing, and visual rhythm without repeating discovery.

To refresh the reference bundle:

    npm run capture:jose-reference

To test a candidate site against the reference, first start or preview the candidate on a local URL, then run:

    REFERENCE_BASE_URL=https://www.joseocando.com CANDIDATE_BASE_URL=http://127.0.0.1:4321 npm run test:jose-parity

If Playwright or Chromium cannot launch in the current sandbox, report the exact blocked command and use build, smoke, page-surface, or stored-reference evidence only for the narrower claim they actually prove.

## Common Commands

| Command                                  | Use                                                       |
| ---------------------------------------- | --------------------------------------------------------- |
| npm run dev                              | Start the Astro development server.                       |
| npm run build                            | Build the static site into dist/.                         |
| npm run preview                          | Preview the built site locally.                           |
| npm run check                            | Run Astro's type/content check.                           |
| npm run validate:portfolio-content       | Validate work and proof collection metadata.              |
| npm run validate:content-source-boundary | Validate the repo-file-backed content storage boundary.   |
| npm run test:smoke                       | Build and verify expected text on core generated routes.  |
| npm run test:e2e                         | Run Playwright end-to-end tests.                          |
| npm run test:visual                      | Run Playwright visual tests.                              |
| npm run test:a11y                        | Run Playwright accessibility smoke tests.                 |
| npm run test:jose-parity                 | Run the Jose/Jamie screenshot parity guardrail.           |
| npm run lhci                             | Run Lighthouse CI using lighthouserc.json.                |

Playwright commands use .playwright-tmp/, .playwright-cache/, test-results/, and playwright-report/; these are runtime artifacts, not source.

## Working Notes

- Keep planned proof lanes visibly marked as planned until current repo validation exists.
- Keep private systems, raw source material, runtime cards, and ad hoc recordings out of public copy unless explicitly promoted.
- When visual changes touch page backgrounds, section surfaces, or spacing bands, run npm run validate:page-surfaces before claiming the surface is ready for review.
- When copy references Jose, reference capture, screenshots, or parity, run npm run validate:jose-claim-boundary before closeout.
- Read AGENTS.md before agent-driven changes; it records repo-specific validation and evidence boundaries.
- CircleCI is the hosted validation authority; its main-only Cloudflare Pages Direct Upload job publishes only after the required checks pass.

After a production upload, CircleCI waits for [browser sign-off](./docs/decisions/2026-08-02-circleci-cloudflare-pages-direct-upload.md#browser-sign-off).
Check the public homepage, Work and About against the workflow commit before
approving `verify-live-pages`. The 15-minute uptime check starts after approval.

## CircleCI governance pilot

CircleCI runs native risk and companion-document checks on pull requests. The native docs gate also runs on main and must succeed before production publication. The pull-request `brand-guide` job tests the private guide with `npm run test:brand`; it does not gate the portfolio release.

The native docs job also checks policy-document frontmatter, governed lifecycle records, and policy consistency. The pull-request release rehearsal waits for both docs jobs to pass and checks the production dependency graph without publishing.

The pull-request `operator-tests` job runs `npm run test:operators`, which checks the delivery scripts. It does not gate the portfolio release.

The advisory OSV job scans the npm lockfile and publishes its report as a CircleCI artifact.
