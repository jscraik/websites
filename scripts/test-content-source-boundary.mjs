import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";

const entrypoint = "scripts/validate-content-source-boundary.mjs";
const policy = "scripts/lib/content-source-policy.mjs";
const boundaryDoc = "docs/implementation-notes/content-source-boundary.md";
const collectionPaths = ["src/content/work", "src/content/blog", "src/content/proof"];
const sourcePaths = ["src/content.config.ts", "src/pages/work/[slug].astro", "src/pages/blog/index.astro"];
const manifest = {
	scripts: { "validate:content-source-boundary": "node " + entrypoint },
};

function fixture(t) {
	const root = mkdtempSync(join(tmpdir(), "content-source-test-"));
	t.after(() => rmSync(root, { recursive: true, force: true }));
	for (const path of [entrypoint, policy, boundaryDoc, "README.md"]) {
		mkdirSync(dirname(join(root, path)), { recursive: true });
		copyFileSync(path, join(root, path));
	}
	for (const path of collectionPaths) mkdirSync(join(root, path), { recursive: true });
	for (const path of sourcePaths) {
		mkdirSync(dirname(join(root, path)), { recursive: true });
		writeFileSync(join(root, path), "");
	}
	writeFileSync(join(root, "package.json"), JSON.stringify(manifest));
	return root;
}

function validate(root, diagnosticDirectory = root) {
	const result = spawnSync(process.execPath, [entrypoint], {
		cwd: root,
		encoding: "utf8",
		env: {
			...process.env,
			TMPDIR: diagnosticDirectory,
			TEMP: diagnosticDirectory,
			TMP: diagnosticDirectory,
		},
	});
	assert.ifError(result.error);
	return result;
}

test("rejects a printed command or a masked exit status", (t) => {
	const root = fixture(t);
	const key = "validate:content-source-boundary";
	const command = manifest.scripts[key];
	for (const script of ["echo " + command, command + " || true", command]) {
		writeFileSync(join(root, "package.json"), JSON.stringify({ scripts: { [key]: script } }));
		const result = validate(root);
		assert.equal(result.status, script === command ? 0 : 1);
		if (script !== command) assert.match(result.stderr, /must invoke/);
	}
});

test("accepts repo-backed content, then rejects and accepts a corrected side-effect import", (t) => {
	const root = fixture(t);
	const target = join(root, sourcePaths[0]);
	writeFileSync(target, 'import "pg-tools";\n');
	assert.equal(validate(root).status, 0);
	writeFileSync(target, 'import "pg-tools";\nimport "pg";\n');
	const failure = validate(root);
	assert.equal(failure.status, 1);
	assert.match(failure.stderr, /src\/content\.config\.ts:2: forbidden pg import/);
	assert.doesNotMatch(failure.stdout, /passed/);
	const path = /Diagnostic log: (.+)/.exec(failure.stderr)[1];
	assert.equal(readFileSync(path, "utf8"), failure.stderr.split("Diagnostic log: ")[0]);
	writeFileSync(target, 'import "pg-tools";\n');
	assert.equal(validate(root).status, 0);
});

test("reports Astro content-surface and package dependency violations together", (t) => {
	const root = fixture(t);
	rmSync(join(root, sourcePaths[1]));
	writeFileSync(
		join(root, "package.json"),
		JSON.stringify({ ...manifest, optionalDependencies: { pg: "1.0" } }),
	);
	const failure = validate(root);
	assert.equal(failure.status, 1);
	assert.match(failure.stderr, /optionalDependencies includes database\/CMS dependency 'pg'/);
	assert.match(failure.stderr, /src\/pages\/work\/\[slug\]\.astro: missing file-backed/);
});

test("malformed and wrong-shaped manifests fail without echoing manifest content", (t) => {
	const root = fixture(t);
	writeFileSync(join(root, "package.json"), '{"password":"private-value",BAD}');
	const malformed = validate(root);
	assert.equal(malformed.status, 1);
	assert.match(malformed.stderr, /package\.json could not be parsed as JSON/);
	assert.doesNotMatch(malformed.stderr, /private-value/);
	writeFileSync(join(root, "package.json"), "null");
	const wrongShape = validate(root);
	assert.equal(wrongShape.status, 1);
	assert.match(wrongShape.stderr, /package\.json: expected a JSON object/);
});

test("keeps the validation failure when temporary log creation fails", (t) => {
	const root = fixture(t);
	rmSync(join(root, "package.json"));
	const failure = validate(root, join(root, "absent"));
	assert.equal(failure.status, 1);
	assert.match(failure.stderr, /Could not read inputs \(ENOENT\): package\.json/);
	assert.match(failure.stderr, /Could not save diagnostic log \(ENOENT\)/);
});
