import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {
  checkDirty,
  checkHumanApprovals,
  currentCodexCompletion,
  currentCodeRabbitCompletion,
  currentBotReviews,
  stablePullRequest,
  cleanBotVerdicts,
  globMatches,
  loadScope,
  readChangedFiles,
  requiredChecks,
  rulesetApplies,
} from "./lib/pr-readiness-boundaries.mjs";
test("directory scope patterns include nested files", () => {
  assert.equal(globMatches("docs/implementation-notes/pr-readiness-gate.md", "docs/implementation-notes/"), true);
  assert.equal(globMatches("docs/implementation-notes/pr-readiness-gate.md", "docs/implementation-notes"), true);
});
test("CodeRabbit reply artifacts require exact identity, PR, head and complete supported layout", () => {
  const head = "a".repeat(40), prUrl = "https://github.com/jscraik/websites/pull/49";
  const body = `<!-- coderabbit-ai-generated:v1 -->\n\n<!-- This is an auto-generated reply by CodeRabbit -->\n\n> [!TIP]\n> For best results, initiate chat on the files or code changes.\n\n<details>\n<summary>🧩 Analysis chain</summary>\n\n🏁 Script executed:\n\n\`\`\`shell\ngh api repos/jscraik/websites/issues/comments/123\n\`\`\`\n\nLength of output: 5055\n\n---\n\n</details>\n\n\`@jscraik\`\n\nNo findings for ${head}.\n\n_You are interacting with an AI system._`;
  const entry = { id: 124, user: { id: 456, login: "coderabbitai[bot]", type: "Bot" }, html_url: `${prUrl}#issuecomment-124`, body, created_at: "2026-10-21T10:00:00Z", updated_at: "2026-10-21T10:00:00Z" };
  assert.equal(currentCodeRabbitCompletion([entry], head, prUrl), entry);
  const code_review = { commit_sha: head, status: "completed", has_any_findings: false, has_unresolved_findings: false };
  const codex = { ...entry, id: 125, html_url: `${prUrl}#issuecomment-125`,
    user: { ...entry.user, login: "chatgpt-codex-connector[bot]" },
    body: `<!-- codex-pull-request-review-summary -->\n<!-- codex-review-state:v1 ${JSON.stringify({ code_review })} -->` };
  const pr = { headRefOid: head, url: prUrl }, both = [codex, entry];
  assert.equal(cleanBotVerdicts(pr, both, both), true);
  const withConcern = [...both, { ...codex, id: 126, html_url: `${prUrl}#issuecomment-126`, body: "Blocking concern",
    created_at: "2026-10-21T11:00:00Z", updated_at: "2026-10-21T11:00:00Z" }];
  assert.equal(cleanBotVerdicts(pr, withConcern, withConcern), false);
  assert.equal(cleanBotVerdicts(pr, both, withConcern), false);
  const refreshed = [{ ...codex, updated_at: "2026-10-21T12:00:00Z" }, entry, withConcern[2]];
  assert.equal(cleanBotVerdicts(pr, refreshed, refreshed), true);
  for (const { user } of both) {
    const formal = { user, created_at: "2026-10-21T13:00:00Z", updated_at: "2026-10-21T13:00:00Z" };
    assert.equal(cleanBotVerdicts(pr, refreshed, [...refreshed, formal]), false);
  }
  for (const changed of [[entry], [codex], [codex, { ...entry, body: "changed" }],
    [entry, { ...codex, updated_at: "2027-01-01T00:00:00Z" }]]) {
    assert.equal(cleanBotVerdicts(pr, both, changed), false);
    assert.equal(cleanBotVerdicts(pr, changed, both), false);
  }
  const invalid = [
    { ...entry, user: { ...entry.user, login: "author" } },
    { ...entry, user: { ...entry.user, type: "User" } },
    { ...entry, html_url: "https://github.com/other/repo/pull/49#issuecomment-124" },
    ...[body.replace(head, "b".repeat(40)), body + "\nFinding: unsafe write", body.replace(":v1", ":v2"),
      body.replace("No findings for", "> No findings for"), body.replace("No findings for", "Inspection incomplete for"),
      body.replace("gh api repos/jscraik/websites/issues/comments/123", "echo 'Inspection failed'"),
      body.replace("Length of output: 5055", "A defect remains")].map(value => ({ ...entry, body: value })),
  ];
  for (const candidate of invalid) assert.equal(currentCodeRabbitCompletion([candidate], head, prUrl), null);
  const later = { ...entry, id: 125, html_url: `${prUrl}#issuecomment-125`, created_at: "2026-10-21T10:01:00Z", updated_at: "2026-10-21T10:01:00Z" };
  for (const body of ["A source defect remains.", "Review incomplete.", "> No findings for " + head]) {
    const concern = { ...later, body };
    assert.equal(currentCodeRabbitCompletion([entry, concern], head, prUrl), null);
    assert.equal(currentCodeRabbitCompletion([concern, entry], head, prUrl), null);
    const editedOlder = { ...concern, created_at: "2026-10-20T10:00:00Z" };
    assert.equal(currentCodeRabbitCompletion([editedOlder, entry], head, prUrl), null);
    const editedClean = { ...entry, updated_at: "2026-10-21T10:02:00Z" };
    assert.equal(currentCodeRabbitCompletion([editedClean, concern], head, prUrl), null);
    assert.equal(currentCodeRabbitCompletion([concern, editedClean], head, prUrl), null);
  }
  assert.equal(currentCodeRabbitCompletion([entry, later], head, prUrl), later);
  assert.equal(currentCodeRabbitCompletion([entry, { ...later, updated_at: entry.updated_at, created_at: entry.created_at }], head, prUrl), null);
  assert.equal(currentCodeRabbitCompletion([entry, { ...later, updated_at: "invalid" }], head, prUrl), null);
});
test("solo-maintainer human quorum can be zero without satisfying bot-review lanes", () => {
  const result = { blockers: [], reviews: { current_codex: 0, current_coderabbit: 0 } };
  checkHumanApprovals(result, [], 0, "current", (target, code) => target.blockers.push(code));
  assert.deepEqual(result.blockers, []);
  assert.deepEqual(result.reviews, { current_codex: 0, current_coderabbit: 0 });
});
test("formal review artifacts reject human impersonation, stale heads and invalid states", () => {
  const head = "a".repeat(40), prUrl = "https://github.com/jscraik/websites/pull/49";
  for (const login of ["coderabbitai[bot]", "chatgpt-codex-connector[bot]"]) {
    const entry = { id: 123, user: { id: 456, type: "Bot", login }, commit_id: head, html_url: `${prUrl}#pullrequestreview-123`, state: "COMMENTED" };
    assert.deepEqual(currentBotReviews([entry], head, prUrl, login), [entry]);
    for (const candidate of [
      { ...entry, user: { ...entry.user, login: "codex-coderabbit-attacker", type: "User" } },
      { ...entry, user: { ...entry.user, type: "User" } },
      { ...entry, user: { ...entry.user, id: 0 } },
      { ...entry, commit_id: "b".repeat(40) },
      { ...entry, html_url: "https://github.com/other/repo/pull/49#pullrequestreview-123" },
      ...["CHANGES_REQUESTED", "DISMISSED", "PENDING", ""].map(state => ({ ...entry, state })),
    ]) assert.deepEqual(currentBotReviews([candidate], head, prUrl, login), []);
  }
  assert.deepEqual(currentBotReviews([], head, prUrl, "unknown"), []);
});
test("non-zero human quorum and unknown policy fail closed", () => {
  for (const required of [1, 2, undefined, -1, "0"]) {
    const result = { blockers: [] };
    checkHumanApprovals(result, [], required, "current", (target, code) => target.blockers.push(code));
    assert.equal(result.blockers.length, 1);
  }
});
test("merge needs unchanged revisions and a complete, resolved live inventory", () => {
  const repo = "jscraik/websites";
  const pr = { number: 49, url: `https://github.com/${repo}/pull/49`, headRefName: "feature",
    headRefOid: "a".repeat(40), baseRefName: "main", baseRefOid: "b".repeat(40) };
  const reviewThreads = { totalCount: 1, pageInfo: { hasNextPage: false }, nodes: [{ isResolved: true }] };
  const live = { ...pr, state: "OPEN", isDraft: false, mergeStateStatus: "CLEAN", reviewDecision: null, reviewThreads };
  assert.ok(stablePullRequest(repo, pr, live));
  assert.ok(stablePullRequest(repo, pr, { ...live, mergeStateStatus: "UNSTABLE" }));
  for (const change of [{ headRefOid: "other" }, { baseRefOid: "other" }, { baseRefName: "other" },
    { url: "other" }, { number: 42 }, { state: "CLOSED" }, { isDraft: true }, { mergeStateStatus: "BLOCKED" },
    { reviewDecision: "CHANGES_REQUESTED" }, { reviewThreads: null },
    { reviewThreads: { ...reviewThreads, nodes: [{ isResolved: false }] } },
    { reviewThreads: { ...reviewThreads, totalCount: 2 } },
    { reviewThreads: { ...reviewThreads, pageInfo: { hasNextPage: true } } }]) {
    assert.equal(stablePullRequest(repo, pr, { ...live, ...change }), false);
  }
  assert.equal(stablePullRequest(repo, pr, null), false);
  assert.equal(cleanBotVerdicts(pr, [], []), false);
});
test("Codex artifact detection rejects stale, unauthenticated and incomplete summaries", () => {
  const head = "a".repeat(40), prUrl = "https://github.com/jscraik/websites/pull/49";
  const state = { code_review: { commit_sha: head, status: "completed", has_any_findings: false, has_unresolved_findings: false } };
  const body = (value) => `<!-- codex-pull-request-review-summary -->\n<!-- codex-review-state:v1 ${JSON.stringify(value)} -->`;
  const entry = { id: 123, user: { id: 456, login: "chatgpt-codex-connector[bot]", type: "Bot" }, html_url: `${prUrl}#issuecomment-123`, body: body(state) };
  assert.equal(currentCodexCompletion([entry], head, prUrl), entry);
  const invalid = [
    { ...entry, user: { ...entry.user, login: "author" } },
    { ...entry, user: { ...entry.user, type: "User" } },
    { ...entry, html_url: "https://github.com/other/repo/pull/49#issuecomment-123" },
    { ...entry, body: "<!-- codex-pull-request-review-summary -->\n<!-- codex-review-state:v1 broken -->" },
    { ...entry, body: body({ security_review: state.code_review }) },
    ...["running", "failed"].map(status => ({ ...entry, body: body({ code_review: { ...state.code_review, status } }) })),
    { ...entry, body: body({ code_review: { ...state.code_review, commit_sha: "b".repeat(40) } }) },
    { ...entry, body: body({ code_review: { ...state.code_review, has_unresolved_findings: true } }) },
    { ...entry, body: body({ code_review: { ...state.code_review, has_any_findings: null } }) },
  ];
  for (const candidate of invalid) assert.equal(currentCodexCompletion([candidate], head, prUrl), null);
  assert.equal(currentCodexCompletion([entry, entry], head, prUrl), null);
  const later = { ...entry, id: 124, html_url: `${prUrl}#issuecomment-124` };
  assert.equal(currentCodexCompletion([entry, later], head, prUrl), null);
  const laterFinding = { ...later, body: body({ code_review: { ...state.code_review, has_any_findings: true, has_unresolved_findings: true } }) };
  assert.equal(currentCodexCompletion([entry, laterFinding], head, prUrl), null);
  assert.equal(currentCodexCompletion([laterFinding, entry], head, prUrl), null);
});
test("single-star patterns stay within one path segment", () => {
  assert.equal(globMatches("scripts/validate-pr-readiness.mjs", "scripts/*.mjs"), true);
  assert.equal(globMatches("scripts/lib/pr-readiness-boundaries.mjs", "scripts/*.mjs"), false);
});
test("double-star patterns cross path segments", () => {
  assert.equal(globMatches("scripts/lib/pr-readiness-boundaries.mjs", "scripts/**/*.mjs"), true);
  assert.equal(globMatches("scripts/validate-pr-readiness.mjs", "scripts/**/*.mjs"), true);
});
test("exact patterns include the path itself and its descendants", () => {
  assert.equal(globMatches("package.json", "package.json"), true);
  assert.equal(globMatches("package.json/backup", "package.json"), true);
  assert.equal(globMatches("package-lock.json", "package.json"), false);
});
test("rulesets honor all-branch, glob, and exclusion targets", () => {
  const base = { enforcement: "active", target: "branch" };
  assert.equal(rulesetApplies({ ...base, conditions: { ref_name: { include: ["~ALL"] } } }, "release/candidate"), true);
  assert.equal(rulesetApplies({ ...base, conditions: { ref_name: { include: ["release/*"] } } }, "release/candidate"), true);
  assert.equal(rulesetApplies({ ...base, conditions: { ref_name: { include: ["~ALL"], exclude: ["release/*"] } } }, "release/candidate"), false);
  assert.equal(rulesetApplies({ ...base, conditions: { ref_name: { include: ["~DEFAULT_BRANCH"] } } }, "main"), true);
});
test("scope manifests fail closed without applying malformed fields", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "portfolio-pr-readiness-"));
  const scopeFile = path.join(directory, "scope.json");
  await writeFile(
    scopeFile,
    JSON.stringify({
      schema_version: "portfolio-pr-scope/v1",
      allowed_paths: ["scripts", 42],
      excluded_paths: ["docs", null],
      dirty_allowed_paths: "runtime/**",
      max_files: -1,
    })
  );
  const result = { blockers: [] };
  const scope = loadScope(
    result,
    { allowPath: ["package.json"], allowDirty: [], scopeFile },
    (target, code, message, evidence) => target.blockers.push({ code, message, evidence })
  );
  assert.deepEqual(scope.allowed_paths, ["package.json"]);
  assert.deepEqual(scope.excluded_paths, []);
  assert.deepEqual(scope.dirty_allowed_paths, []);
  assert.equal(scope.max_files, null);
  assert.deepEqual(
    result.blockers.map((blocker) => blocker.code),
    ["scope_field_invalid", "scope_field_invalid", "scope_dirty_allowed_paths_invalid", "scope_max_files_invalid"]
  );
  await rm(directory, { recursive: true, force: true });
});
test("changed and dirty paths preserve NUL-delimited filenames exactly", () => {
  const changedResult = {};
  const changed = readChangedFiles(
    changedResult,
    { base: "origin/main", head: "HEAD" },
    null,
    () => ({ ok: true, stdout: "dir/with space/file -> still-a-name\0exact-name\0", output: "" }),
    "git",
    "gh"
  );
  assert.deepEqual(changed, ["dir/with space/file -> still-a-name", "exact-name"]);
  const dirtyResult = { blockers: [] };
  const scope = { dirty_allowed_paths: ["**"] };
  checkDirty(
    dirtyResult,
    scope,
    () => ({ ok: true, stdout: "R  new name\0old name\0 M file -> literal\0", output: "" }),
    "git",
    (target, code, message, evidence) => target.blockers.push({ code, message, evidence })
  );
  assert.deepEqual(dirtyResult.dirty_worktree.files, ["new name", "old name", "file -> literal"]);
});
test("required checks union active rulesets and branch protection", () => {
  const result = { blockers: [] };
  const commandJson = (_result, _command, args) => {
    if (args[0] === "api" && args.at(-1).endsWith("/rulesets")) return [{ id: 1 }];
    if (args[0] === "api" && args.at(-1).endsWith("/rulesets/1")) {
      return {
        enforcement: "active",
        target: "branch",
        conditions: { ref_name: { include: ["~ALL"] } },
        rules: [{ type: "required_status_checks", parameters: { required_status_checks: [{ context: "lint" }] } }, { type: "pull_request", parameters: { required_approving_review_count: 2 } }],
      };
    }
    return null;
  };
  const checks = requiredChecks(
    result,
    "jscraik/portfolio",
    "main",
    () => ({ ok: true, stdout: JSON.stringify({ required_status_checks: { contexts: ["test"], checks: [] }, required_pull_request_reviews: { required_approving_review_count: 1 } }), output: "" }),
    "gh",
    commandJson,
    (output) => ({ value: JSON.parse(output), error: null }),
    (target, code, message, evidence) => target.blockers.push({ code, message, evidence })
  );
  assert.deepEqual(checks.contexts, ["lint", "test"]);
  assert.equal(checks.requiredApprovals, 2);
  assert.equal(checks.source, "active repository ruleset + branch protection");
  assert.deepEqual(result.blockers, []);
});
test("required checks fail closed when branch protection lookup is unavailable", () => {
  const result = { blockers: [] };
  const commandJson = (_result, _command, args) => {
    if (args[0] === "api" && args.at(-1).endsWith("/rulesets")) return [];
    return null;
  };
  const checks = requiredChecks(
    result,
    "jscraik/portfolio",
    "main",
    () => ({ ok: false, code: 403, stdout: "", output: "gh: Resource not accessible by integration (HTTP 403)" }),
    "gh",
    commandJson,
    (output) => ({ value: JSON.parse(output), error: null }),
    (target, code, message, evidence) => target.blockers.push({ code, message, evidence })
  );
  assert.deepEqual(checks.contexts, []);
  assert.equal(result.blockers[0].code, "required_checks_unavailable");
  assert.equal(result.blockers[1].code, "required_checks_unconfigured");
});
test("repository rulesets are valid but do not impose branch approval policy", () => {
  const result = { blockers: [] };
  const checks = requiredChecks(result, "jscraik/portfolio", "main",
    () => ({ ok: true, stdout: JSON.stringify({ required_status_checks: { contexts: ["lint"] } }), output: "" }),
    "gh", (_result, _gh, args) => args.at(-1).endsWith("/rulesets") ? [{ id: 1 }] : {
      target: "repository", enforcement: "active", rules: [{ type: "pull_request", parameters: { required_approving_review_count: 2 } }],
    }, (output) => ({ value: JSON.parse(output), error: null }),
    (target, code) => target.blockers.push(code));
  assert.deepEqual(checks.contexts, ["lint"]);
  assert.equal(checks.requiredApprovals, 0);
  assert.deepEqual(result.blockers, []);
});
test("only an explicit unprotected-branch response permits absent protection", () => {
  for (const output of ["HTTP 404: Not Found", "HTTP 404: Resource not accessible by integration", "HTTP 404: Branch not protected"]) {
    const result = { blockers: [] };
    const commandJson = (_result, _gh, args) => args.at(-1).endsWith("/rulesets") ? [[{ id: 1 }]] : {
      target: "branch", enforcement: "active", rules: [{ type: "required_status_checks", parameters: { required_status_checks: [{ context: "lint" }] } }],
    };
    requiredChecks(result, "jscraik/portfolio", "main", () => ({ ok: false, output }), "gh", commandJson,
      (value) => ({ value: JSON.parse(value), error: null }), (target, code) => target.blockers.push(code));
    assert.deepEqual(result.blockers, output.includes("Branch not protected") ? [] : ["required_checks_unavailable"]);
  }
});
test("hosted approval policy preserves zero and rejects malformed counts", () => {
  for (const count of [0, -1, "0"]) {
    const result = { blockers: [] };
    const checks = requiredChecks(result, "jscraik/portfolio", "main",
      () => ({ ok: true, stdout: JSON.stringify({ required_status_checks: { contexts: ["lint"] }, required_pull_request_reviews: { required_approving_review_count: count } }), output: "" }),
      "gh", () => [], (output) => ({ value: JSON.parse(output), error: null }),
      (target, code) => target.blockers.push(code));
    assert.equal(checks.requiredApprovals, 0);
    assert.deepEqual(result.blockers, count === 0 ? [] : ["approval_policy_invalid"]);
  }
});
test("malformed ruleset lists cannot infer zero approvals from branch checks", () => {
  for (const payload of [{}, null, [null], [{}], [[{ id: "1" }]]]) {
    const result = { blockers: [] };
    requiredChecks(result, "jscraik/portfolio", "main",
      () => ({ ok: true, stdout: JSON.stringify({ required_status_checks: { contexts: ["lint"] } }), output: "" }),
      "gh", () => payload, (output) => ({ value: JSON.parse(output), error: null }),
      (target, code) => target.blockers.push(code));
    assert.ok(result.blockers.includes("approval_policy_invalid"));
  }
});
test("malformed ruleset detail cannot silently remove a human quorum", () => {
  for (const detail of [null, {}, { enforcement: "active", target: "branch", rules: {} }]) {
    const result = { blockers: [] };
    requiredChecks(result, "jscraik/portfolio", "main",
      () => ({ ok: false, output: "HTTP 404: Branch not protected" }), "gh",
      (_result, _gh, args) => args.at(-1).endsWith("/rulesets") ? [[{ id: 1 }]] : detail,
      (output) => ({ value: JSON.parse(output), error: null }),
      (target, code) => target.blockers.push(code));
    assert.ok(result.blockers.includes("approval_policy_invalid"));
  }
});
test("Codex split receipts need both authenticated reviews from the live quorum", () => {
  const head = "a".repeat(40), url = "https://github.com/example/site/pull/42";
  const comment = id => ({ id, updated_at: "2026-12-14T12:00:00Z", user: { id: 5, type: "Bot", login: "chatgpt-codex-connector[bot]" },
    html_url: `${url}#issuecomment-${id}`, body: entries[id - 1].body });
  const code = comment(1), security = comment(2);
  const proof = { reviewed_head: head, code_findings: "none", security_findings: "no_findings",
    code_receipt_url: code.html_url, security_receipt_url: security.html_url };
  const state = { code_review: { commit_sha: head, status: "completed", has_any_findings: null, has_unresolved_findings: null } };
  const summary = { ...comment(3), body: `<!-- codex-pull-request-review-summary -->\n<!-- codex-review-state:v1 ${JSON.stringify(state)} -->` };
  proof.summary_url = summary.html_url;
  proof.before = [summary, code, security];
  const check = (entries, patch) => currentCodexCompletion([summary, ...entries], head, url, { ...proof, ...patch });
  assert.equal(check([code, security]), code);
  for (const entry of [code, security]) {
    const edited = [code, security].map(item => item === entry ? { ...item, body: item.body + "\nNew finding" } : item);
    assert.equal(check(edited), null);
  }
  assert.equal(check([code, security], { before: [] }), null);
  assert.equal(check([code, { ...security, updated_at: "2026-12-14T12:01:00Z" }]), null);
  assert.equal(check([code, security], { summary_url: code.html_url }), null);
  assert.equal(currentCodexCompletion([code, security], head, url, proof), null);
  const stale = { ...summary, body: summary.body.replace(head, "b".repeat(40)) };
  assert.equal(currentCodexCompletion([stale, code, security], head, url, proof), null);
  const editedSummary = { ...summary, body: summary.body.replaceAll("null", "false") };
  assert.equal(currentCodexCompletion([editedSummary, code, security], head, url, proof), null);
  assert.equal(currentCodexCompletion([editedSummary, code], head, url, proof), null);
  const explicit = { ...proof, before: [editedSummary, code, security] };
  assert.equal(currentCodexCompletion([editedSummary, code, security], head, url, explicit), code);
  assert.equal(currentCodexCompletion([editedSummary, code], head, url, explicit), null);
  for (const patch of [{ reviewed_head: "b".repeat(40) }, { security_findings: null },
    { code_findings: "unknown" }, { security_receipt_url: code.html_url }]) {
    assert.equal(check([code, security], patch), null);
  }
  for (const entries of [[code], [security], [code, security, security], [code, { ...security, user: {} }],
    [code, { ...security, body: "unrecognised" }]]) assert.equal(check(entries), null);
});
test("native summaries require the same live bot comment and a full verified check", () => {
  const head = "a".repeat(40), url = "https://github.com/example/site/pull/42";
  const body = "<!-- coderabbit-ai-generated:v1 -->\n\nAutomatic review";
  const time = "2026-12-14T10:00:00Z";
  const entry = { id: 123, user: { id: 5, login: "coderabbitai[bot]", type: "Bot" },
    html_url: `${url}#issuecomment-123`, body, created_at: time, updated_at: time };
  const proof = { reviewed_head: head, summary_url: entry.html_url, summary_body: body, incremental: false, check_run_id: 7 };
  assert.equal(currentCodeRabbitCompletion([entry], head, url, proof), entry);
  for (const change of [{ incremental: true }, { reviewed_head: "b".repeat(40) }, { check_run_id: 0 },
    { summary_body: body + "edited" }, { summary_url: "https://github.com/other/project/pull/1#issuecomment-123" }]) {
    assert.equal(currentCodeRabbitCompletion([entry], head, url, { ...proof, ...change }), null);
  }
  assert.equal(currentCodeRabbitCompletion([entry], head, url), null);
});
import { combineChecks, combineThreads, liveProof, summarizeReviews } from "./lib/pr-review-evidence.mjs";
const head = "a".repeat(40), base = "b".repeat(40);
const pr = { headRefOid: head, baseRefOid: base, url: "https://github.com/o/r/pull/2" };
const state = { commit_sha: head, status: "completed", has_any_findings: null, has_unresolved_findings: null };
const revision = "**Reviewed commit:** `aaaaaaaaaa`";
const coverage = { sourceCommitId: head, coveredCommitId: head, kind: "reviewed" };
const check = { started_at: "2026-12-01T10:00:03Z", completed_at: "2026-12-01T10:00:05Z", id: 8, app: { id: 347564, slug: "coderabbitai" }, name: "CodeRabbit", status: "completed",
  conclusion: "success", head_sha: head, output: { summary: "Result: Success - Review completed\nRun ID: test\nCodeRabbit Review: [Open CodeRabbit Review](https://app.coderabbit.ai/change-stack/o/r/pull/2)" } };
function event(id, body) {
  const time = `2026-12-01T10:00:0${id}Z`;
  return { id, body, created_at: time, updated_at: time, html_url: `${pr.url}#issuecomment-${id}`,
    user: { id: id === 4 ? 2 : 3, type: "Bot", login: id === 4 ? "coderabbitai[bot]" : "chatgpt-codex-connector[bot]" } };
}
const entries = [
  event(1, `<!-- codex-review-receipt:v1 -->\n\nCodex Review: Didn't find any major issues. Hooray!\n\n${revision}\n\n<details> <summary>ℹ️ About Codex in GitHub</summary>\n<br/>\n\n[Your team has set up Codex to review pull requests in this repo](https://chatgpt.com/codex/cloud/settings/general). Reviews are triggered when you\n- Open a pull request for review\n- Mark a draft as ready\n- Comment \"@codex review\".\n\nIf Codex has suggestions, it will comment; otherwise it will react with 👍.\n\n\n</details>`),
  event(2, `<!-- codex-review-receipt:v1 -->\n\n### 🛡️ Codex Security Review · _Automatically triggered_\n\nSecurity review completed. No security issues were found in this pull request.\n\n${revision}\n\n[View security finding report](https://chatgpt.com/codex/cloud/tasks/task_test)\n\n_Only the user who started this review can view the report in Codex._\n\n<details> <summary>ℹ️ About Codex security reviews in GitHub</summary>\n<br/>\n\nThis is an experimental Codex feature. Security reviews are triggered when:\n- You comment \"@codex security review\"\n- A regular code review gets triggered (for example, \"@codex review\" or when a PR is opened), and you’re opted in so security review runs alongside code review\n\nOnce complete, Codex will leave suggestions, or a comment if no findings are found.\n\n\n</details>`),
  event(3, `<!-- codex-pull-request-review-summary -->\n<!-- codex-review-state:v1 ${JSON.stringify({ code_review: state, security_review: state })} -->`),
  event(4, `<!-- coderabbit-ai-generated:v1 -->\nNo actionable comments were generated in the recent review.\n<!-- final_review_risk_coverage:${JSON.stringify(coverage)} -->\nReviewing files that changed from the base of the PR and between ${base} and ${head}.`),
];
test("manual receipts match only explicit clean variants", () => {
  for (const ending of ["Nice work!", "Chef's kiss.", "Chef's kiss. Finding", ":tada:", ":tada: Finding", ":rocket:", "What shall we delve into next?", "Nice work! Finding", "Already looking forward to the next diff.", "Already looking forward to the next diff. Finding"]) {
    const items = entries.map(item => ({ ...item, body: item.body.replace("Hooray!", ending).replace(" · _Automatically triggered_", "") }));
    const candidate = liveProof(pr, items, [check], () => head);
    assert.equal(cleanBotVerdicts(pr, items, items, candidate, candidate), !ending.includes("Finding"));
  }
});
const proof = liveProof(pr, entries, [check], () => head);
test("direct verification reaches inventory and final clearance", () => {
  const { summary } = summarizeReviews([], pr, 0, { ...proof, before: entries }, () => entries);
  assert.equal(summary.current_codex, 1);
  assert.equal(summary.current_coderabbit, 1);
  assert.equal(cleanBotVerdicts(pr, entries, entries, proof, proof), true);
});
test("distinguish CodeRabbit status markers from walkthrough prose", () => {
  const result = text => {
    const events = [...entries.slice(0, 3), event(4, entries[3].body + "\n" + text)];
    return liveProof(pr, events, [check], () => head).rabbit;
  };
  assert.ok(result("The policy requires a non-incremental review and explains reviews paused by the author."));
  for (const marker of ["Reviews paused", "**Reviews paused** · [Why reviews pause](https://docs.coderabbit.ai)",
    "<!-- This is an auto-generated comment: review paused by coderabbit.ai -->",
    "> **Review skipped**", "Incremental review", "<summary>Incremental review</summary>"]) {
    assert.equal(result(marker), null);
  }
});
test("reject a changed check, unverified app, missing receipt, ambiguous revision or later concern", () => {
  for (const runs of [[], [check, check], [{ ...check, id: 9 }], [{ ...check, app: {} }],
    [{ ...check, head_sha: base }], [{ ...check, conclusion: "neutral" }]]) {
    assert.equal(cleanBotVerdicts(pr, entries, entries, proof, liveProof(pr, entries, runs, () => head)), false);
  }
  assert.equal(liveProof(pr, entries, [check], () => base).codex, null);
  for (const changed of [entries.slice(1), [...entries, event(5, "New concern")],
    [...entries.slice(0, 3), event(4, entries[3].body.replace(base, head))],
    [...entries.slice(0, 3), event(4, entries[3].body + "\nReviews paused")]]) {
    assert.equal(cleanBotVerdicts(pr, entries, changed, proof, liveProof(pr, changed, [check], () => head)), false);
  }
});
test("clean code cannot override a conflicting or unverified security review", () => {
  const clean = { ...state, has_any_findings: false, has_unresolved_findings: false };
  for (const security of [{ ...clean, has_any_findings: true }, { ...clean, has_unresolved_findings: true },
    { ...clean, status: "failed" }, { ...clean, commit_sha: base }, null, state, clean]) {
    const data = { code_review: clean, security_review: security };
    const summary = event(3, `<!-- codex-pull-request-review-summary -->\n<!-- codex-review-state:v1 ${JSON.stringify(data)} -->`);
    const pair = [summary, entries[3]];
    const evidence = liveProof(pr, pair, [check], () => head);
    assert.equal(cleanBotVerdicts(pr, pair, pair, evidence, evidence), security === clean);
  }
});
test("only a newer verified full review supersedes an intervening reply", () => {
  const summary = { ...entries[3], created_at: "2026-12-01T09:59:00Z" };
  const reply = { ...event(2, "Reviews resumed"), user: summary.user, id: 88 };
  const items = [summary, reply];
  const verify = run => liveProof(pr, items, [run], () => head).rabbit;
  assert.equal(currentCodeRabbitCompletion(items, head, pr.url, verify(check)), summary);
  assert.equal(currentCodeRabbitCompletion(items, head, pr.url), null);
  assert.equal(verify({ ...check, started_at: reply.created_at, completed_at: reply.created_at }), null);
  reply.updated_at = "2026-12-01T10:00:06Z";
  assert.equal(verify(check), null);
});
test("concerns during a check and conflicting current receipts block both snapshots", () => {
  const reply = { ...event(2, "Concern"), user: entries[3].user, updated_at: "2026-12-01T10:00:03.500Z" };
  const conflict = { ...entries[0], id: 91, html_url: pr.url + "#issuecomment-91",
    body: entries[0].body.replace("Didn't find any major issues. Hooray!", "Found 1 major issue") };
  const clean = { ...entries[2], body: entries[2].body.replaceAll("null", "false") };
  const earlier = { ...conflict, body: conflict.body.replace("aaaaaaaaaa", "bbbbbbbbbb") };
  for (const [receipt, expected] of [[conflict, false], [earlier, true]]) {
    const items = [entries[0], entries[1], clean, entries[3], receipt];
    const evidence = liveProof(pr, items, [check], () => head);
    assert.equal(cleanBotVerdicts(pr, items, items, evidence, evidence), expected);
  }
  for (const item of [reply, conflict]) {
    const items = [...entries, item];
    const evidence = liveProof(pr, items, [check], () => head);
    assert.equal(cleanBotVerdicts(pr, items, items, evidence, evidence), false);
  }
});
test("101 review threads must be complete, distinct, stable and resolved", () => {
  const pull = { ...pr, number: 2, headRefName: "topic", baseRefName: "main", state: "OPEN", isDraft: false,
    mergeStateStatus: "CLEAN", reviewDecision: null };
  const page = (nodes, more) => ({ data: { repository: { pullRequest: { ...pull, reviewThreads: {
    nodes, totalCount: 101, pageInfo: { hasNextPage: more, endCursor: more ? "a" : "b" } } } } } });
  const first = page(Array.from({ length: 100 }, (_, i) => ({ id: String(i), isResolved: true })), true);
  const last = page([{ id: "100", isResolved: true }], false);
  const valid = pages => stablePullRequest("o/r", pull, combineThreads(pages));
  assert.equal(valid([first, last]), true);
  assert.equal(valid([first]), false);
  assert.equal(valid([first, { errors: ["failed"], ...last }]), false);
  assert.equal(valid([first, page([{ id: "100", isResolved: false }], false)]), false);
  assert.equal(valid([first, page([{ id: "99", isResolved: true }], false)]), false);
  first.data.repository.pullRequest.headRefOid = base;
  assert.equal(valid([first, last]), false);
});
test("a clean prefix cannot conceal trailing findings on either receipt", () => {
  for (const index of [0, 1]) {
    const items = entries.map((entry, i) => i === index ? { ...entry, body: entry.body + "\n\nUnresolved issue" } : entry);
    const evidence = liveProof(pr, items, [check], () => head);
    assert.equal(cleanBotVerdicts(pr, items, items, evidence, evidence), false);
  }
});
test("only authenticated clean submissions during the full check are exempt", () => {
  const time = "2026-12-01T10:00:03.500Z";
  const review = { ...entries[3], formal: true, id: 92, html_url: pr.url + "#pullrequestreview-92", commit_id: head,
    body: "", state: "APPROVED", submitted_at: time, created_at: time, updated_at: time };
  const valid = patch => {
    const items = [...entries, { ...review, ...patch }];
    const evidence = liveProof(pr, items, [check], () => head);
    return cleanBotVerdicts(pr, items, items, evidence, evidence);
  };
  assert.ok(valid({}));
  assert.ok(valid({ state: "COMMENTED", body: "No actionable comments were generated in the recent review." }));
  for (const patch of [{ body: "Concern" }, { state: "CHANGES_REQUESTED" }, { commit_id: base }, { id: 93 }])
    assert.equal(valid(patch), false);
});
test("native check inventory spans pages and rejects truncation, duplicates and changed totals", () => {
  const first = { total_count: 101, check_runs: Array.from({ length: 100 }, (_, i) => ({ id: i + 20 })) };
  const last = { total_count: 101, check_runs: [check] };
  assert.ok(liveProof(pr, entries, combineChecks([first, last]), () => head).rabbit);
  for (const pages of [[first], [first, { ...last, total_count: 102 }], [first, { ...last, check_runs: [{ id: 20 }] }]])
    assert.deepEqual(combineChecks(pages), []);
});
test("older formal review edits invalidate an otherwise clean full review", () => {
  const submitted = "2026-12-01T09:00:00Z";
  const older = { ...entries[3], formal: true, id: 93, html_url: pr.url + "#pullrequestreview-93",
    commit_id: head, state: "COMMENTED", body: "Earlier review", submitted_at: submitted, created_at: submitted, updated_at: submitted };
  const first = [...entries, older];
  const validate = last => cleanBotVerdicts(pr, first, last, liveProof(pr, first, [check], () => head),
    liveProof(pr, last, [check], () => head));
  assert.ok(validate(first));
  for (const patch of [{ body: "New concern" }, { id: 94 }, { state: "CHANGES_REQUESTED" }])
    assert.equal(validate([...entries, { ...older, ...patch }]), false);
  assert.equal(validate(entries), false);
});
