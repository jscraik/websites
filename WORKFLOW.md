# Portfolio workflow

Use this checklist for a change to the [public portfolio](README.md) or the
[private brand guide](apps/brand/README.md). The portfolio uses `jscraik.com`.
The npm package still has the name `brainwav-io`. Run commands from the root
of the checkout you intend to change.

## 1. Establish a task worktree

Check `git status --short --branch` and `git worktree list` first. If your
task already has a worktree, confirm the branch and continue there. Preserve
changes you do not own.

For a new task, replace `task-slug` with a short lower-case name. The helper
fetches the base, creates a branch and worktree, then runs setup. Setup can
install dependencies and configure hooks.

```sh
bash scripts/new-task.sh --prepare task-slug
```

Enter the worktree printed by the helper. Confirm the branch with
`git status --short --branch`. The older `--bootstrap` flag also works.

Before switching, merging or fast-forwarding, check the intended target.
This example checks the locally available `origin/main`.

```sh
bash scripts/preflight-branch-transition.sh --target origin/main --format json
```

A `blocked` result identifies untracked paths at risk of being overwritten.
Preserve the files and resolve ownership before continuing. A pass covers
those collisions only. The check does not fetch the target or move the branch.

## 2. Prove the changed behaviour locally

Start with the row that matches your change. Combine rows when a change
affects more than one area.

| Change | First checks | What to verify next |
| --- | --- | --- |
| Documentation | Check links and command names. Run Vale on the edited files. | Follow the changed steps. The staged docs hook checks only selected paths. |
| Portfolio copy | `npm run validate:portfolio-content` and `npm run validate:content-source-boundary` | Check the [listing and case study](docs/implementation-notes/content-source-boundary.md#where-to-edit-content) together. |
| Astro, TypeScript or CSS | `npm run validate:fast` and `npm run check` | Use `npm run test:smoke` for generated routes and `npm run validate:source` for built output. |
| Layout or interaction | `npm run validate:page-surfaces`, `npm run validate:astro-anti-patterns` and `npm run validate:rendered` | Check affected pages and viewports. Follow the [browser rules](AGENTS.md#browser-testing-and-playwright) for rendered validation. |
| Brand preview or kit | `npm run brand:check` then `npm run test:brand` | Inspect the changed study. For workspace or lockfile changes, also run `npm run build:all`. |
| Delivery scripts, hooks or CircleCI | `npm run validate:operator-contract` then `npm run test:operators` | Check the affected hook or job and the [CircleCI rules](CONTRIBUTING.md#native-circleci-governance). |
| Dependencies | Run both [dependency audits](docs/agents/06-security-and-governance.md#dependency-checks). | Check built output and record production and tooling results separately. |

For a standalone portfolio build, run `ASTRO_TELEMETRY_DISABLED=1 npm run build`.
Only the root `dist/` belongs in the portfolio release. A successful build
leaves visual quality, accessibility and hosted behaviour unverified.

## 3. Prepare a pull request

1. Review the diff against the intended base. Prepare the [PR body](.github/PULL_REQUEST_TEMPLATE.md)
   with the changes, evidence, outstanding risks and Linear decision.
2. Create a temporary [JSON scope manifest](docs/implementation-notes/pr-readiness-gate.md#scope-manifest)
   listing the intended repository-relative paths. Keep runtime files out of scope.
3. Before creation, run the strict check below. Replace `scope.json` with
   the path to the manifest. For a stacked change, use the actual parent branch.

```sh
npm run validate:pr-readiness -- --phase pre-pr --base origin/main --scope-file scope.json
```

Resolve each blocker before proceeding. The pre-PR check covers ancestry,
scope and local changes. After publication, verify the saved PR body and head,
collect [independent review evidence](CONTRIBUTING.md#review-artifacts-requirement)
and refresh the current-head update receipt. The global receipt takes a
newline-separated list of exact paths. Keep it separate from the local JSON
manifest. See the [receipt requirements](docs/implementation-notes/pr-readiness-gate.md#proof-lanes). Follow the
[hosted merge check](docs/implementation-notes/pr-readiness-gate.md#hosted-command)
before requesting a merge. A new commit requires fresh evidence.

## 4. Close safely

Record each result separately for local checks, browser tests, hosted CI,
reviews and publication. Use this format for commands.

```text
Command: <exact command> -> pass|fail|blocked (<reason>)
```

Keep receipts and generated output local unless the repository explicitly
tracks them. Preserve unrelated changes. Only remove a task worktree after
merge, with authority to do so and after checking for work still in it.
