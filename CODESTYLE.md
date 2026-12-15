# Websites codestyle

This Astro portfolio uses TypeScript and Astro for routes and content, CSS for presentation, and Node ESM and Bash for repository checks. Use the Node 26.15.0 LTS contributor pin from [.mise.toml](./.mise.toml). [package.json](./package.json) declares a separate site compatibility floor of Node 26.3.0. npm owns the site install. [npm foundation decision](./docs/decisions/2026-12-10-portfolio-npm-foundation.md)

- Keep each handwritten implementation file within 500 physical lines. There is no minimum. Keep functions to 15 physical lines, three control-flow levels and decision complexity 10. The strict checker covers eight validator and support files. The wider checks track legacy debt. [Counting rules and scope](./codestyle/01-foundations.md)
- Route content through Astro collections. The content-source CLI owns I/O, exit status and diagnostics. Its private policy owns dependency, source, documentation and required-path rules behind one named function. Use the npm command as the public interface. [Module and failure contract](./codestyle/14-patterns.md)
- Report rejected validation at the CLI boundary. Content-source failures write the same diagnostic to stderr and a private temporary log. A log error preserves the original failure. Repair strict-slice violations directly. Record other approved exceptions with the rule, owner, reason, tracking item and expiry. [Quality checks](./codestyle/05-quality-security-ops.md)

Run from the repository root. Use `make fmt` to format the selected validation files and `npm run codestyle:foundation` to check them and the Codestyle prose. Use `npm run codestyle:structure` for strict structure, `npm run validate:fast` for ordinary source edits and `npm run validate:source` for generated output. Use `npm run codestyle:parity` and `npm run coding-policy:validate` after changing the pack. Record exact commands and pass, fail or blocked outcomes.

[Find the project-specific modules](./codestyle/README.md)
