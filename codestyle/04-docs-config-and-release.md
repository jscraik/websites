# Portfolio documentation and configuration

Update the owning repository guide when a command or expected output changes. Use `npm run docs:codestyle` to check this pack with the repository’s British English substitutions and portfolio vocabulary. The staged-docs Vale hook uses `npm run docs:lint` for its selected paths. Verify the codestyle manifest with `npm run codestyle:parity`.

Keep [coding-policy.json](../coding-policy.json) aligned with its [schema](../contracts/coding-policy.schema.json). Run `npm run coding-policy:validate` after routing edits. Keep [the PR template](../.github/PULL_REQUEST_TEMPLATE.md) aligned with `npm run validate:pr-template`.

[CircleCI](../.circleci/config.yml) owns the main-only Pages upload. Keep it aligned with the [publication decision](../docs/decisions/2026-08-02-circleci-cloudflare-pages-direct-upload.md).
