import assert from "node:assert/strict";
import test from "node:test";
import { highestRisk, linearErrors, missingDocs } from "./check-circleci-governance.mjs";

const url = "https://linear.app/example/project/portfolio";
const policy = { projectUrl: url, branchPrefix: "jscraik" };
const intake = "blank_issues_enabled: false\ncontact_links:\n    url: " + url;
const issue = { headRefName: "jscraik/jsc-123-fix", title: "Fix display", body: "Refs JSC-123" };

test("Linear requires matching issue keys and a current intake route", () => {
  assert.deepEqual(linearErrors(policy, issue, url, intake), []);
  assert.equal(linearErrors(policy, { ...issue, body: "Fixes JSC-432" }, url, intake).length, 1);
  assert.equal(linearErrors(policy, issue, url + "-old", intake).length, 1);
  assert.equal(linearErrors(policy, issue, url, intake.replace("false", "true")).length, 1);
});

test("Linear standalone work requires a reason and the same branch namespace", () => {
  const standalone = { ...issue, headRefName: "jscraik/docs-fix",
    body: "- Linear reference: n/a because this is standalone maintenance" };
  assert.deepEqual(linearErrors(policy, standalone, url, intake), []);
  assert.equal(linearErrors(policy, { ...standalone, body: "standalone" }, url, intake).length, 1);
  assert.equal(linearErrors(policy, { ...standalone, headRefName: "other/docs-fix" }, url, intake).length, 1);
});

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
