import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { test } from "node:test";
import policyChecks from "./lib/coding-policy.cjs";

const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));
const schema = readJson("contracts/coding-policy.schema.json");
const policy = readJson("coding-policy.json");

test("reports schema, module and claim errors in one pass", () => {
	const bad = structuredClone(policy);
	bad.policyModules[1].id = bad.policyModules[0].id;
	bad.policyModules[0].changedFilePatterns = ["../bad"];
	bad.policyModules[0].sourceRules = ["unknown"];
	bad.policyModules[0].requiredGates = [];
	bad.claimBoundaries = [""];
	const errors = policyChecks.validatePolicy(bad, {}).join("\n");
	for (const message of ["schema root", "duplicates", "missing required module", "repo-relative",
		"unknown rule", "requiredGates must be a non-empty array", "claimBoundaries[0]"]) {
		assert.ok(errors.includes(message), message);
	}
	assert.deepEqual(policyChecks.validatePolicy(policy, schema), []);
});

function fixtureEnvironment() {
	return Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("GIT_")));
}

function invoke(script, args, cwd = process.cwd()) {
	const result = spawnSync(process.execPath, [resolve("scripts", script), "--json", ...args], { cwd, encoding: "utf8", env: fixtureEnvironment() });
	assert.ifError(result.error);
	return { status: result.status, output: JSON.parse(result.stdout) };
}

test("routes changed paths and rejects paths outside the repository", () => {
	const script = "validate-coding-policy.cjs";
	const valid = invoke(script, ["--changed-files", "--", "src/a.ts", "src/a.ts"]);
	assert.equal(valid.status, 0);
	assert.deepEqual(valid.output.changedFiles, ["src/a.ts"]);
	assert.ok(valid.output.policyModules.some((module) => module.id === "typescript"));
	const invalid = invoke(script, ["--changed-file", "../bad"]);
	assert.equal(invalid.status, 1);
	assert.deepEqual(invalid.output.errors, ["changedFiles[0] must be repo-relative"]);
});

test("size checks cover untracked tooling, including all-file runs", (t) => {
	const root = mkdtempSync(join(tmpdir(), "size-inventory-"));
	t.after(() => rmSync(root, { recursive: true, force: true }));
	assert.equal(spawnSync("git", ["init", "--quiet", root], { env: fixtureEnvironment() }).status, 0);
	mkdirSync(join(root, "scripts"));
	const file = join(root, "scripts", "fixture.mjs");
	writeFileSync(file, "// fixture\n".repeat(501));
	for (const args of [[], ["--all"]]) {
		const result = invoke("check-code-size.mjs", args, root);
		assert.equal(result.status, 1);
		assert.equal(result.output.checkedProductionFiles, 1);
		assert.equal(result.output.findings[0].max, 500);
	}
	writeFileSync(file, "// fixture\n".repeat(500));
	assert.equal(invoke("check-code-size.mjs", [], root).status, 0);
});
