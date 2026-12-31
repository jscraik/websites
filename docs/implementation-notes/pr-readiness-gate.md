# Strict Pull Request Readiness Gate

## Decision

Pull request creation and merge preparation must use an explicit readiness gate. The gate is `scripts/validate-pr-readiness.mjs`, exposed as:

```sh
npm run validate:pr-readiness -- --phase pre-pr --base origin/main --scope-file <scope-file>
```

The default is strict: any blocker produces a non-zero exit code. `--report-only` is available for diagnostics, but it must not be used as creation or merge proof.

## Proof lanes

The gate keeps local and hosted evidence in one machine-readable receipt while retaining their boundaries:

- `pre-pr` verifies the current remote base and tracked-branch head ancestry, changed-file scope, and dirty-worktree boundary before a PR is created.
- `merge` verifies the hosted PR is open and non-draft, its base and head are available, its merge state is current, and its base is an ancestor of the current head.
- `merge` also resolves an active required-status-check configuration from repository rulesets or branch protection for the protected integration branch, then compares every required context with the current reported check result.
- `merge` reads the required human approval count from active GitHub rulesets and branch protection, taking the strongest applicable count. Zero permits the solo-maintainer workflow; a configured non-zero count still requires that many independent current-head human approvals. Missing or malformed policy evidence blocks readiness. Codex and CodeRabbit review evidence remain separate requirements. Reviews attached to an older head do not satisfy the gate.
- A PR whose base is another feature branch is treated as stacked. Its parent PR must be discoverable by base branch and be merged before the child is ready.
- Both phases require an explicit scope manifest (or equivalent `--allow-path` patterns) and reject unapproved dirty paths.

Passing local checks do not prove hosted review or CI state. Passing hosted checks do not prove that unrelated local dirty files were excluded. The gate reports each lane separately so a closeout can state exactly what remains blocked.

Formal bot artifacts require the exact provider login, Bot account type,
positive actor/review IDs, current commit, exact PR review URL and an APPROVED
or COMMENTED state. Human accounts with provider-like names, stale reviews,
pending/dismissed reviews and requests for changes cannot fill either bot lane.
The merge gate compares two snapshots of GitHub comments and formal reviews.
It requires stable clean verdicts for the current head, a complete inventory
of resolved threads and a final head and base check. A newer provider concern
blocks clearance. Codex can refresh its summary after a concern. CodeRabbit
must provide a clean reply or verified full review. Re-run the gate after
the updated verdict is visible. A missing or ambiguous verdict blocks merge.

For `review_verdict_missing`, check both providers. Look for exactly one
authenticated Codex summary on this PR for the full current head SHA. Its
code review must be completed with both finding flags explicitly false.
Unknown flags require verified split receipts. Conflicting results block clearance. Check the latest
provider comments and formal reviews for later concerns. Resolve any findings,
obtain a current verdict through the approved process and rerun the merge
command after updates settle. Both snapshots must agree on the same comments,
authors, timestamps, URLs and bodies. Passing CI alone cannot supply a verdict.

For CodeRabbit, compare the authenticated reply
with the [accepted reply fixture](../../scripts/test-pr-readiness.mjs).
The parser expects the generated reply header, the exact sentence
`No findings for <full SHA>.` with the current lowercase commit ID, and
the automated AI footer. The sentence alone cannot clear the gate. Request
a fresh provider verdict through the approved review process. Never paste
or edit a reply to simulate provider evidence.

## Scope manifest

Use a short-lived, reviewable manifest for each PR boundary. The schema is `portfolio-pr-scope/v1`:

```json
{
  "schema_version": "portfolio-pr-scope/v1",
  "allowed_paths": [
    "scripts/validate-pr-readiness.mjs",
    "scripts/lib/pr-readiness-boundaries.mjs",
    "package.json",
    "docs/implementation-notes/pr-readiness-gate.md"
  ],
  "excluded_paths": [
    ".harness/runtime/",
    "artifacts/",
    "dist/",
    "node_modules/"
  ],
  "dirty_allowed_paths": [
    ".harness/runtime/codex-preflight-status.json"
  ],
  "max_files": 20
}
```

`allowed_paths` is checked against the PR's changed files. `excluded_paths` is an explicit stop condition, even when a path would otherwise match an allowed prefix. `dirty_allowed_paths` is checked against `git status --porcelain=v1 -z`; it is intentionally separate from PR scope so generated runtime receipts cannot silently become part of a PR.

Do not commit a manifest containing a broad wildcard merely to make the gate pass. Keep the manifest in a temporary path or add a narrowly scoped project artifact when the boundary itself needs review.

## Hosted command

For a current hosted PR, run:

```sh
npm run validate:pr-readiness -- \
  --phase merge \
  --pr <number> \
  --repo <owner/repo> \
  --scope-file <scope-file> \
  --json
```

The JSON output has schema `portfolio-pr-readiness/v1` and includes `ancestry`, `stack`, `reviews`, `checks`, `scope`, `dirty_worktree`, and a severity-neutral `blockers` array. A blocked result is evidence that creation or merge readiness is not established; it is not evidence that the source code itself fails its ordinary validation suite.

For a native summary, require a successful CodeRabbit app check linked to
this PR, exact base-to-head coverage and an explicit no-actionable-comments
result. Paused, filtered and incremental reviews cannot establish clearance.
Both reads must identify the same check and unchanged summary.

For split Codex receipts, verify distinct bot comments for code and security
against a completed summary for both reviews. Resolve the abbreviated commit
through GitHub and require the full PR head. Reject changed or ambiguous
receipts and newer concerns. A missing proof keeps the gate closed.

## Compatibility and rollback

The local gate ignores an existing `~/.codex/scripts/pr-readiness.py`.
Operators can leave it installed. This gate no longer requires
`--write-receipt`. Native summaries and separate receipts need independent
proof before they can be accepted. Keep the gate closed when proof is missing.

For a squash merge, obtain the merge SHA from the merged PR, then run
`git fetch origin main`, `git switch -c revert-readiness origin/main` and
`git revert -S <merge-sha>`. Review the entire diff, including dependency
changes, and submit it through a regular PR. The previous gate reports
`global_review_clearance_missing` when the old verifier or its receipt is
unavailable. Check the result before relying on the restored workflow.

## Failure policy

The gate must fail closed when it cannot read a required surface. Examples include missing Git ancestry, an unreadable scope manifest, unavailable hosted PR metadata, unavailable reviews or checks, no configured required checks, stale-head review evidence, a missing stacked parent, or an unapproved dirty path. Use the exact command and blocker code in the closeout so the next iteration can repair the correct boundary rather than re-running unrelated tests.
