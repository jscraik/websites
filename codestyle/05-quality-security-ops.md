# Quality checks and diagnostic ownership

The strict rule applies to the files named by `npm run codestyle:structure`. Both modes of `npm run codestyle:validate` run parity, foundation checks, fast validation and Astro diagnostics. Full mode also checks coding policy, changed files and repository debt.

`npm run quality:size` checks changed JavaScript and TypeScript under `src/`, `scripts/` and `tests/`. Add `-- --all` to include tracked and non-ignored untracked files in those directories. Implementation files have a 500-line limit. The legacy check uses complexity 10 and flags functions above 80 lines. That threshold tracks debt and grants no exception to the [function limits](./01-foundations.md). The size check measures test files against a separate 1,200-line limit.

`npm run quality:debt` checks for new or increased debt under `src/` and `scripts/`, including whole Astro file size. Its TypeScript parser has incomplete coverage of embedded Astro code. The size check suppresses known finding IDs. The debt check also compares measured values. A pass can leave existing violations. The baseline records the thresholds used at capture time. The current file limit comes from [the shared metrics](../scripts/lib/code-structure.mjs).

Inspect new or increased debt against the [committed baseline](../contracts/code-quality-debt-baseline.json) before refreshing it. Run `npm run test:code-quality-debt` for debt or environment-projection changes.

The content-source CLI issues one summary to stderr and saves it in a private `websites-content-source-*/failure.log` below Node's configured temporary directory. Success creates no log. The OS temporary directory owns cleanup. The caller owns any log copied for evidence.
