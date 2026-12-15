# Website development workflow

Start with the affected [architecture contract](../docs/agents/00-architecture-bootstrap.md) and the narrowest npm entrypoint. Use `npm run test:operator-workflow-contract` for wrapper changes.

The local fast Codestyle wrapper and CircleCI's existing `run-governance-check` lint job both run `npm run codestyle:foundation`. The lint job then runs `npm run lint`, which delegates to `validate:fast`. The Pages workflow reaches the same checks through `validate:source`. Keep local command results separate from hosted execution.
