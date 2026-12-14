import assert from "node:assert/strict";
import test from "node:test";
import { highestRisk, linearErrors, matchingPull, missingDocs } from "./check-circleci-governance.mjs";

const url = "https://linear.app/example/project/portfolio";
const policy = { projectUrl: url, branchPrefix: "jscraik" };
const intake = `
blank_issues_enabled: false
contact_links:
  - name: Linear
    url: ${url}
    about: Track work in Linear.
`;
const issue = { headRefName: "jscraik/jsc-123-fix", title: "Fix display", body: "Refs JSC-123" };

test("Linear requires matching issue keys and a current intake route", () => {
  assert.deepEqual(linearErrors(policy, issue, url, intake), []);
  assert.equal(linearErrors(policy, { ...issue, body: "Fixes JSC-432" }, url, intake).length, 1);
  assert.equal(linearErrors(policy, issue, url + "-old", intake).length, 1);
  assert.equal(linearErrors(policy, issue, url, intake.replace("false", "true")).length, 1);
});

test("Linear accepts quoted contact URLs and ignores URLs in about text", () => {
  const quoted = intake.replace(url, '"' + url + '"');
  assert.deepEqual(linearErrors(policy, issue, url, quoted), []);

  const aboutOnly = `
blank_issues_enabled: false
contact_links:
  - name: Support
    url: https://example.com/support
    about: |
      url: ${url}
`;
  assert.deepEqual(linearErrors(policy, issue, url, aboutOnly),
    ["GitHub issue intake must route to the configured Linear project"]);
  assert.deepEqual(linearErrors(policy, issue, url, intake.replace("false", '"false"')),
    ["GitHub issue intake must route to the configured Linear project"]);
  assert.deepEqual(linearErrors(policy, issue, url, intake + "broken: ["),
    ["GitHub issue intake must route to the configured Linear project"]);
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


test("public GitHub metadata must identify one open PR at the exact checkout", () => {
  const pull = { state: "open", head: { sha: "candidate" } };
  assert.equal(matchingPull([{ ...pull, state: "closed" }, pull], "candidate"), pull);
  assert.throws(() => matchingPull([pull], "new-head"), /one open websites PR/);
  assert.throws(() => matchingPull([pull, pull], "candidate"), /one open websites PR/);
});
