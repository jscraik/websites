# Website tests and evidence

- `npm run test:content-source-boundary` exercises the content-source CLI on valid, prohibited, malformed, missing-input and log-failure fixtures.
- `npm run test:codestyle-structure` checks limits, invalid dependencies, correction, invalid syntax and unavailable inputs or parser.
- `npm run validate:fast` runs both suites and the current-source checker. `npm run validate:source` adds Astro diagnostics, build, route smoke checks and HTML output validation.
- `npm run validate:rendered` adds browser flow, JS budget, accessibility and visual checks. `npm run validate:site` is the broad site gate.

Use the affected [repo validation path](../AGENTS.md#validation). Record exact commands and pass, fail or blocked outcomes.
