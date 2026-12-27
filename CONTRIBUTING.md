# Contributing

For a local preview, start with the [portfolio quick start](README.md#quick-start)
or the [brand guide](apps/brand/README.md). For a change you plan to submit,
follow the [task workflow](WORKFLOW.md) from worktree setup to review.

Use [Linear](https://linear.app/jscraik/project/harness-cockpit-routing-7e06204c08ff)
for bugs and feature requests. Report security issues through the
[private security channel](.github/ISSUE_TEMPLATE/config.yml). Keep sensitive
details out of public pull requests.

## Table of Contents

- [Minimum workflow contract](#minimum-workflow-contract)
- [Why this workflow exists](#why-this-workflow-exists)
- [Branching and PR rule](#branching-and-pr-rule)
- [Branch name policy](#branch-name-policy)
- [Required pre-merge gates](#required-pre-merge-gates)
- [Required tooling baseline](#required-tooling-baseline)
- [Project Brain workflow](#project-brain-workflow)
- [Repo-local verification wrapper](#repo-local-verification-wrapper)
- [Repo-local harness wrapper](#repo-local-harness-wrapper)
- [Recommended security scanner baseline](#recommended-security-scanner-baseline)
- [Test runner artifact configuration](#test-runner-artifact-configuration)
- [Review artifacts requirement](#review-artifacts-requirement)
- [Credential-safe evidence snippets](#credential-safe-evidence-snippets)
- [Branch protection recommendation](#branch-protection-recommendation)
- [Native CircleCI governance](#native-circleci-governance)

## Minimum workflow contract

- Branch off `main` for every change.
- No direct push to `main`.
- Pull request required for every merge.
- Required checks must pass before merge.
- CodeRabbit + Codex review artifacts are required before merge.
- Review must be independent. The coding agent cannot approve its own PR.
- Merge only after all gates pass.
- After merge, check ownership and remaining changes before authorised cleanup.

## Why this workflow exists

This workflow keeps delivery auditable, reversible, and consistent even for solo development.

## Branching and PR rule

1. Create a dedicated branch and worktree with a lower-case task slug.
   Use `bash scripts/new-task.sh --prepare <task-slug>` for repository bootstrap.
2. Keep commits small and focused.
3. Open a PR to merge into `main`.
4. Do not merge until checks, reviews, and checklist items are complete.
5. After merge, confirm ownership and authorisation before removing the task branch and worktree.

Use the checked-in [PR template](.github/PULL_REQUEST_TEMPLATE.md).
[CircleCI's configuration](.circleci/config.yml) defines the validation jobs.
For changes in `apps/brand` or `packages/brand-kit`, run `npm run brand:check` as you
work and `npm run test:brand` before pushing. The `brand-guide` job runs the same tests.
Before reporting readiness, confirm which checks GitHub currently requires
and verify their results against the published head. See
[PR readiness](docs/agents/07b-agent-governance.md#pr-readiness) for the scope
file, receipt and independent review requirements.

## Branch name policy

- Use lower-case, kebab-case slugs.
- Issue links are optional. When there is a relevant Linear issue, reference it in the PR.
- Avoid `main`-like names and do not include secrets or personal information.

## Required pre-merge gates

Run these local checks from the task worktree with the pinned tools and
`jq` available. The last command checks the structure of the repository’s
`memory.json` file. It prints nothing on success.

```sh
bash scripts/validate-codestyle.sh
npm run check
test -f memory.json && jq -e '.meta.version == "1.0" and (.preamble.bootstrap | type == "boolean") and (.preamble.search | type == "boolean") and (.entries | type == "array")' memory.json >/dev/null
```

Also run the [checks for your change](WORKFLOW.md#2-prove-the-changed-behaviour-locally).
Before merge, verify the required hosted checks, review evidence and approval
count for the exact commit under review. A waiver needs an explicit policy
exception and cannot count as an independent approval.

## Required tooling baseline

CircleCI runs `npm run codestyle:foundation` before `npm run lint`.
The governance executor supplies Node. When updating the contributor pin,
align the image tag, LTS check and mise link in `.circleci/config.yml`.
Use the versions of Node, Biome and Vale pinned in `.mise.toml` to reproduce
those checks locally. The production job verifies jq before source validation;
missing or failed tool installation must stop publication. Run `mise exec -- npm run validate:source` separately
to build the site and check the generated routes.

Use [the tooling policy](docs/agents/02-tooling-policy.md) to diagnose mise
trust or runtime errors. The complete tool list lives in
[the mise configuration](.mise.toml). Verify the managed environment with
`bash scripts/check-environment.sh`. It checks tooling, repository files
and Harness attestation. A missing tool blocks the checks that depend on it.

When changing mise activation, run `bash scripts/test-environment-trust.sh`
first. This tests the handling of trust reports with a stand-in. Follow it
with the real environment check.

Keep the [Codestyle pack](CODESTYLE.md), its checksums and both validation
scripts together. Capture the results of `npm run codestyle:parity` and
`bash scripts/validate-codestyle.sh` in the handoff and PR.

## Project Brain workflow

- `harness init` scaffolds a Project Brain baseline under `.harness/`:
  - `.harness/README.md` as the tracked control-plane map and selective tracking policy.
  - `knowledge/INDEX.md`, domain folders (`cli`, `ci`, `governance`, `tooling`), `decisions/`, `quality/criteria.md`, and `review-log.md`.
  - `.harness/memory/LEARNINGS.md` as the repo-scoped learned-fixes ledger.
- Track curated Markdown and JSON contract files under `.harness`; ignore runtime, backup, database, cache, and bulk snapshot output.
- Treat `.harness/review`, `.harness/strategy`, `.harness/triage`, `.harness/features`, `.harness/ideate`, and `.harness/brainstorm` as secondary context until an admitted `.harness/linear`, `.harness/refactors`, `.harness/specs`, or `.harness/plan` slice references them.
- Repo-local preflight treats the Project Brain scaffold as required baseline paths.
- Run `./scripts/codex-learn analyze` to generate suggestions and refresh `.harness/knowledge/tooling/codex-learn-summary.md`.
- Promote repeated patterns into `rules.md` after 3+ confirmations; keep uncertain patterns in `hypotheses.md`.

## Repo-local verification wrapper

Run `bash scripts/verify-work.sh --fast` for required preflight and focused
Codestyle checks. Use `bash scripts/verify-work.sh` for the broader bundle.
For the preflight alone, run `bash scripts/codex-preflight.sh --stack auto --mode required`.

- Start a task with [the worktree helper](WORKFLOW.md#1-establish-a-task-worktree).
  If a fresh worktree skipped setup, run `bash scripts/prepare-worktree.sh`
  before the first push. Check the branch first. Setup can attach a detached
  checkout, update it, install dependencies and wire hooks.
- If the shared Git configuration check fails, inspect
  `bash scripts/check-git-common-config.sh` before any repair. A non-bare
  shared configuration must omit `core.worktree`. Coordinate any change
  with other worktree owners.
- For Codex sessions, prefer `./scripts/codex-enforced`. Keep learned overrides
  in `.harness/memory/` and review suggestions before applying them.
- Exercise the changed command or route directly. If blocked, record the
  reason and what the nearest available check actually established.

## Repo-local harness wrapper

Use `bash scripts/harness-cli.sh --help` to check CLI resolution. The portfolio
wrapper looks for `node_modules/@brainwav/coding-harness/dist/cli.js`.
If it is missing, check the workspace and its declared dependencies first.
Adding a development dependency changes the project and lockfile.

The [public registry fallback](docs/agents/02-tooling-policy.md#harness-fallback)
requires explicit opt-in with `HARNESS_CLI_ALLOW_NPM_EXEC=1`. It can download
a package. Keep ordinary portfolio checks on the root npm scripts.

## Recommended security scanner baseline

The managed tool list includes Gitleaks, Trivy and Semgrep. Check the
[CircleCI configuration](.circleci/config.yml) for the jobs that actually
run on your branch. Treat findings as blockers unless explicitly waived
with a reason. Keep external monitoring and snapshot uploads disabled
unless separately authorised.

## Test runner artifact configuration

CircleCI’s shared check job creates `artifacts/test-results/` and collects
reports from it. Configure a new test runner to write JUnit XML there.
For example, a Vitest job can use `vitest run --reporter=junit --outputFile=artifacts/test-results/junit.xml`.
Check that the report contains the expected tests. An empty directory
provides no test evidence.

## Review artifacts requirement

For the current PR head, include the following evidence. Check the
[accepted review formats](docs/implementation-notes/pr-readiness-gate.md#proof-lanes)
before treating a provider comment as a completed review.

- CodeRabbit review artifact (URL, report, or comment reference).
- Codex review artifact (URL, report, or comment reference).
- Confirmation that reviewer agent is independent from coding agent.

If a required review artifact is missing, block merge until it is added or explicitly waived by repository policy.

## Credential-safe evidence snippets

- Never use command substitution in commit messages, PR bodies, or evidence notes for secrets.
- Do **not** use `$(gh auth token)` (or similar) inside `git commit -m ...` / `gh pr create --body ...`.
- Use placeholders in text output:
  - ✅ `$GITHUB_TOKEN`
  - ✅ `${GITHUB_TOKEN}`
  - ❌ expanded token values
- If a token value is ever exposed in commit/PR text, treat it as compromised: rotate/revoke, rewrite history where applicable, and document remediation in the issue/PR.

## Branch protection recommendation

These recommendations describe proposed settings for `main`. Check the
active rulesets and branch protection for the actual requirements. Where
they overlap, the strongest applicable human approval count applies.

- Require pull request before merge.
- Allow `0` required reviewers for solo-maintainer repositories.
- Dismiss stale approvals when new commits are pushed.
- Require conversation resolution before merge.
- Restrict branch deletions.
- Block force pushes.
- If linear history is required, use squash or rebase merges.
- Require the app-bound status checks `ci/circleci: check` and
  `semgrep-cloud-platform/scan`.
- Require branches to be up to date before merge.
- Require code quality results with severity `all`.
- In public repositories, require `CodeQL` code scanning results with `high_or_higher` security alerts and `errors` alerts thresholds.
- Require workflows to pin third-party actions to full commit SHAs.
- Configure required checks workflows to run on both `pull_request` and `merge_group` when using merge queue.
- Block direct pushes to `main`.

## Native CircleCI governance

On pull requests, `native-risk-policy-gate` applies the medium risk ceiling.
`native-docs-gate` checks companion documentation on pull requests and main.
The production publisher requires that job to succeed. The release rehearsal
verifies the dependency on a pull request without a production context.

On `main`, compare the three public URLs with the checklist at the end of
`publish-pages`. Follow [browser sign-off](./docs/decisions/2026-08-02-circleci-cloudflare-pages-direct-upload.md#browser-sign-off)
before approving `verify-live-pages`. Leave the hold in place if any page fails.
To test this workflow locally, run `node --test scripts/test-release-smoke.mjs`
and `ruby scripts/check-circleci-docs.rb release`.

Run `node --test scripts/test-circleci-governance.mjs` and
`ruby scripts/test-circleci-docs.rb` to check the rules and release graph.

The `operator-tests` job runs `npm run test:operators`. Run it locally after changing
the delivery scripts, hooks or `.circleci/config.yml`.

For dependency changes, inspect the advisory OSV job and its artifact on the candidate run. The existing npm audit jobs continue to run.
