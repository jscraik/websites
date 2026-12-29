---
schema_version: 2
---

# Portfolio Agent Guidelines

## Scope
- This file applies to the whole Git repository and any current checkout of it. The repository was renamed from the earlier `brainwav.io` directory.
- This repo is an Astro portfolio/proof site. Treat source, scripts, stored reference captures, generated screenshots, and package scripts as the local evidence surfaces.
- This checkout has root `AGENTS.md` and `CODESTYLE.md`; a deeper `AGENTS.md` overrides this guidance only inside its own subtree.

Use root npm workspaces for the private guide in `apps/brand` and draft assets in `packages/brand-kit`. Keep the published portfolio at the root. Check the preview with `npm run test:brand` and keep its output out of the portfolio release.

Before any brand or studio design work, open
`packages/brand-kit/taste/style-at-a-glance.png` and look at it, then read
`packages/brand-kit/DESIGN.md`. The guide and public portfolio share the React
and Tailwind shadcn/ui components in `packages/brand-kit/ui`. The portfolio
renderer may bundle these components, theme styles and selected artwork.
Keep guide routes, lab captures and private design notes out of root `dist/`. After
editing a brand or studio screen, run `npm run brand:check` and follow each message.
Claude Code runs it after every edit through `.claude/settings.json`. Never add to
`packages/brand-kit/scripts/styles-baseline.json` to make a new problem pass.

## Operating Posture
- Read current files before editing. This checkout often has active portfolio-parity work in progress; preserve unrelated dirty or untracked changes.
- Prefer repository scripts and stored artifacts over memory or visual impressions. Do not claim visual parity, CI state, hosted readiness, or PR state without checking that lane in the same closeout window.
- Keep generated/runtime outputs local unless the user explicitly wants them shipped. In particular, keep Playwright scratch under .playwright-tmp/ and .playwright-cache/, and treat ad hoc screenshots or recordings under artifacts/ as evidence artifacts rather than default source changes.
- For visual work, verify the affected route(s), not only the homepage hero. When a request compares against the Jose Ocando reference or site-wide presentation, inspect the relevant top-level surfaces such as /, /now, /proof, and affected work pages before closing the claim.

## Codestyle
- For technical work, read and follow the repository-local [CODESTYLE.md](./CODESTYLE.md) and use its verification commands for the affected scope, then use the global Codex codestyle front door at `/Users/jamiecraik/dev/configs/codex/instructions/CODESTYLE.md` only as the fallback when the local file is unavailable.
- After the front door, open only the codestyle module that matches the task surface and keep repository-specific overrides in the project override module.
- If neither codestyle front door can be read, report codestyle guidance as blocked and continue only from discovered AGENTS.md files, local code patterns, and explicit user instructions.

## GitHub community defaults

Follow the shared [code of conduct](https://github.com/jscraik/.github/blob/main/CODE_OF_CONDUCT.md),
[security policy](https://github.com/jscraik/.github/blob/main/SECURITY.md)
and [support guide](https://github.com/jscraik/.github/blob/main/SUPPORT.md).
Use the local intake links for Linear work and private reports.

GitHub override: .github/ISSUE_TEMPLATE/config.yml | Routes work to the portfolio Linear project and security reports to private intake | jscraik | Retire when shared intake provides both routes and disables blank issues.

GitHub override: .github/PULL_REQUEST_TEMPLATE.md | Records release mode, evidence and the Linear decision used by the portfolio gates | jscraik | Retire when the gates accept the shared template with the same evidence.

GitHub override: CONTRIBUTING.md | Defines portfolio branch naming, Harness checks and review artefacts | jscraik | Retire when shared contributor guidance routes contributors to these project checks.

## Project Pointers
- `src/styles/editorial-theme.css` owns the charcoal portfolio theme and
  `src/styles/light-theme.css` the approved light one, set with
  `<BaseLayout theme="light">`. Only the SkillsProof demo page
  still uses the charcoal theme.
  In both,
  keep product demo interfaces isolated. Map artwork by content identity rather
  than overridable destination URLs, and normalise route keys used by CSS.
  The home page uses `HomeProjects.astro` and the Work page uses
  `WorkProjects.astro`. Each case study has its own component in
  `src/components/work/`. The SkillsProof browser demo keeps the portfolio
  footer and has its own navigation. Its inspector keeps native-style typography and explicitly labelled fixture data.
- Portfolio navigation uses native route links and a static background. Keep
  navigation validation aligned with that behaviour; do not restore the retired
  moving/reparented highlight when adjusting the shared shell.
- Optional private development inspectors must not enter the site install or
  CI credential contract. Keep their removal and focused operator tests aligned.
- Motion belongs to the private guide’s handover example. Follow the
  [Lapse setup](apps/brand/README.md#inspect-motion-locally) for animation
  review. Pin Lapse in `apps/brand/lab/inspector/package.json` and keep the
  generated inspector lockfile local. Only the root npm lockfile belongs in Git.
- package.json is the source of truth for npm scripts. Re-read it before choosing validation commands.
- Browser security remediation uses `scripts/lib/patched-chrome.mjs` for installed
  Chrome selection, sandboxed local launches and the security-version floor. Run
  `npm run test:patched-chrome` for its synthetic rejection checks;
  the runtime owner must still verify any external CDP executable and fresh profile.
  Use the guarded fixture for Playwright specs and retain its headed option for
  local debugging. CDP callers close only contexts they created.
- Read `docs/agents/00-architecture-bootstrap.md` when changing schemas, route
  coverage, motion infrastructure, development tooling, dependencies, or tracked
  diagrams. Stored diagrams are historical references; automatic generation is retired.
- Read `docs/implementation-notes/jose-parity-guardrail.md`,
  `docs/decisions/2026-07-31-freeze-jose-reference-authority.md`, and
  `docs/reference/jose-ocando/README.md` only for Jose-reference, parity, or
  stored-capture work. Static capture proves availability, not visual parity.
- For source, CSS, HTML, JavaScript-budget, render-flow, smoke, visual, or
  accessibility changes, select the matching repository validator or test from
  `package.json`. Keep route-specific editorial spacing in
  `src/styles/route-rhythm.css`; no diagram generator is required.
- `.circleci/config.yml` owns pull-request validation and the main-only
  `publish-pages` job in `pr-pipeline`. Pair that contract with
  `docs/decisions/2026-08-02-circleci-cloudflare-pages-direct-upload.md` and
  keep CircleCI context, Cloudflare custom-domain, and local artifact claims
  separate.
- Linear remains the issue intake route. Keep its project URL synchronized across
  `harness.contract.json`, `package.json` (`bugs.url`), and
  `.github/ISSUE_TEMPLATE/config.yml`. Task branches and PRs can be created without an issue key.
- `.codex/skills/` contains explicitly pinned workflow skills; review their source
  commit before treating a skill addition as project governance.
- Read `docs/agents/07b-agent-governance.md` when selecting delegation,
  persistent coordination, operator-projection changes, or PR delivery.

## Browser testing and Playwright

- Use the built-in browser first for visual inspection, interaction
  testing and responsive layout verification.
- Never launch Chrome, Chromium or a Playwright browser directly
  from a sandboxed shell.
- If the built-in browser fails, Chromium crashes, or a test requires
  Playwright, reuse a working `BROWSER_WS` address already supplied
  by the user during the current session.
- If no working address is available, ask the user to start a
  Playwright browser server in their own terminal.
- **Always provide the complete, ready-to-paste terminal command
  in the same message as the request.** Never ask the user for
  `BROWSER_WS` without supplying the command first.
- Replace `<absolute-project-path>` with the actual absolute path
  to the active project before presenting the command. Never leave
  placeholders for the user to complete.

  ```bash
  cd "<absolute-project-path>" && node --input-type=module -e '
  import { chromium } from "playwright";
  const server = await chromium.launchServer({
    host: "127.0.0.1",
    channel: "chrome",
    headless: true
  });
  console.log("BROWSER_WS=" + server.wsEndpoint());
  '
  ```

- Tell the user to leave the terminal running and paste the
  resulting `BROWSER_WS=ws://...` line into the conversation.
- Connect exclusively using `chromium.connect()` with the supplied
  address. Never substitute `chromium.launch()`,
  `chromium.launchServer()` or `connectOverCDP()` in agent-executed
  testing code.
- Keep the WebSocket address out of project files, Git, logs,
  documentation, screenshots, reports and persistent memory.
- If the connection expires or becomes unavailable, provide the
  complete terminal command again before requesting a fresh address.
- Do not install browsers, change browser permissions or introduce
  additional dependencies without user authorisation.
- Continue independent validation while waiting for the browser
  connection.
- Record browser automation, responsive viewport emulation,
  physical-device testing and hosted verification separately.
  Never claim physical-device or hosted verification from local
  browser emulation alone.
- When testing is complete, close agent-created pages and browser
  contexts, disconnect from the server and tell the user when
  they can safely stop it with Ctrl+C.

These rules govern agent testing across this project. Treat CDP-only and
local-launch fixtures as operator tools. If a check requires either route,
record it as blocked for agent execution and use the nearest safe fallback.

## Validation
- Run the narrowest proving check first, then widen when the change affects shared styling, route behavior, generated artifacts, or user-visible design.
- For docs or instruction-only edits, at minimum verify the touched paths and links with rg/test -f, then run the smallest relevant repo check when practical.
- For a Codestyle audit in Codex, set the shell tool's working directory to the
  checkout root. Run each check in its own tool call. Use
  `mise exec -- node --version` to confirm the contributor pin in
  [`.mise.toml`](./.mise.toml), then run
  `mise exec -- npm run codestyle:validate -- --fast`.
  For built-output checks, run `mise exec -- npm run validate:source`.
- For dependency checks, run `mise exec -- npm run audit -- --fetch-retries=0`
  and `mise exec -- npm run audit:tooling -- --fetch-retries=0`. Use `mise exec`
  for the project runtime in place of inline `PATH` assignments, which the
  Codex shell hook blocks.
- Run `npm run test:operator-workflow-contract` after changing CircleCI's
  Node bootstrap. Keep the executor runtime and mise pin aligned.
- Run `npm run test:operators` after changing delivery scripts or hooks. The
  pull-request `operator-tests` job runs the same checks.
- If the pinned Node is unavailable, run `mise which node` to diagnose the
  repository's setup. If mise reports a trust or install blocker, report the
  runtime-dependent checks as blocked. Keep CI image lookups scoped to image
  changes and use a separate, literal registry query for each tag that needs
  checking.
- Use `npm run validate:fast` for ordinary Astro, source, CSS, or content edits;
  `npm run validate:source` for built-output semantics;
  `npm run test:smoke` for route output or page wiring; and
  `npm run validate:rendered` for layout, visual flow,
  accessibility, or viewport behavior. Run `npm run validate:site` for release
  preparation or broad site-quality proof. Add focused validators named in
  `package.json` when the touched surface requires them.
- Run `npm run validate:page-surfaces` for page backgrounds, section surfaces,
  or spacing bands. Run
  `npm run validate:astro-anti-patterns` for component markup, hydration,
  scoped or responsive CSS, and animation-rule changes.
- Run `ASTRO_TELEMETRY_DISABLED=1 npm run build` when output generation matters,
  and `npm run check` when Astro or TypeScript diagnostics are relevant.
- For Jose-reference or parity-claim work, run:
  - npm run validate:jose-claim-boundary
  - npm run test:jose-parity-measurements
  - REFERENCE_BASE_URL=https://www.joseocando.com CANDIDATE_BASE_URL=<local-url> npm run test:jose-parity before claiming visual match.
- If Playwright or browser-rendered validation is blocked by sandbox/runtime permissions, report blocked with the exact command and blocker, run the nearest meaningful static/build fallback, and do not claim visual parity.
- Keep source, build, static and HTML checks in the managed sandbox. Use
  [Browser testing and Playwright](#browser-testing-and-playwright) for rendered
  checks. For host verification use an immutable trusted artifact. Do not
  host-execute a dirty checkout, add `--no-sandbox`, widen filesystem roots,
  enumerate browser tabs or reuse authenticated profiles. A browser connection
  proves neither CLI authentication nor provider credentials.
- Report validation as exact commands with pass, fail, or blocked, plus what the evidence proves and does not prove.
- For changes to the tracked environment projection or debt validator, add a
  focused contract test. Inspect newly visible debt before updating the
  baseline, and never use a baseline update to conceal debt introduced by the
  current delivery.
- For dependency or lockfile changes, run the production audit before push.
  Verify the separate Lighthouse launcher ranges with `mise exec -- npm ls chrome-launcher`
  when updating tooling overrides.
  Align `docs/agents/00-architecture-bootstrap.md` and
  `docs/agents/07b-agent-governance.md` with the manifest and lockfile.
  Update this file alongside changes to agent governance. Stored diagram
  projections are historical and do not require a release check.
- Keep Astro at `7.4.7` or later for the production audit. Preserve the existing
  audit thresholds when updating Astro or its lockfile.

## Visual Reference Work
- Preserve Jamie's site identity while using Jose Ocando as a structural reference. Do not replace source content or brand direction with copied benchmark content.
- Use stored Jose artifacts in docs/reference/jose-ocando/ for repeatable inspection before re-capturing the live site.
- When the browser or preview looks stale, restart on a fresh local port and re-check the exact section before claiming the issue is fixed.
- A generated screenshot/contact sheet is evidence that rendering occurred; it is not by itself evidence that geometry, typography, spacing, backgrounds, or motion match the reference.

## Subagent Contract
- Use subagents only when the user explicitly asks for delegation or parallel agent work, or when repo instructions require a review swarm.
- Before delegating, verify path-dependent inputs and keep prompts narrow. The coordinator remains responsible for synthesis, validation evidence, and closeout.
- Artifact-producing delegated work must end with WROTE: /absolute/path/to/artifact.md; verify the artifact exists and is non-empty before treating the task as complete.
- Classify delegated validation failures before remediation as introduced by current patch, pre-existing, unrelated dirty worktree, environment/tooling failure, or user-owned config drift requiring explicit approval.

## Context Ledger
- Root: Astro portfolio purpose, dirty-worktree preservation, artifact hygiene, codestyle fallback, validation routing, Jose parity claim boundary, and compact subagent coordination rules.
- Context pointers: package.json, docs/decisions/2026-07-31-freeze-jose-reference-authority.md, docs/implementation-notes/jose-parity-guardrail.md, docs/reference/jose-ocando/README.md, scripts/jose-parity-measurements.mjs, scripts/validate-page-surfaces.mjs, scripts/validate-jose-claim-boundary.mjs, scripts/smoke-pages.mjs, and tests/**.
- Supplemental: generated screenshots, recordings, runtime cards, Playwright reports, and ad hoc artifacts unless the user explicitly asks to promote them.

- When explaining something to the user, use the `visualize` skill when a diagram materially improves the explanation.

## CircleCI governance

CircleCI runs `native-risk-policy-gate` on pull requests and `native-docs-gate`
on pull requests and main. Production publication depends on successful native
docs validation. The PR-only release rehearsal verifies this dependency without
a production context.

Keep Bot Fight Mode enabled. The publisher verifies the canonical Pages deployment.
Before anyone approves `verify-live-pages`, check all three public routes in a
fresh browser against the workflow SHA. Follow the
[browser sign-off procedure](./docs/decisions/2026-08-02-circleci-cloudflare-pages-direct-upload.md#browser-sign-off).
Keep browser evidence separate from the 15-minute uptime check.

The separate advisory OSV job uses the root lockfile inventory in .osv-audit.json. The required typecheck status and production release prerequisites remain independent of that job.

The main-only publication executor installs `jq` when it is missing and verifies
it before `validate:source`. The release rehearsal does not run that bootstrap,
so the hosted `publish-pages` run is its first live check.
