import assert from "node:assert/strict";
import test from "node:test";
import { highestRisk, missingDocs } from "./check-circleci-governance.mjs";

test("risk selects the most specific match and aggregates conservatively", () => {
  const rules = { "src/auth/**": "high", "src/lib/**": "medium", "**/*.test.ts": "low" };
  assert.equal(highestRisk(rules, ["src/auth/session.test.ts", "README.md"]), "high");
  assert.equal(highestRisk(rules, ["src/lib/widgets.test.ts"]), "medium");
  assert.equal(highestRisk(rules, ["smoke.test.ts"]), "low");
  assert.equal(highestRisk(rules, ["src/pages/index.astro"]), "medium");
  assert.throws(() => highestRisk({}, ["src/auth/session.ts"]));
});

test("docs require updated companions for CircleCI changes and ignore deleted docs", () => {
  const docs = { enabled: true, rules: [
    { when: { categories: ["ci_workflow"] }, requireDocs: ["README.md", "CONTRIBUTING.md", "AGENTS.md"] },
  ] };
  const paths = [".circleci/config.yml", "README.md", "CONTRIBUTING.md", "AGENTS.md"];
  assert.deepEqual(missingDocs(docs, { paths, updated: paths }), []);
  assert.deepEqual(missingDocs(docs, { paths, updated: paths.slice(1, 3) }), ["AGENTS.md"]);
  assert.deepEqual(missingDocs(docs, { paths: ["src/site.ts"], updated: [] }), []);
});
