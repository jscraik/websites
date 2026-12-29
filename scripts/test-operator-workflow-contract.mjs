import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";

import { linksToCodestyle } from "./lib/codestyle-link.mjs";
import { collectPrBodyContractErrors, collectPrTemplateContractErrors } from "./lib/pr-template-contract.mjs";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const failures = [];

function check(name, assertion) {
  try {
    assertion();
    console.log(`PASS ${name}`);
  } catch (error) {
    failures.push(`${name}: ${error.message}`);
    console.error(`FAIL ${name}: ${error.message}`);
  }
}

function read(relativePath) {
  return readFileSync(path.join(repoRoot, relativePath), "utf8");
}

function command(command, args) {
  return execFileSync(command, args, {
    cwd: repoRoot,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
}

const packageJson = JSON.parse(read("package.json"));
const agents = read("AGENTS.md");
const workflow = read("WORKFLOW.md");
const pullRequestTemplate = read(".github/PULL_REQUEST_TEMPLATE.md");
const newTask = read("scripts/new-task.sh");
const gitignore = read(".gitignore");
const codestyleValidator = read("scripts/validate-codestyle.sh");
const preCommitHook = read("scripts/hook-pre-commit.sh");
const relatedTests = read("scripts/check-related-tests.sh");
const prePushHook = read("scripts/hook-pre-push.sh");
const circleciConfig = read(".circleci/config.yml");
const renderFlow = read("scripts/validate-render-flow.mjs");
const contract = JSON.parse(read("harness.contract.json"));
const contributing = read("CONTRIBUTING.md");
const codexEnforced = read("scripts/codex-enforced");

check("portfolio instructions identify the npm package authority", () => {
  assert.equal(packageJson.name, "brainwav-io");
  assert.ok(existsSync(path.join(repoRoot, "package-lock.json")));
  assert.match(agents, /package\.json is the source of truth/i);
  assert.doesNotMatch(agents, /There was no repo-local AGENTS\.md or CODESTYLE\.md/i);
});

check("worktree instructions and parser support --prepare", () => {
  assert.match(newTask, /--prepare/);
  assert.match(newTask, /--bootstrap\|--prepare\)|--prepare\|--bootstrap\)/);
  assert.match(newTask, /--standalone/);
  const help = command("bash", ["scripts/new-task.sh", "--prepare", "--help"]);
  assert.match(help, /--prepare/);
  assert.match(help, /--standalone/);

  const tempRoot = mkdtempSync(`${tmpdir()}/portfolio-new-task-contract-`);
  const standaloneSlug = `standalone-contract-${process.pid}`;
  const standaloneBranch = `jscraik/${standaloneSlug}`;
  const standalonePath = path.join(tempRoot, "worktree");
  try {
    const fixture = path.join(tempRoot, "repo");
    const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith("GIT_")));
    execFileSync("git", ["clone", "--quiet", "--local", "--shared", "--no-checkout", repoRoot, fixture], { env });
    mkdirSync(path.join(fixture, "scripts"));
    writeFileSync(path.join(fixture, "scripts/new-task.sh"), newTask);
    const output = execFileSync("bash", [
      "scripts/new-task.sh",
      "--standalone",
      "--branch-prefix",
      "jscraik",
      "--base",
      "HEAD",
      "--path",
      standalonePath,
      standaloneSlug,
    ], { cwd: fixture, env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
    assert.match(output, new RegExp(`branch: ${standaloneBranch}`));
    const branch = execFileSync("git", ["branch", "--show-current"], { cwd: standalonePath, env, encoding: "utf8" });
    assert.equal(branch.trim(), standaloneBranch);
  } finally {
    rmSync(tempRoot, { force: true, recursive: true });
  }
});

check("the Makefile parses before bootstrap selection", () => {
  const output = command("make", ["-n", "worktree-ready"]);
  assert.match(output, /scripts\/prepare-worktree\.sh/);
  const help = command("make", ["help"]);
  assert.match(help, /worktree-ready/);
});

check("workflow documentation is portfolio-owned and non-destructive", () => {
  assert.match(workflow, /# Portfolio workflow/i);
  assert.match(workflow, /npm run validate:fast/);
  assert.doesNotMatch(workflow, /Symphony Workflow Configuration/i);
  assert.doesNotMatch(workflow, /\$LINEAR_API_KEY|\$SYMPHONY_WORKSPACE_ROOT|<your-project-slug>|<owner>|<escalation-path>/);
  assert.doesNotMatch(workflow, /rm -rf node_modules/);
});

check("preflight receipt is generated runtime state, not tracked source", () => {
  assert.match(gitignore, /^\.harness\/runtime\/$/m);
  assert.match(gitignore, /^\.cache\/prek\/$/m);
  const tracked = command("git", ["ls-files", ".harness/runtime/codex-preflight-status.json"]);
  assert.equal(tracked.trim(), "");
  assert.match(read("scripts/codex-preflight.sh"), /\.harness\/runtime\/codex-preflight-status\.json/);
});

const localLink = "[CODESTYLE.md](./CODESTYLE.md)";

check("only a matching fence of sufficient length restores prose links", () => {
  for (const [open, mixed] of [["```", "```~"], ["~~~", "~~~`"]]) {
    for (const invalid of [mixed, open.slice(1), open + " text"]) {
      assert.equal(linksToCodestyle([open, invalid, localLink, open].join("\n")), false, invalid);
    }
    assert.ok(linksToCodestyle([open, "example", open + open[0] + "  ", localLink].join("\r\n")));
  }
});

check("multiline code spans hide links until the same backtick run closes", () => {
  for (const ticks of ["`", "``"]) {
    const other = ticks === "`" ? "``" : "`";
    const span = [ticks + "example", other + " text", localLink, "end" + ticks].join("\n");
    assert.equal(linksToCodestyle(span), false);
    assert.ok(linksToCodestyle(span + " see " + localLink));
  }
  assert.ok(linksToCodestyle("See " + localLink));
});

check("operator contract validator accepts the repository", () => {
  command("node", ["scripts/validate-operator-contract.mjs"]);
});

check("PR template follows the current maintainer evidence contract", () => {
  assert.equal(packageJson.scripts["validate:pr-template"], "node scripts/validate-pr-template.mjs");
  assert.deepEqual(collectPrTemplateContractErrors(pullRequestTemplate), []);
  assert.match(pullRequestTemplate, /## Summary/);
  assert.match(pullRequestTemplate, /## Change details/);
  assert.match(pullRequestTemplate, /## Validation/);
  assert.match(pullRequestTemplate, /## Review and closeout/);
  assert.doesNotMatch(pullRequestTemplate, /## Work performed/);
  assert.doesNotMatch(pullRequestTemplate, /## Testing/);

  const retiredSchemaErrors = collectPrTemplateContractErrors(
    pullRequestTemplate.replace("## Summary", "## Work performed"),
  );
  assert.match(retiredSchemaErrors.join("\n"), /missing required section: ## Summary/i);
  assert.match(retiredSchemaErrors.join("\n"), /retired section: ## Work performed/i);

  const prependedTextErrors = collectPrTemplateContractErrors(`Context before template\n${pullRequestTemplate}`);
  assert.match(prependedTextErrors.join("\n"), /must start with '# Pull request'/i);

  const reorderedSections = pullRequestTemplate
    .replace("## Summary", "## __SUMMARY__")
    .replace("## Change details", "## Summary")
    .replace("## __SUMMARY__", "## Change details");
  const reorderedSectionErrors = collectPrTemplateContractErrors(reorderedSections);
  assert.match(reorderedSectionErrors.join("\n"), /required sections must remain in the declared order/i);

  const hiddenRequiredFieldErrors = collectPrTemplateContractErrors(
    pullRequestTemplate.replace("- Problem:", "<!--\n- Problem:\n-->")
  );
  assert.match(hiddenRequiredFieldErrors.join("\n"), /Summary is missing field: Problem/i);

  const hiddenChecklistErrors = collectPrTemplateContractErrors(
    pullRequestTemplate.replace("- [ ] **(Pending)** Codex review completed and findings handled or explicitly waived.", "<!--\n- [ ] **(Pending)** Codex review completed and findings handled or explicitly waived.\n-->")
  );
  assert.match(hiddenChecklistErrors.join("\n"), /checklist is missing status marker: \*\*\(Pending\)\*\* Codex/i);

  const hiddenBranchPolicyErrors = collectPrTemplateContractErrors(
    pullRequestTemplate.replace("- [ ] Branch name uses a dedicated lower-case task slug.", "")
  );
  assert.match(hiddenBranchPolicyErrors.join("\n"), /dedicated task branch/i);

  const hiddenCodestyleEvidenceErrors = collectPrTemplateContractErrors(
    pullRequestTemplate.replace(
      "- Command: `bash scripts/validate-codestyle.sh` -> pass",
      "<!-- - Command: `bash scripts/validate-codestyle.sh` -> pass -->",
    ),
  );
  assert.match(hiddenCodestyleEvidenceErrors.join("\n"), /codestyle command evidence/i);

  const hiddenBlockedEvidenceErrors = collectPrTemplateContractErrors(
    pullRequestTemplate.replace(
      "- Command: `npm run check` -> blocked (reason)",
      "<!-- - Command: `npm run check` -> blocked (reason) -->",
    ),
  );
  assert.match(hiddenBlockedEvidenceErrors.join("\n"), /blocked command evidence with a reason/i);
});

check("PR body validation follows the repository template contract", () => {
  const validBody = pullRequestTemplate
    .replace(/^Write for maintainers\.[\s\S]*?^## Summary$/m, "## Summary")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/^- ([^\n:]+):$/gm, "- $1: verified value")
    .replace(/^- Release mode:.*$/m, "- Release mode: Harness")
    .replace(/^- User-facing impact:.*$/m, "- User-facing impact: n.a. because this validator has no visitor impact")
    .replace(
      "- Regression coverage: verified value",
      "- Regression coverage: PR-body schema\n- Command: `npm run validate:pr-template` -> pass",
    );
  assert.deepEqual(collectPrBodyContractErrors(validBody, pullRequestTemplate), []);

  const missingValue = validBody.replace("- Problem: verified value", "- Problem:");
  assert.match(collectPrBodyContractErrors(missingValue, pullRequestTemplate).join("\n"), /Problem must not be empty/i);

  const optionalEvidenceFieldsEmpty = [
    "Validation evidence",
    "Review artifacts",
    "Pattern scope inventory",
    "Meta-behavior proof",
    "Repeated-error research",
    "Durable evidence map",
  ].reduce((body, field) => body.replace(`- ${field}: verified value`, `- ${field}:`), validBody);
  assert.deepEqual(collectPrBodyContractErrors(optionalEvidenceFieldsEmpty, pullRequestTemplate), []);

  const duplicateRequiredField = validBody.replace("- Problem: verified value", "- Problem: filled\n- Problem:");
  assert.match(collectPrBodyContractErrors(duplicateRequiredField, pullRequestTemplate).join("\n"), /Problem must appear exactly once/i);

  const placeholderValue = validBody.replace("- Problem: verified value", "- Problem: n.a. because reason");
  assert.match(collectPrBodyContractErrors(placeholderValue, pullRequestTemplate).join("\n"), /replace the template placeholder/i);

  const slashPlaceholderValue = validBody.replace("- Plan IDs: verified value", "- Plan IDs: n/a because reason");
  assert.match(collectPrBodyContractErrors(slashPlaceholderValue, pullRequestTemplate).join("\n"), /replace the template placeholder/i);

  for (const incompleteReason of [
    "n.a.",
    "n.a. because",
    "n.a. because   ",
    "n.a. because ---",
    "n/a",
    "n/a because",
    "n/a because   ",
    "n/a because ---",
  ]) {
    const incompleteNotApplicable = validBody.replace(
      "- Plan IDs: verified value",
      `- Plan IDs: ${incompleteReason}`,
    );
    assert.match(collectPrBodyContractErrors(incompleteNotApplicable, pullRequestTemplate).join("\n"), /concrete reason after n\.a\./i);
  }

  const releaseModePlaceholder = validBody.replace(
    "- Release mode: Harness",
    "- Release mode: Prototype / Portfolio / Product / Harness / n.a. because reason",
  );
  assert.match(collectPrBodyContractErrors(releaseModePlaceholder, pullRequestTemplate).join("\n"), /replace the template placeholder/i);

  const userImpactPlaceholder = validBody.replace(
    "- User-facing impact: n.a. because this validator has no visitor impact",
    "- User-facing impact: yes, with changelog / no / n.a. because reason",
  );
  assert.match(collectPrBodyContractErrors(userImpactPlaceholder, pullRequestTemplate).join("\n"), /replace the template placeholder/i);

  const normalizedUserImpactPlaceholder = validBody.replace(
    "- User-facing impact: n.a. because this validator has no visitor impact",
    "- User-facing impact: Yes,  with changelog / no / n.a. because reason",
  );
  assert.match(collectPrBodyContractErrors(normalizedUserImpactPlaceholder, pullRequestTemplate).join("\n"), /replace the template placeholder/i);

  const sampleOnlyEvidence = validBody
    .replace("- Command: `npm run validate:pr-template` -> pass", "- Command: `bash scripts/validate-codestyle.sh` -> pass");
  assert.match(collectPrBodyContractErrors(sampleOnlyEvidence, pullRequestTemplate).join("\n"), /must include an exact command/i);

  const bareBlockedEvidence = validBody.replace(
    "- Command: `npm run validate:pr-template` -> pass",
    "- Command: `npm run validate:pr-template` -> blocked",
  );
  assert.match(collectPrBodyContractErrors(bareBlockedEvidence, pullRequestTemplate).join("\n"), /must include an exact command/i);

  const blankBlockedReason = validBody.replace(
    "- Command: `npm run validate:pr-template` -> pass",
    "- Command: `npm run validate:pr-template` -> blocked (   )",
  );
  assert.match(collectPrBodyContractErrors(blankBlockedReason, pullRequestTemplate).join("\n"), /must include an exact command/i);

  const placeholderBlockedReason = validBody.replace(
    "- Command: `npm run validate:pr-template` -> pass",
    "- Command: `npm run validate:pr-template` -> blocked (reason)",
  );
  assert.match(collectPrBodyContractErrors(placeholderBlockedReason, pullRequestTemplate).join("\n"), /must include an exact command/i);

  const blankValidationCommand = validBody.replace(
    "- Command: `npm run validate:pr-template` -> pass",
    "- Command: `   ` -> pass",
  );
  assert.match(collectPrBodyContractErrors(blankValidationCommand, pullRequestTemplate).join("\n"), /must include an exact command/i);

  const fencedHeadingExample = validBody.replace(
    "- Untested paths and limitations: verified value",
    "- Untested paths and limitations: verified value\n\n```md\n## Summary\n```",
  );
  assert.deepEqual(collectPrBodyContractErrors(fencedHeadingExample, pullRequestTemplate), []);

  const longIndentedFenceExample = validBody.replace(
    "- Untested paths and limitations: verified value",
    "- Untested paths and limitations: verified value\n\n  ````md\n## Summary\n  ````",
  );
  assert.deepEqual(collectPrBodyContractErrors(longIndentedFenceExample, pullRequestTemplate), []);

  const invalidBacktickInfoFence = validBody.replace(
    "- Untested paths and limitations: verified value",
    "- Untested paths and limitations: verified value\n\n```bad`info\n## Summary\n```",
  );
  assert.match(collectPrBodyContractErrors(invalidBacktickInfoFence, pullRequestTemplate).join("\n"), /exactly the repository template sections/i);

  const indentedExtraHeading = validBody.replace(
    "- Untested paths and limitations: verified value",
    "- Untested paths and limitations: verified value\n\n  ## Deployment notes\n- None",
  );
  assert.match(collectPrBodyContractErrors(indentedExtraHeading, pullRequestTemplate).join("\n"), /exactly the repository template sections/i);

  const renamedSection = validBody.replace("## Summary", "## Overview");
  assert.match(collectPrBodyContractErrors(renamedSection, pullRequestTemplate).join("\n"), /exactly the repository template sections/i);

  const changedChecklist = validBody.replace("I did not push directly to `main`", "I avoided main");
  assert.match(collectPrBodyContractErrors(changedChecklist, pullRequestTemplate).join("\n"), /checklist items must exactly match/i);

  const fencedChecklistExample = validBody.replace(
    "- [ ] I will delete the branch and worktree after merge.",
    "- [ ] I will delete the branch and worktree after merge.\n\n```md\n- [ ] Example item\n```",
  );
  assert.deepEqual(collectPrBodyContractErrors(fencedChecklistExample, pullRequestTemplate), []);
});

check("pre-commit validation uses portfolio package contracts", () => {
  assert.match(codestyleValidator, /run_required_script "validate:fast"/);
  assert.doesNotMatch(preCommitHook, /npm run lint/);
  assert.doesNotMatch(preCommitHook, /npm run quality:debt/);
  assert.match(preCommitHook, /make related-tests-staged/);
  assert.match(relatedTests, /npm exec -- vitest run/);
  assert.doesNotMatch(relatedTests, /pnpm exec vitest run/);
});

check("pre-push validation uses the npm and Astro contract", () => {
  assert.match(read("scripts/validate-codestyle.sh"), /run-package-command\.sh" npm/);
  assert.doesNotMatch(read("scripts/validate-codestyle.sh"), /run-package-command\.sh" pnpm/);
  assert.doesNotMatch(prePushHook, /check-diagram-freshness|refresh-diagram-context/);
  assert.match(prePushHook, /node \.\/scripts\/validate-operator-contract\.mjs/);
  assert.match(prePushHook, /npm run check:git-worktree-authority/);
  assert.match(prePushHook, /npm run validate:fast/);
  assert.match(prePushHook, /npm run check/);
  assert.match(prePushHook, /npm run build/);
  assert.doesNotMatch(prePushHook, /tooling-audit|check-environment\.sh|semgrep-changed/);
});

check("CircleCI npm auth does not expose the token in process arguments", () => {
  assert.match(circleciConfig, /printf '%s\\n' "\/\/registry\.npmjs\.org\/:_authToken=\$\{NPM_TOKEN\}"/);
  assert.doesNotMatch(circleciConfig, /AIFORUI_NPM_TOKEN|aiforui\.dev\/npm/);
  assert.doesNotMatch(circleciConfig, /npm config set[^\n]*NPM_TOKEN/);
});

check("only reviewed search CLI pins allow low download counts", () => {
  const config = readFileSync(path.join(repoRoot, ".mise.toml"), "utf8");
  assert.deepEqual(config.split("\n").filter((line) => line.includes("allow_low_downloads")), [
    '"npm:@brainwav/rsearch" = { version = "0.1.6", allow_low_downloads = true }',
    '"npm:@brainwav/wsearch-cli" = { version = "0.1.9", allow_low_downloads = true }',
  ]);
});

check("CircleCI governance reuses the pinned Node runtime without disabling verification", () => {
  const governance = circleciConfig.split("  run-governance-check:")[1];
  const version = readFileSync(".mise.toml", "utf8").match(/^"node" = "([^"]+)"/m)[1];
  assert.ok(governance.includes(`image: cimg/node:${version}`));
  assert.ok(governance.includes(`process.versions.node !== "${version}" || !process.release.lts`));
  assert.ok(governance.includes(`mise link node@${version} "$node_prefix"`));
  assert.doesNotMatch(circleciConfig, /MISE_NODE_VERIFY=false|install_mise_with_github_auth node\b/);
});

check("CircleCI mise installs preserve scoped GitHub auth without logging it", () => {
  const wrappers = [...circleciConfig.matchAll(/install_mise_with_github_auth\(\) \{\n([\s\S]*?)\n            \}/g)];
  assert.equal(wrappers.length, 3, "uv, full environment and security bootstrap must share the auth contract");
  for (const [, body] of wrappers) {
    for (const [credentials, expected] of [
      [{ GITHUB_TOKEN: "fixture-github", GH_TOKEN: "fixture-gh" }, "fixture-github"],
      [{ GH_TOKEN: "fixture-gh" }, "fixture-gh"],
      [{ GITHUB_PERSONAL_ACCESS_TOKEN: "fixture-pat" }, "fixture-pat"],
      [{}, ""],
    ]) {
      const output = execFileSync("/bin/bash", ["--noprofile", "--norc", "-euc", `
        mise() {
          test "$1" = install && test "$2" = uv
          test "\u0024{GITHUB_TOKEN:-}" = "$EXPECTED_TOKEN"
        }
        install_mise_with_github_auth() { ${body}\n }
        install_mise_with_github_auth uv
        test "\u0024{GITHUB_TOKEN:-}" = "$ORIGINAL_TOKEN"
      `], { encoding: "utf8", env: { PATH: process.env.PATH, ...credentials,
        EXPECTED_TOKEN: expected, ORIGINAL_TOKEN: credentials.GITHUB_TOKEN ?? "" } });
      assert.equal(output, "", "bootstrap must not log credentials");
    }
  }
  assert.doesNotMatch(circleciConfig, /install_mise_without_github_tokens|unset GH_TOKEN GITHUB_TOKEN/);
});

check("aggregate source validation reuses its single Astro build", () => {
  const validateSource = packageJson.scripts["validate:source"];
  const validateRendered = packageJson.scripts["validate:rendered"];
  assert.match(validateSource, /ASTRO_TELEMETRY_DISABLED=1 npm run build && node scripts\/smoke-pages\.mjs/);
  assert.equal((validateSource.match(/npm run build/g) ?? []).length, 1);
  assert.equal((validateSource.match(/node scripts\/smoke-pages\.mjs/g) ?? []).length, 1);
  assert.doesNotMatch(validateSource, /npm run test:smoke/);
  assert.equal(
    packageJson.scripts["test:smoke"],
    "ASTRO_TELEMETRY_DISABLED=1 npm run build && node scripts/smoke-pages.mjs",
  );
  assert.match(validateRendered, /node scripts\/validate-js-budget\.mjs/);
  assert.match(validateRendered, /node scripts\/validate-render-flow\.mjs/);
  assert.doesNotMatch(validateRendered, /npm run validate:(?:js-budget|render-flow)/);
});

check("render-flow validation protects route shell landmarks", () => {
  assert.ok(renderFlow.includes('header[data-slot="site-header"]'));
  assert.ok(renderFlow.includes('footer[data-slot="site-footer"]'));
  assert.match(renderFlow, /missing route shell header landmark/);
  assert.match(renderFlow, /missing shared footer landmark/);
  assert.match(renderFlow, /CHROME_CDP_URL/);
  assert.match(renderFlow, /connectOverCDP/);
});

check("Issue keys are optional in delivery branches and PRs", () => {
  assert.equal(contract.issueTrackingPolicy?.provider, "linear");
  assert.equal(contract.issueTrackingPolicy?.requireBranchIssueKey, false);
  assert.equal(contract.issueTrackingPolicy?.requirePrIssueKey, false);
  assert.match(workflow, /new-task\.sh --prepare task-slug/);
  assert.match(pullRequestTemplate, /Branch name uses a dedicated lower-case task slug/);
});

check("required agent governance surfaces describe portfolio operations", () => {
  const requiredDocs = [
    "docs/agents/02-tooling-policy.md",
    "docs/agents/06-security-and-governance.md",
    "docs/agents/07b-agent-governance.md",
  ];
  for (const relativePath of requiredDocs) {
    assert.ok(existsSync(path.join(repoRoot, relativePath)), `${relativePath} must exist`);
  }
  assert.match(read(requiredDocs[0]), /@brainwav\/coding-harness/);
  assert.match(read(requiredDocs[1]), /Linear/);
  assert.match(read(requiredDocs[2]), /PR readiness/i);
});

check("OSV declares every npm and uv lockfile visible to Git", () => {
  const { lockfiles } = JSON.parse(read(".osv-audit.json"));
  const files = command("git", [
    "ls-files", "-z", "--cached", "--others", "--exclude-standard", "--",
    ":(glob)**/package-lock.json", ":(glob)**/uv.lock",
  ]);
  assert.deepEqual(files.split("\0").filter(Boolean).sort(), lockfiles.sort());
  const localLock = "apps/brand/lab/inspector/package-lock.json";
  assert.equal(command("git", ["check-ignore", "--", localLock]).trim(), localLock);
});

check("CircleCI retains check labels and success-only Astro dependency", () => {
  const config = parse(circleciConfig);
  const jobs = config.workflows["pr-pipeline"].jobs;
  const byName = Object.fromEntries(jobs.map((entry) => {
    const [job, options] = Object.entries(entry)[0];
    return [options.name ?? job, { job, ...options }];
  }));
  assert.deepEqual(Object.keys(byName).sort(), [
    "pr-template", "dependency-scan", "brand-guide", "operator-tests",
    "orb-pinning", "lint", "typecheck", "test", "audit",
    "osv-audit",
    "native-risk-policy-gate", "native-docs-gate", "native-docs-release-rehearsal",
    "check", "memory", "security-scan", "snyk-dependency-scan", "publish-pages", "verify-live-pages", "release-portfolio",
  ].sort());
  assert.equal(jobs.length, Object.keys(byName).length);
  assert.equal(packageJson.scripts.typecheck, "ASTRO_TELEMETRY_DISABLED=1 npm run check");
  assert.equal(packageJson.scripts.check, "astro check");
  assert.equal(byName.typecheck.command, "npm run typecheck");
  const verifyDependency = (candidate) => assert.deepEqual(candidate.requires, ["typecheck"]);
  verifyDependency(byName.check);
  for (const requires of [[], ["lint"], [{ typecheck: ["success", "failed"] }]]) {
    assert.throws(() => verifyDependency({ ...byName.check, requires }));
  }
  assert.equal(byName.check.job, "typecheck-complete");
  assert.equal(config.jobs["typecheck-complete"].steps.length, 1);
  assert.deepEqual(byName.check.filters, byName.typecheck.filters);
  assert.equal(jobs.filter((entry) => entry["run-governance-check"]?.command === "npm run check").length, 0);
  assert.equal(byName.audit.command, "npm run audit");
  assert.deepEqual(byName["osv-audit"], {
    job: "osv-audit",
    filters: byName.audit.filters,
  });
  assert.equal(byName["dependency-scan"].command, "npm run audit:strict");
  for (const scanner of ["gitleaks detect", "trivy fs", "bash scripts/check-semgrep-full.sh"]) {
    assert.ok(byName["security-scan"].command.includes(scanner));
  }
  assert.deepEqual(byName["publish-pages"].requires, [
    "dependency-scan", "orb-pinning", "native-docs-gate", "lint", "typecheck",
    "test", "audit", "check", "memory", "security-scan",
  ]);
  assert.deepEqual(byName["publish-pages"].filters, { branches: { only: "main" }, tags: { ignore: "/.*/" } });
  assert.equal(byName["publish-pages"].context, "cloudflare-pages-production");
  assert.deepEqual(byName["verify-live-pages"], {
    job: "verify-live-pages", type: "approval", requires: ["publish-pages"], filters: byName["publish-pages"].filters,
  });
  assert.deepEqual(byName["release-portfolio"].requires, ["publish-pages", "verify-live-pages"]);
  assert.deepEqual(byName["release-portfolio"].filters, byName["publish-pages"].filters);
  const release = config.jobs["release-portfolio"];
  assert.equal(release.type, "release");
  assert.equal(release.plan_name, "portfolio-production");
  assert.equal(release.validation.enabled, true);
  assert.equal(release.validation.auto_rollback_on_failure, false);
  assert.equal(release.validation.evaluation_time, "15m");
  assert.deepEqual(release.validation.webhooks, [{
    name: "website_uptime",
    provider: "custom",
    data_points: {
      component_name: "request.component_name",
      env: "request.env",
      project_id: "request.project_id",
      signal_name: "request.signal_name",
      criteria: "request.status",
    },
    fail_when: 'criteria == "firing"',
    max_failures: 1,
  }]);
});

check("CircleCI publication reports upload and health failures", () => {
  const config = parse(circleciConfig);
  const publish = config.jobs["publish-pages"].steps.find(
    (step) => step.run?.name === "Publish main artifact to Cloudflare Pages",
  ).run.command;
  assert.doesNotMatch(publish, /<<</, "CircleCI parses Bash here-strings as unclosed template tags");
  const temporary = mkdtempSync(path.join(tmpdir(), "portfolio-release-contract-"));
  const bin = path.join(temporary, "bin");
  const trace = path.join(temporary, "trace");
  const commit = "0123456789abcdef0123456789abcdef01234567";
  mkdirSync(bin);
  mkdirSync(path.join(temporary, "dist"));
  const fake = (name, content) => writeFileSync(path.join(bin, name), "#!/bin/sh\n" + content, { mode: 0o755 });
  fake("git", 'test "$*" = "rev-parse HEAD" || exit 99\nprintf "%s\\n" "' + commit + '"\n');
  fake("circleci", 'printf "%s\\n" "$*" >> "$CI_TEST_TRACE"\n'
    + '[ "${CI_TEST_FAILURE:-}" != plan ] || [ "$1 $2 $3" != "run release plan" ] || exit 44\n'
    + '[ "${CI_TEST_FAILURE:-}" != running ] || [ "$1 $2 $3 $4 $5" != "run release update portfolio-production --status=running" ] || exit 45\n'
    + '[ "${CI_TEST_FAILURE:-}" != upload-report ] || [ "$1 $2 $3 $4 $5" != "run release update portfolio-production --status=FAILED" ] || exit 77\n');
  const previewUrl = "https://abcdef12.portfolio.pages.dev";
  const productionUrl = "https://1234abcd.portfolio.pages.dev";
  fake("npx", 'printf "%s\\n" "upload $*" >> "$CI_TEST_TRACE"\n'
    + 'case " $* " in\n'
    + '  *" --branch=release-preview-' + commit + ' "*)\n'
    + '    if [ "$CI_TEST_FAILURE" = preview-url ]; then\n'
    + '      printf "%s\\n" "Deployment complete! Take a peek over at https://abcdef12.other.pages.dev"\n'
    + '    else\n'
    + '      printf "%s\\n" "Deployment complete! Take a peek over at ' + previewUrl + '"\n'
    + '    fi ;;\n'
    + '  *" --branch=main "*)\n'
    + '    case "$CI_TEST_FAILURE" in\n'
    + '      upload|upload-report) exit 42 ;;\n'
    + '      production-url) url=https://1234abcd.other.pages.dev ;;\n'
    + '      reused-preview) url=' + previewUrl + ' ;;\n'
    + '      *) url=' + productionUrl + ' ;;\n'
    + '    esac\n'
    + '    printf "%s\\n" "Deployment complete! Take a peek over at $url" ;;\n'
    + '  *) exit 99 ;;\n'
    + 'esac\n');
  fake("node", 'case "$*" in\n'
    + '  "scripts/release-smoke.mjs stamp ' + commit + '") ;;\n'
    + '  "scripts/release-smoke.mjs check-project") printf "%s\\n" portfolio.pages.dev ;;\n'
    + '  "scripts/release-smoke.mjs verify ' + commit + ' ' + previewUrl + ' 5")\n'
    + '    printf "%s\\n" "verify $3 $4 $5" >> "$CI_TEST_TRACE"\n'
    + '    [ "$CI_TEST_FAILURE" != preview-mismatch ] || exit 43 ;;\n'
    + '  "scripts/release-smoke.mjs verify-production ' + commit + ' ' + productionUrl + ' 5")\n'
    + '    printf "%s\\n" "verify $3 $4 $5" >> "$CI_TEST_TRACE"\n'
    + '    [ "$CI_TEST_FAILURE" != production-mismatch ] || exit 43 ;;\n'
    + '  *) exit 99 ;;\n'
    + 'esac\n');
  const run = (failure, credentials = true) => {
    writeFileSync(trace, "");
    const env = {
      PATH: bin + ":/usr/bin:/bin",
      CI_TEST_TRACE: trace,
      CI_TEST_FAILURE: failure,
      CLOUDFLARE_ACCOUNT_ID: "test-account",
      CLOUDFLARE_PAGES_PROJECT: "portfolio",
    };
    if (credentials) env.CLOUDFLARE_API_TOKEN = "test-token";
    const result = spawnSync("bash", ["-c", publish], { cwd: temporary, env, encoding: "utf8" });
    return { result, events: readFileSync(trace, "utf8").trim().split("\n").filter(Boolean) };
  };
  try {
    const success = run("");
    assert.equal(success.result.status, 0, success.result.stderr);
    const previewUpload = "upload --yes wrangler@4.69.0 pages deploy dist --project-name=portfolio "
      + `--branch=release-preview-${commit} --commit-hash=${commit} --commit-message=CircleCI release preview ${commit}`;
    const previewVerify = `verify ${commit} ${previewUrl} 5`;
    const plan = "run release plan portfolio-production --environment-name=production --component-name=portfolio "
      + `--target-version=${commit}`;
    const productionUpload = "upload --yes wrangler@4.69.0 pages deploy dist --project-name=portfolio "
      + `--branch=main --commit-hash=${commit} --commit-message=CircleCI main publish ${commit}`;
    const running = "run release update portfolio-production --status=running";
    const productionVerify = `verify ${commit} ${productionUrl} 5`;
    const failed = "run release update portfolio-production --status=FAILED";
    const failedKeepLive = failed + " --keep-target-version-live";
    assert.deepEqual(success.events, [previewUpload, previewVerify, plan, productionUpload, running, productionVerify]);
    assert.doesNotMatch(success.result.stdout + success.result.stderr, /test-token/);

    const previewUrlFailure = run("preview-url");
    assert.equal(previewUrlFailure.result.status, 1);
    assert.match(previewUrlFailure.result.stderr, /did not return the immutable preview URL/);
    assert.deepEqual(previewUrlFailure.events, [previewUpload]);

    const previewMismatch = run("preview-mismatch");
    assert.equal(previewMismatch.result.status, 43);
    assert.deepEqual(previewMismatch.events, [previewUpload, previewVerify]);

    const uploadFailure = run("upload");
    assert.equal(uploadFailure.result.status, 42);
    assert.deepEqual(uploadFailure.events, [previewUpload, previewVerify, plan, productionUpload, failed]);

    const runningFailure = run("running");
    assert.equal(runningFailure.result.status, 45);
    assert.deepEqual(runningFailure.events, [previewUpload, previewVerify, plan, productionUpload, running, failedKeepLive]);

    for (const issue of ["production-url", "reused-preview"]) {
      const wrongUrl = run(issue);
      assert.equal(wrongUrl.result.status, 1);
      assert.match(wrongUrl.result.stderr, /did not return the immutable production URL/);
      assert.deepEqual(wrongUrl.events, [previewUpload, previewVerify, plan, productionUpload, running, failedKeepLive]);
    }

    const productionMismatch = run("production-mismatch");
    assert.equal(productionMismatch.result.status, 43);
    assert.deepEqual(productionMismatch.events, [...success.events, failedKeepLive]);

    const reportingFailure = run("upload-report");
    assert.equal(reportingFailure.result.status, 42);
    assert.deepEqual(reportingFailure.events, uploadFailure.events);

    const planFailure = run("plan");
    assert.equal(planFailure.result.status, 44);
    assert.deepEqual(planFailure.events, [previewUpload, previewVerify, plan]);
    const missingToken = run("", false);
    assert.notEqual(missingToken.result.status, 0);
    assert.deepEqual(missingToken.events, []);
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
});

check("CircleCI uses a full checkout only for the security scan", () => {
  const config = parse(circleciConfig);
  const sharedJob = config.jobs["run-governance-check"];
  const checkout = sharedJob.steps.find((step) => typeof step === "object" && step.checkout);
  assert.equal(sharedJob.parameters.checkout_method.default, "blobless");
  assert.equal(checkout?.checkout.method, "<< parameters.checkout_method >>");
  const governanceJobs = config.workflows["pr-pipeline"].jobs
    .map((entry) => entry["run-governance-check"])
    .filter(Boolean);
  for (const job of governanceJobs) {
    const method = job.checkout_method ?? sharedJob.parameters.checkout_method.default;
    assert.equal(method, job.name === "security-scan" ? "full" : "blobless", job.name);
  }
  assert.equal(governanceJobs.filter((job) => job.name === "security-scan").length, 1);
});

check("CircleCI fetch preserves full main history for security scans", () => {
  const config = parse(circleciConfig);
  const fetch = config.jobs["run-governance-check"].steps
    .find((step) => step.run?.name === "Fetch comparison base").run.command;
  const temporary = mkdtempSync(path.join(tmpdir(), "websites-fetch-history-"));
  const source = path.join(temporary, "source");
  const remote = path.join(temporary, "remote.git");
  const git = (cwd, args, input) => execFileSync("git", args, {
    cwd, input, encoding: "utf8", stdio: ["pipe", "pipe", "pipe"],
    env: { ...process.env, GIT_AUTHOR_NAME: "Fixture", GIT_AUTHOR_EMAIL: "fixture@example.test", GIT_COMMITTER_NAME: "Fixture", GIT_COMMITTER_EMAIL: "fixture@example.test" },
  }).trim();
  try {
    mkdirSync(source);
    git(source, ["init", "--quiet"]);
    const tree = git(source, ["mktree"], "");
    const oldest = git(source, ["commit-tree", tree, "-m", "oldest"]);
    let main = oldest;
    for (let index = 0; index < 205; index += 1) {
      main = git(source, ["commit-tree", tree, "-p", main, "-m", `main ${index}`]);
    }
    const topic = git(source, ["commit-tree", tree, "-p", oldest, "-m", "topic"]);
    git(source, ["update-ref", "refs/heads/main", main]);
    git(source, ["update-ref", "refs/heads/topic", topic]);
    git(temporary, ["clone", "--quiet", "--bare", source, remote]);

    for (const [name, method, shallow] of [["full", "full", false], ["full-shallow", "full", true], ["blobless", "blobless", false]]) {
      const checkout = path.join(temporary, name);
      const options = ["clone", "--quiet", "--no-local", "--single-branch", "--branch", "topic"];
      if (shallow) options.push("--depth=1");
      git(temporary, [...options, remote, checkout]);
      execFileSync("bash", ["-eo", "pipefail", "-c", fetch.replaceAll("<< parameters.checkout_method >>", method)], {
        cwd: checkout, stdio: "pipe",
      });
      assert.equal(git(checkout, ["rev-parse", "refs/remotes/origin/main"]), main);
      const mainHistory = git(checkout, ["rev-list", "refs/remotes/origin/main"]).split("\n");
      if (method === "full") {
        assert.equal(git(checkout, ["rev-parse", "--is-shallow-repository"]), "false");
        assert.equal(mainHistory.length, 206);
        assert.ok(mainHistory.includes(oldest));
        const scanHistory = git(checkout, ["rev-list", "--all"]).split("\n");
        assert.ok(scanHistory.includes(topic));
        assert.equal(scanHistory.length, 207);
      } else {
        assert.equal(mainHistory.length, 200);
      }
    }
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
});

check("CircleCI security scan identifies stages and stops on scanner failure", () => {
  const config = parse(circleciConfig);
  const job = config.workflows["pr-pipeline"].jobs
    .map((entry) => entry["run-governance-check"])
    .find((entry) => entry?.name === "security-scan");
  const temporary = mkdtempSync(path.join(tmpdir(), "websites-security-scan-"));
  const bin = path.join(temporary, "bin");
  const home = path.join(temporary, "home");
  const trace = path.join(temporary, "trace");
  const bashEnv = path.join(temporary, "bash-env");
  const fixture = (file, lines) => writeFileSync(file, `${lines.join("\n")}\n`, { mode: 0o755 });
  try {
    mkdirSync(bin);
    mkdirSync(home);
    mkdirSync(path.join(temporary, "scripts"));
    writeFileSync(path.join(temporary, ".gitleaks.toml"), "fixture");
    fixture(path.join(bin, "mise"), [
      "#!/bin/bash",
      'case "$1" in',
      '  install) printf "install:%s %s\\n" "$2" "$3" >> "$TRACE_FILE" ;;',
      '  which) printf "which:%s\\n" "$2" >> "$TRACE_FILE"; [[ "${FAIL_STAGE:-}" != "resolve-$2" ]] || exit 1; printf "%s/%s\\n" "$STUB_BIN" "$2" ;;',
      "  *) exit 1 ;;",
      "esac",
    ]);
    for (const scanner of ["gitleaks", "trivy"]) {
      fixture(path.join(bin, scanner), [
        "#!/bin/bash",
        `printf '%s:%s\\n' '${scanner}' "$*" >> "$TRACE_FILE"`,
        `[[ "\u0024{FAIL_STAGE:-}" != '${scanner}' ]]`,
      ]);
    }
    fixture(path.join(temporary, "scripts/check-semgrep-full.sh"), [
      "#!/bin/bash",
      'printf "semgrep\\n" >> "$TRACE_FILE"',
      '[[ "${FAIL_STAGE:-}" != semgrep ]]',
    ]);
    const run = (failStage = "") => {
      rmSync(path.join(home, ".local"), { force: true, recursive: true });
      writeFileSync(trace, "");
      writeFileSync(bashEnv, "");
      const result = spawnSync("/bin/bash", ["--noprofile", "--norc", "-eo", "pipefail", "-c", job.command], {
        cwd: temporary,
        encoding: "utf8",
        env: { HOME: home, PATH: `${bin}:/usr/bin:/bin`, BASH_ENV: bashEnv, TRACE_FILE: trace, STUB_BIN: bin, FAIL_STAGE: failStage },
      });
      return { ...result, trace: readFileSync(trace, "utf8").trim().split("\n").filter(Boolean) };
    };
    const success = run();
    assert.equal(success.status, 0, success.stderr);
    assert.deepEqual(success.trace, [
      "install:gitleaks trivy", "which:gitleaks", "which:trivy",
      "gitleaks:detect --source . --config .gitleaks.toml --redact --no-banner",
      "trivy:fs --scanners vuln --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 .",
      "semgrep",
    ]);
    const stages = [
      "Installing tools", "Tool installation complete", "Resolving gitleaks", "Resolved gitleaks",
      "Resolving trivy", "Resolved trivy", "Starting Gitleaks", "Gitleaks complete",
      "Starting Trivy", "Trivy complete", "Starting Semgrep", "Semgrep complete",
    ];
    let previous = -1;
    for (const stage of stages) {
      const position = success.stdout.indexOf(`[security-scan] ${stage}`);
      assert.ok(position > previous, `missing or out-of-order stage: ${stage}`);
      previous = position;
    }
    for (const [failure, started, completed, next, forbiddenTrace] of [
      ["resolve-gitleaks", "Resolving gitleaks", "Resolved gitleaks", "Resolving trivy", "which:trivy"],
      ["gitleaks", "Starting Gitleaks", "Gitleaks complete", "Starting Trivy", "trivy:"],
      ["trivy", "Starting Trivy", "Trivy complete", "Starting Semgrep", "semgrep"],
      ["semgrep", "Starting Semgrep", "Semgrep complete", null, null],
    ]) {
      const failed = run(failure);
      assert.notEqual(failed.status, 0, `${failure} must fail the job`);
      assert.ok(failed.stdout.includes(`[security-scan] ${started}`));
      assert.ok(!failed.stdout.includes(`[security-scan] ${completed}`));
      if (next) assert.ok(!failed.stdout.includes(`[security-scan] ${next}`));
      if (forbiddenTrace) assert.ok(!failed.trace.some((line) => line.startsWith(forbiddenTrace)));
    }
  } finally {
    rmSync(temporary, { force: true, recursive: true });
  }
});

check("CircleCI memory predicate fails closed without full governance setup", () => {
  const config = parse(circleciConfig);
  const steps = config.jobs["validate-memory"].steps;
  assert.equal(steps[0], "checkout");
  assert.equal(steps.length, 3);
  const predicate = steps[2].run.command;
  const temporary = mkdtempSync(path.join(tmpdir(), "websites-ci-memory-"));
  try {
    const evaluate = (contents) => {
      const file = path.join(temporary, "memory.json");
      if (contents === null) rmSync(file, { force: true });
      else writeFileSync(file, contents);
      return spawnSync("bash", ["-c", predicate], { cwd: temporary, encoding: "utf8" }).status;
    };
    assert.equal(evaluate(JSON.stringify({ meta: { version: "1.0" }, preamble: { bootstrap: false, search: true }, entries: [] })), 0);
    for (const invalid of [null, "{", "{}", JSON.stringify({ meta: { version: "1.0" }, preamble: { bootstrap: "true", search: true }, entries: [] })]) {
      assert.notEqual(evaluate(invalid), 0);
    }
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
});

if (failures.length > 0) {
  console.error(`\n${failures.length} operator-contract test(s) failed.`);
  process.exitCode = 1;
}
