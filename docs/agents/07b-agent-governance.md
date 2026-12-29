# Agent governance

Read this document when a task selects delegation, persistent coordination,
operator-projection changes, or PR delivery. Ordinary local implementation does
not require loading this governance detail unless one of those boundaries is
reached.

## Scope and handoff

For tooling updates, verify the npm lockfile with both `npm run audit` and
`npm run audit:tooling`. Use `npm ls chrome-launcher` to check the separate
Lighthouse CI and Lighthouse dependency ranges before reporting local results.

When handing off environment changes, report the tested revision, the mise
trust scope and the outcome of the real preflight separately from fixture
results. Keep CI, publisher access and deployment evidence separate. A local
Harness attestation covers only the environment in which it ran.

The approved editorial theme is a portfolio presentation change. Preserve
product-demo styling and public content; any later Ask assistant needs its own
source, privacy, abuse-control and release acceptance evidence. Coordination
or a prototype does not authorise publishing an AI feature.

When removing optional private development tooling, remove unused CI credential
handling and update its focused operator contract tests in the same release.

Agents work only on the approved task slice and preserve unrelated dirty state.
For portfolio operator work, keep task code in a dedicated worktree and retain
the primary checkout for its owner. A reviewer may identify findings, but the
coordinator owns scope reconciliation, validation evidence, and delivery.

## Local brand preview

The root dev dependencies include `@shadcn/lint` and Oxlint for the private guide. `npm run brand:check` runs the React rules and the repository checks for Astro, CSS and shared controls. `npm run test:brand` includes both checks in the CircleCI brand job.

For changes in `apps/brand` or `packages/brand-kit`, run `npm run test:brand`
from the root. Report the guide checks separately from portfolio validation.
When the root workspace or lockfile changes, build both with `npm run build:all`.
Keep `apps/brand/dist/` out of the root portfolio release. The npm private
flag prevents package publication but the source is visible in the public repo.

## PR readiness

PR readiness is a separate hosted lane. Before creating or updating a pull
request, create a repository-relative scope file and run the configured
readiness phase for the current branch and HEAD. Local tests, a clean isolated
worktree, or a prior review do not prove current hosted checks, current-head
review, resolved conversations, or merge state.

The Linear project URL is synchronized across the Harness contract, package
metadata, and GitHub issue intake. Issue linkage is optional for branches and PRs.

For the solo-maintainer workflow, use the hosted human approval quorum. When
that quorum is zero, no independent current-head human approval is required.
A non-zero quorum requires that many independent current-head human approvals.
A waiver of any other requirement needs an explicit policy exception and does
not become an independent approval. Keep current local validation, hosted checks,
review artifacts and merge readiness as distinct evidence
lanes.

Codex's authenticated current-head completion summary is a supported review
artifact even when no formal review submission is created. Artifact presence
does not replace the global update receipt's verdict, reaction and concern checks.
CodeRabbit's authenticated current-head chat reply is also a supported local
artifact when its complete recognised layout contains an explicit no-findings
statement. Global update receipts still own clearance and later-concern checks.
Formal artifacts require exact bot logins/types, positive actor and review IDs,
the current head, the exact PR review URL and an allowed review state; a human
account with provider-like words in its name cannot satisfy either bot lane.
The local merge gate consumes and live-revalidates the global update receipt.
Artifact presence alone cannot produce a passing merge-readiness result.

CodeRabbit review includes the npm lockfile, authored image assets and committed
visual snapshots through exact default-ignore overrides in `.coderabbit.yaml`.
Keep those overrides distinct from ordinary include patterns: a broad include
does not override the provider defaults. Build output, dependency directories
and scratch artifacts remain excluded. Review eligibility does not prove the
provider inspected a binary; verify its published coverage and limitations.

## Evidence format

For guarded Chrome changes, record the exact fixture or renderer check and
whether it ran with a verified browser. A passing synthetic contract covers
the launch controls and context ownership. Rendered parity requires a
separate sandboxed capture against the same candidate revision.

Report command evidence with its scope and result:

```text
Command: <exact command> -> pass|fail|blocked (<reason>)
```

When a tool or permission prevents execution, state the blocker and nearest
meaningful fallback without describing the unavailable lane as proved.

Project-local skills and operator projections remain bounded governance inputs:
record their pinned source or contract when they enter a delivery scope, and do
not treat generated receipts as approval or hosted-state evidence.

When changing an operator projection or its validation gate, keep the action
contract and the debt baseline reviewable: add a focused regression test,
inspect newly discovered debt, and baseline only existing findings. This does
not replace hosted PR readiness, review, or merge evidence.

The diagram dependency and mandatory refresh gate were retired at Jamie's
request on 18 October 2026. Preserve stored projections as historical references;
do not install the tool or require generation for source changes. Keep affected
architecture and governance documentation aligned before push. Historical
diagrams do not prove the current source graph or replace hosted review evidence.

When a source-quality validator or focused regression fixture adds a node to
the tracked architecture projections, keep `AGENTS.md` and the architecture
bootstrap guidance aligned with the validator entrypoint and its proof scope.
The CSS simplification fixture follows the same rule: its selector-removal
assertions and the shared shell gradient contract must remain named in both
surfaces when the stylesheet or route markup changes.
The architecture bootstrap is the durable owner for portfolio schema,
public-route inventory, shared motion, development-only tooling, and diagram
projection boundaries. When any of those mechanisms change, agents must update
that bootstrap with the implementation and keep this governance surface and
root `AGENTS.md` aligned before push.

Route-specific editorial rhythm belongs in `src/styles/route-rhythm.css`, not
the shared shell. Keep its selectors scoped to the owning route and run the
rendered validation contract when that stylesheet changes.

Portfolio navigation uses native route links with a static background. Its
source and browser contracts check stable geometry and consistent destinations;
the retired moving/reparented highlight is not a required parity mechanism.

For Jose parity work, the stored bundle and its accepted decision record are
the design authority. Current-live comparisons remain advisory evidence, and
agents must not silently refresh the bundle, weaken mismatch budgets, or turn
identity-specific copy and imagery into the structural comparison oracle.

Dependency remediation must preserve the existing audit thresholds. The earlier
Vite `8.1.6` override was removed once Astro resolved a patched Vite release.
Astro `7.4.7` is the minimum release that clears both advisories reported by
the production audit. Keep the manifest and lockfile on a patched release.
Keep dependency notes in the architecture bootstrap aligned with the manifest
and lockfile. Update root `AGENTS.md` and this file together for governance
changes. For the SVGO override, verify both parser paths with `npm ls css-what`
and exercise SVG optimisation before promotion.
The architecture bootstrap records the scoped FTP override and Puppeteer pin;
preserve their adapter compatibility proof when updating those dependencies.

The shared portfolio shell is a route-independent governance boundary:
`src/styles/shell.css` owns the header, navigation background, and footer
surfaces, while route-local styles keep each page canvas on the neutral paper
token. Agents follow the browser rules in `AGENTS.md` for rendered checks: the
built-in browser first, then a Playwright server the user starts, reached with
`chromium.connect()`. The Chrome/CDP route is an operator tool. Serve the exact
candidate artifact first; the app HTTP port and the browser connection are
separate evidence lanes.

Check the home page and Work page project lists separately. The
SkillsProof demo has its own navigation and an isolated inspector.
Its stage selections and example refreshes must preserve fixture evidence, and copying a command must
never execute it. Native captures and browser fixtures retain their explicit
synthetic-data and integration limitations.

The browser-security helper `scripts/lib/patched-chrome.mjs` guards installed
Chrome launches and the numeric security-version floor. It does not attest an
external executable, profile or sandbox flags: the approved CDP runtime owner
retains those checks. Staged browser-remediation PRs are intermediate changes,
not completion or adoption evidence until the full integration is validated.

The governance executor checks Node's LTS status and version before linking
the installed runtime into mise. Verify that both paths resolve to the same
executable when troubleshooting setup failures.

CircleCI validation and Cloudflare Pages publication are separate hosted
evidence lanes. The `pr-pipeline` workflow validates pull requests, including
the `security-scan` job and the report-only `snyk-dependency-scan` job. Its
main-only `publish-pages` job validates and uploads the checked-out `dist/`
artifact through the restricted `cloudflare-pages-production` context after
the required source, audit, security, and dependency jobs succeed.

The publisher verifies the active domain and the exact production deployment
before and after checking its HTML. A maintainer must check the same revision
in a browser at `jscraik.com` and approve `verify-live-pages` before
`release-portfolio` runs. The approval has no production credentials.
Keep the [browser sign-off evidence](../decisions/2026-08-02-circleci-cloudflare-pages-direct-upload.md#browser-sign-off)
with the workflow ID and full commit. Never infer approval from the upload.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:468a1d6cd32bb5f0424058d0238cbd8baaa79aa120679da85d1e9d7330e19019 -->

The publication executor provisions jq if missing and verifies it before source
validation. The native release rehearsal validates the publication job graph;
it does not run the jq bootstrap. The bootstrap has no local automated check,
and its live installation remains unverified until the hosted `publish-pages`
run.

<!-- /coderabbit-ai-generated:v1 -->

A local build or a passing PR check does not prove
that the Pages context, custom domain, or hosted deployment is ready.

## Native governance pilot

Compare the new CircleCI checks with the existing jobs at the same PR head. A green run covers the candidate it evaluated. Before retiring the old docs job, verify companion updates and account for its metadata, lifecycle, contradiction and release-path checks. Keep the existing required checks during the pilot.

The native docs pilot checks companion documents, metadata, lifecycle and policy consistency. Use the companion release rehearsal to verify the production dependency graph on the same pull-request head. The current production docs prerequisite and GitHub required checks still apply.

## Brand workspace dependencies

The guide and portfolio share React, Tailwind CSS and shadcn/ui controls.
The guide loads Motion for the handover comparison. The optional
`@aiforui/lapse` development dependency uses an exact version under
`apps/brand/lab/inspector`. Keep its generated lockfile local because the
shared OSV runner accepts only public npm sources. The workspace install
and CI need no credentials for it. Keep guide pages, the inspector and lab captures out of
the portfolio release. After changing the workspace packages or the
SVGO override pins, run `npm run test:brand`, `npm run build` and both
dependency audits. When the lockfile changes, also run `npm run build:all`,
as described in "Local brand preview".

## Advisory OSV dependency audit

The `osv-audit` CircleCI job is advisory and runs on pull requests. It reads the
lockfiles listed in `.osv-audit.json` with a runner pinned from `jscraik/.github`
and stores its evidence as a CircleCI artifact. The command
`npm run test:operator-workflow-contract` compares that list with the npm
and uv lockfiles Git tracks or reports as untracked. No required check or
production release job depends on the audit. The runner is pinned to the draft commit from
jscraik/.github#42, which reads npm workspace entries; repin to the merged commit
once that pull request lands.
