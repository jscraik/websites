import { execFileSync } from "node:child_process";
import { matchesGlob } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const tierOrder = ["low", "medium", "high"];
const workflowDocs = new Set([
  "docs/agents/01-instruction-map.md",
  "docs/agents/08-release-and-change-control.md",
  "docs/agents/10-agent-testing-gates.md",
  "docs/agents/13-linear-production-workflow.md",
  "docs/agents/14-docs-gate-rollout.md",
  "docs/agents/15-context-integrity-compact.md",
  "docs/agents/16-linear-production-compact.md",
]);
const docCategories = [
  ["cli_surface", /^(src\/cli\.|src\/lib\/cli\/)|command-registry/],
  ["contract_policy", /^(harness\.contract\.json$|src\/lib\/contract\/)/],
  ["ci_workflow", /^(\.circleci\/|\.github\/workflows\/)/],
  ["branch_protection_or_required_checks", /required-checks|branch-protect/],
  ["init_scaffolding", /^src\/commands\/init\.|template/],
  ["tooling_runtime", /^(Makefile$|\.mise\.toml$|prek\.toml$|\.codex\/environments\/|scripts\/(check-environment|setup-git-hooks)|src\/commands\/(tooling-audit|check-environment)\.)|tooling-baseline/],
  ["architecture_context", /^(AI\/(diagrams|context)\/|\.diagram\/|scripts\/(refresh-diagram-context|check-diagram-freshness)|docs\/architecture\/)/],
  ["adr_artifact", /^docs\/adr\//],
  ["spec_artifact", /^docs\/specs\//],
  ["plan_artifact", /^docs\/plans\//],
  ["brainstorm_artifact", /^docs\/brainstorms\//],
];

/** Execute Git against the candidate checkout using fixed arguments. */
function git(...args) {
  return execFileSync("git", ["-C", root, ...args], { encoding: "utf8" });
}

/** Return changed paths and usable companion documents, including rename removals. */
function changes(base) {
  const fields = git("diff", "--name-status", "-z", "--no-renames", base + "...HEAD", "--").split("\0");
  const paths = [];
  const updated = [];
  for (let index = 0; index < fields.length - 1; index += 2) {
    const [status, path] = fields.slice(index, index + 2);
    paths.push(path);
    if (/^[AM]$/.test(status)) updated.push(path);
  }
  return { paths, updated };
}

/** Rank matching patterns so a repository-specific path wins over a global glob. */
function specificity(pattern) {
  const segments = pattern.split("/");
  const literalSegments = segments.filter((segment) => !segment.includes("*")).length;
  const stars = pattern.length - pattern.replaceAll("*", "").length;
  return literalSegments * 100 + segments.length * 10 + pattern.length - 11 * stars +
    (pattern.includes("**") ? 0 : 30) + (stars ? 0 : 200) - (pattern.startsWith("**") ? 100 : 0);
}

/** Return the highest risk tier, treating unmatched changed paths as medium. */
export function highestRisk(rules, paths) {
  const ranked = Object.entries(rules).sort(([a], [b]) => specificity(b) - specificity(a) || b.length - a.length);
  if (ranked.length === 0 || ranked.some(([, tier]) => !tierOrder.includes(tier))) {
    throw new Error("Invalid risk tiers in base policy");
  }
  const ranks = paths.map((path) => tierOrder.indexOf(
    ranked.find(([pattern]) => matchesGlob(path, pattern))?.[1] ?? "medium",
  ));
  return tierOrder[Math.max(0, ...ranks)];
}

/** Classify workflow and governance changes for the companion-doc rules. */
function category(path) {
  if (workflowDocs.has(path)) return "workflow_authority";
  if (/(^|\/)AGENTS\.md$|^docs\/agents\/|agent-governance/.test(path)) return "agent_governance";
  return docCategories.find(([, pattern]) => pattern.test(path))?.[0];
}

/** Return required companion surfaces that the candidate has not updated. */
export function missingDocs(policy, { paths, updated }) {
  if (!policy.enabled || !Array.isArray(policy.rules) || policy.rules.length === 0) {
    throw new Error("Missing enabled companion-document rules in base policy");
  }
  const categories = new Set(paths.map(category));
  const required = new Set(policy.rules
    .filter((rule) => rule.when.categories.some((name) => categories.has(name)))
    .flatMap((rule) => rule.requireDocs));
  return [...required].filter((surface) => !updated.some((path) => (
    surface.endsWith("/") ? path.startsWith(surface) : path === surface
  )));
}

/** Fail the named check on errors while recording its exact base and head. */
function report(check, base, errors, detail) {
  console.log(JSON.stringify({ check, base, head: git("rev-parse", "HEAD").trim(), errors, ...detail }));
  if (errors.length > 0) process.exitCode = 1;
}

/** Check companion docs and pass the same candidate and policy to the docs validator. */
function runDocs(base, policy, diff) {
  const errors = missingDocs(policy.docsGatePolicy, diff);
  report("docs", base, errors);
  const head = git("rev-parse", "HEAD").trim();
  execFileSync("ruby", ["scripts/check-circleci-docs.rb"], {
    cwd: root,
    input: JSON.stringify({ ...diff, base, head, policy }),
    stdio: ["pipe", "inherit", "inherit"],
  });
}

/** Run one CircleCI check using policy from the fetched comparison branch. */
function run(check) {
  // Main compares the published revision with its first parent, even after origin/main moves.
  const baseRef = check === "docs" && process.env.CIRCLE_BRANCH === "main" ? "HEAD^1" : "origin/main";
  const base = git("rev-parse", "--verify", baseRef + "^{commit}").trim();
  const policy = JSON.parse(git("show", base + ":harness.contract.json"));
  const diff = changes(base);
  if (check === "risk") {
    const tier = highestRisk(policy.riskTierRules, diff.paths);
    return report(check, base, tier === "high" ? ["Change exceeds the medium risk ceiling"] : [], { tier });
  }
  if (check === "docs") return runDocs(base, policy, diff);
  throw new Error("Expected one check: risk or docs");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  run(process.argv[2]);
}
