# Python-backed operator tooling

The Astro portfolio and validators run on Node. CI provisions Python and uv for operator tools. Keep bootstrap and pins aligned across [.mise.toml](../.mise.toml), [.circleci/config.yml](../.circleci/config.yml) and the [managed environment](../.codex/environments/environment.toml). `npm run test:operator-workflow-contract` exercises command and credential forwarding with disposable fixtures.
