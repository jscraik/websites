# Content-source validation module

`npm run validate:content-source-boundary` starts the [CLI](../scripts/validate-content-source-boundary.mjs) at the repository root. The CLI loads package metadata, documentation and selected source text, then supplies the data and a path-existence check in one call to [`contentSourceFailures`](../scripts/lib/content-source-policy.mjs).

The policy owns dependency buckets, forbidden source patterns, required documentation and required collection and route paths. It returns an array of actionable findings. The CLI owns filesystem traversal, logging and status. A new forbidden import form belongs in the policy and requires no changes to CLI traversal or reporting.

An allowed import and complete collections return no findings and exit zero. A side-effect import of `pg` reports the path and line, records the failure log and exits one. Malformed JSON stops before source traversal. If logging fails, the original error remains visible and the exit code stays one. The operation is synchronous and read-only apart from the failure log.

The structure check enforces the policy's single named export, allowed CLI imports, and literal imports and re-exports of the private policy in JavaScript and TypeScript under `scripts/` and `src/`. Computed paths and imports in Astro files require review. Review changes against the actual caller and the rule that the policy owns. `npm run test:content-source-boundary` runs the real CLI on valid and rejected inputs.
