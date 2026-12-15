# Site dependencies and private tooling

Keep private development inspectors outside the site install and CI credential contract. Use `npm run audit` and `npm run audit:strict` for their respective dependency lanes. Keep operator tool expectations aligned with [harness.contract.json](../harness.contract.json).

Use approved disposable Chrome profiles for CDP verification. Keep credentials and authenticated pages out of browser artifacts. Report paths and safe failure classes without echoing manifest contents or environment values.
