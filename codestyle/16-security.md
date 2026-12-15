# Site dependencies and private tooling

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:edac43c016d48e2e0a8574eddba87e9e3a086d4446d9b47f61c50d37bd11374e -->

Keep private development inspectors outside the site install and CI credential contract. Both `npm run audit` and `npm run audit:strict` audit production dependencies. The first uses npm's default failure threshold; the second fails for high or critical findings. When updating tooling, verify the npm lockfile with both `npm run audit` and `npm run audit:tooling`. The tooling audit includes development dependencies. Keep operator tool expectations aligned with [harness.contract.json](../harness.contract.json).

<!-- /coderabbit-ai-generated:v1 -->

Use approved disposable Chrome profiles for CDP verification. Keep credentials and authenticated pages out of browser artifacts. Report paths and safe failure classes without echoing manifest contents or environment values.
