# Websites codestyle modules

Start at [CODESTYLE.md](../CODESTYLE.md). Existing module paths stay stable for direct links, policy routing and checksum verification.

- [Source structure](./01-foundations.md)
- [Portfolio browser scripts](./02-javascript-ui.md)
- [Portfolio route output](./03-rust-tauri.md)
- [Portfolio documentation and configuration](./04-docs-config-and-release.md)
- [Quality checks and diagnostic ownership](./05-quality-security-ops.md)
- [Astro presentation rules](./06-appendices-and-project-overrides.md)
- [Python-backed operator tooling](./07-python.md)
- [Astro and TypeScript boundaries](./08-typescript.md)
- [Portfolio HTML, CSS and accessibility](./09-web.md)
- [Repository shell entrypoints](./10-shell-bash-zsh.md)
- [npm and the Node runtime](./11-package-managers-pnpm-npm.md)
- [SkillsBar demo contracts](./12-swift.md)
- [Repository delivery](./13-git-workflow.md)
- [Content-source validation module](./14-patterns.md)
- [Portfolio runtime budgets](./15-performance.md)
- [Site dependencies and private tooling](./16-security.md)
- [Website tests and evidence](./17-testing.md)
- [Reviewing website changes](./18-code-review.md)
- [Website development workflow](./19-development-workflow.md)
- [Generated output and evidence](./20-go.md)

[coding-policy.json](../coding-policy.json) owns changed-file routing. Use `npm run coding-policy:route -- <path>` for an explicit path, `npm run coding-policy:route:changed` for checkout changes or `npm run coding-policy:route:branch` for a branch comparison. Validate the map with `npm run coding-policy:validate`.
