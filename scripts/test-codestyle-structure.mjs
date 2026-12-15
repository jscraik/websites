import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";

const checker = "scripts/check-codestyle-structure.mjs";
const cli = "scripts/validate-content-source-boundary.mjs";
const policy = "scripts/lib/content-source-policy.mjs";
const files = [
	checker,
	cli,
	policy,
	"scripts/lib/code-structure.mjs",
	"scripts/validate-design-system.mjs",
	"scripts/lib/design-system-contrast.mjs",
	"scripts/lib/design-system-expectations.mjs",
	"scripts/lib/design-system-surface-checks.mjs",
];

function fixture(t, tools = true) {
	const root = mkdtempSync(join(tmpdir(), "codestyle-structure-test-"));
	t.after(() => rmSync(root, { recursive: true, force: true }));
	mkdirSync(join(root, "src"));
	for (const path of files) {
		mkdirSync(dirname(join(root, path)), { recursive: true });
		copyFileSync(path, join(root, path));
	}
	if (tools) symlinkSync(resolve("node_modules"), join(root, "node_modules"), "dir");
	return root;
}

function run(root) {
	const result = spawnSync(process.execPath, [checker], {
		cwd: root,
		encoding: "utf8",
	});
	assert.ifError(result.error);
	return result;
}

function setPolicy(root, declaration) {
	writeFileSync(join(root, policy), declaration);
}

test("both Codestyle modes propagate a structure failure", (t) => {
	const root = fixture(t);
	writeFileSync(join(root, "CODESTYLE.md"), "fixture");
	writeFileSync(join(root, "scripts/check-codestyle-parity.sh"), "exit 0\n");
	const scripts = { "codestyle:foundation": "true", "validate:fast": "node " + checker, check: "true" };
	writeFileSync(join(root, "package.json"), JSON.stringify({ scripts }));
	setPolicy(root, "export function contentSourceFailures() {\n" + "\n".repeat(15) + "}\n");
	for (const flags of [[], ["--fast"]]) {
		const args = ["scripts/validate-codestyle.sh", "--repo-root", root, ...flags];
		const result = spawnSync("bash", args, { encoding: "utf8" });
		assert.equal(result.status, 1, result.stderr);
		assert.match(result.stderr, /function lines 17 exceeds 15/);
	}
});

test("accepts exactly 15 function lines, 3 nested levels, complexity 10 and 500 file lines", (t) => {
	const root = fixture(t);
	const guards = Array(6).fill("  if (value) return [];").join("\r\n");
	const declaration = [
		"export function contentSourceFailures(value) {",
		guards,
		"  if (value) {",
		"    while (value) {",
		"      if (value) return [];",
		"    }",
		"  }",
		"  return [];",
		"  // physical line 14",
		"}",
	].join("\r\n");
	const source = declaration + "\r\n" + "// context\r\n".repeat(485);
	setPolicy(root, source);
	assert.equal(run(root).status, 0);
	setPolicy(root, source + "// one line too many\r\n");
	const rejected = run(root);
	assert.equal(rejected.status, 1);
	assert.match(rejected.stderr, /file lines 501 exceeds 500/);
	setPolicy(root, source);
	assert.equal(run(root).status, 0);
});

test("rejects a 16-line function, depth 4 and complexity 11 from separate changes", (t) => {
	const root = fixture(t);
	const violations = [
		[
			"export function contentSourceFailures() {\n" + "\n".repeat(13) + "return [];\n}\n",
			/function lines 16 exceeds 15/,
		],
		[
			"export function contentSourceFailures(x) { if(x){while(x){if(x){if(x) return [];}}} }\n",
			/nesting 4 exceeds 3/,
		],
		[
			"export function contentSourceFailures(x) { if (" +
				Array(10).fill("x").join(" && ") +
				") return []; }\n",
			/complexity 11 exceeds 10/,
		],
	];
	for (const [source, diagnostic] of violations) {
		setPolicy(root, source);
		const failure = run(root);
		assert.equal(failure.status, 1);
		assert.match(failure.stderr, diagnostic);
	}
});

test("rejects a second export, host dependencies, and a private downstream import", (t) => {
	const root = fixture(t);
	const candidate = "export function contentSourceFailures() { return []; }\n";
	setPolicy(
		root,
		'import { readFileSync } from "node:fs";\n' + candidate + "export const extra = process.pid;\n",
	);
	const failure = run(root);
	assert.equal(failure.status, 1);
	assert.match(failure.stderr, /export only the named contentSourceFailures/);
	assert.match(failure.stderr, /without imports/);
	assert.match(failure.stderr, /supplied inputs instead of process/);
	setPolicy(root, candidate);
	const consumer = join(root, "scripts/other.mjs");
	writeFileSync(consumer, 'await import("./lib/content-source-policy.mjs");\n');
	const bypass = run(root);
	assert.equal(bypass.status, 1);
	assert.match(
		bypass.stderr,
		/access the content-source policy through scripts\/validate-content-source-boundary/,
	);
	rmSync(consumer);
	assert.equal(run(root).status, 0);
});

test("fails closed for invalid syntax, a missing scoped file or an unavailable parser", (t) => {
	const root = fixture(t);
	setPolicy(root, "export function {");
	const invalid = run(root);
	assert.equal(invalid.status, 1);
	assert.match(invalid.stderr, /TypeScript parser/);
	rmSync(join(root, policy));
	const missing = run(root);
	assert.equal(missing.status, 1);
	assert.match(missing.stderr, /could not run.*ENOENT/);
	const noParser = run(fixture(t, false));
	assert.equal(noParser.status, 1);
	assert.match(noParser.stderr, /ERR_MODULE_NOT_FOUND.*|Cannot find package 'typescript'/);
});
