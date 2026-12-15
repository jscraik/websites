# Retain npm for the Astro portfolio

Jamie Craik owns the website's contributor toolchain. As part of the Codestyle
0.2.0 foundation update, the website retains npm for dependency installation,
script execution, and advisory checks. Its [manifest](../../package.json),
[npm lockfile](../../package-lock.json), and [CircleCI jobs](../../.circleci/config.yml)
already use this path. The harness provisions pnpm for its own tooling.

Use the npm bundled with the pinned Node release in [.mise.toml](../../.mise.toml).
`npm ci` enforces install consistency with the committed lockfile. The lint,
typecheck, source and Pages jobs use the same npm script contracts as local
development. The existing `npm run audit` and `npm run audit:strict` commands
check the production dependency graph. An unavailable registry or a failing
audit leaves the audit evidence open. Use `npm run audit:tooling` to include development dependencies and record its outcome independently.

The formatting gate uses the pinned Biome executable and checks the content
source CLI, policy, structure checker, and their fixtures. The Vale gate
enforces the project's British English rules on the Codestyle pack. Extend the
scope only after checking the newly covered files and their existing callers.

Revisit this choice when the lockfile, supported Node line, audit scope, or
CircleCI package-manager path changes.
