const { existsSync } = require("node:fs");
const { join } = require("node:path");
const { isInsideRepo, normalizeRepoPath, validateRoutePathShape } = require("./policy-routing.cjs");
const expectedModules = new Map([
	["foundations", "codestyle/01-foundations.md"],
	["docs-config-release", "codestyle/04-docs-config-and-release.md"],
	["quality-security-ops", "codestyle/05-quality-security-ops.md"],
	["python", "codestyle/07-python.md"],
	["typescript", "codestyle/08-typescript.md"],
	["shell", "codestyle/10-shell-bash-zsh.md"],
	["package-managers", "codestyle/11-package-managers-pnpm-npm.md"],
	["git-workflow", "codestyle/13-git-workflow.md"],
	["security", "codestyle/16-security.md"],
	["testing", "codestyle/17-testing.md"],
	["development-workflow", "codestyle/19-development-workflow.md"],
]);
const expectedModuleIds = new Set(expectedModules.keys());
const expectedModulePaths = new Set(expectedModules.values());
const expectedSourceRules = new Set([
	"boy-scout",
	"ci-safety",
	"code-formatting",
	"commit-conventions",
	"context-artifacts",
	"context-writing-style",
	"dependency-management",
	"error-handling",
	"file-hygiene",
	"no-secrets",
	"plugin-evals",
	"rule-frontmatter",
	"script-as-black-box",
	"script-delegation",
	"skill-authoring",
	"stateful-artifacts",
	"sync-before-work",
	"testing-standards",
]);

function requireString(value, path, errors) {
	if (typeof value !== "string" || value.trim().length === 0) {
		errors.push(`${path} must be a non-empty string`);
	}
}

function isObject(value) {
	return value !== null && typeof value === "object" && !Array.isArray(value);
}

function requireObject(value, path, errors) {
	if (!isObject(value)) {
		errors.push(`${path} must be an object`);
		return false;
	}
	return true;
}

function requireOnlyKeys(value, allowedKeys, path, errors) {
	if (!requireObject(value, path, errors)) return;
	const allowed = new Set(allowedKeys);
	for (const key of Object.keys(value)) {
		if (!allowed.has(key)) {
			errors.push(`${path} additional property ${key} is not allowed`);
		}
	}
	for (const key of allowedKeys) {
		if (!(key in value)) {
			errors.push(`${path}.${key} is required`);
		}
	}
}

function requireUniqueStrings(values, path, errors) {
	const seen = new Set();
	for (const [index, value] of values.entries()) {
		requireString(value, `${path}[${index}]`, errors);
		if (typeof value !== "string") continue;
		if (seen.has(value)) {
			errors.push(`${path} duplicates ${value}`);
			continue;
		}
		seen.add(value);
	}
}

function requireRepoRelativePattern(pattern, path, errors) {
	requireString(pattern, path, errors);
	if (typeof pattern !== "string") return;
	if (!isInsideRepo(pattern)) {
		errors.push(`${path} must be repo-relative`);
	}
	if (pattern.includes("\\")) {
		errors.push(`${path} must use forward slashes`);
	}
	if (pattern.includes("//")) {
		errors.push(`${path} must not contain empty path segments`);
	}
	validateRoutePathShape(pattern, path, errors);
	for (const segment of normalizeRepoPath(pattern).split("/")) {
		if (segment.includes("**") && segment !== "**") {
			errors.push(`${path} must use ** only as a full path segment`);
		}
	}
}

function validateSchema(schema, errors) {
	const module = schema?.$defs?.policyModule;
	if (schema?.additionalProperties !== false) errors.push("schema root must disallow additional properties");
	if (module?.additionalProperties !== false) errors.push("schema policyModule must disallow additional properties");
	for (const key of ["sourceRules", "requiredGates", "changedFilePatterns"]) {
		if (module?.properties?.[key]?.uniqueItems !== true) errors.push("schema policyModule." + key + " must be unique");
	}
	validatePatternSchema(module, errors);
}

function validatePatternSchema(module, errors) {
	const patterns = module?.properties?.changedFilePatterns;
	if (!Array.isArray(module?.required) || !module.required.includes("changedFilePatterns")) {
		errors.push("schema policyModule.changedFilePatterns must be required");
	}
	if (patterns?.minItems !== 1) errors.push("schema policyModule.changedFilePatterns must be non-empty");
	if (patterns?.items?.type !== "string") errors.push("schema policyModule.changedFilePatterns items must be strings");
}

function validateHeader(policy, errors) {
	if (policy.schemaVersion !== "harness-coding-policy/v1") errors.push("schemaVersion must be harness-coding-policy/v1");
	if (policy.authority !== "canonical") errors.push("authority must be canonical");
	const paths = { human: "CODESTYLE.md", machine: "coding-policy.json", modules: "codestyle/README.md" };
	requireOnlyKeys(policy.entrypoints, Object.keys(paths), "entrypoints", errors);
	for (const [key, path] of Object.entries(paths)) {
		if (policy.entrypoints?.[key] !== path) errors.push("entrypoints." + key + " must be " + path);
	}
}

function validateIdentity(module, prefix, seen, errors) {
	const { id, path } = module ?? {};
	requireString(id, prefix + ".id", errors);
	requireString(path, prefix + ".path", errors);
	if (!expectedModuleIds.has(id)) errors.push(prefix + ".id is not a known policy module");
	if (!expectedModulePaths.has(path)) errors.push(prefix + ".path is not a known policy module path");
	const expected = expectedModules.get(id);
	if (expected !== undefined && path !== expected) errors.push(prefix + ".path must be " + expected + " for module " + id);
	if (seen.has(id)) errors.push(prefix + ".id duplicates " + id);
	seen.add(id);
	if (!isInsideRepo(path)) errors.push(prefix + ".path must be repo-relative");
	else if (!existsSync(join(process.cwd(), path))) errors.push(prefix + ".path does not exist: " + path);
}

function nonEmpty(values, path, errors) {
	if (Array.isArray(values) && values.length) return true;
	errors.push(path + " must be a non-empty array");
	return false;
}

function validateModule(module, prefix, seen, errors) {
	const lists = ["changedFilePatterns", "sourceRules", "requiredGates"];
	requireOnlyKeys(module, ["id", "path", ...lists], prefix, errors);
	validateIdentity(module, prefix, seen, errors);
	for (const key of lists) {
		const path = prefix + "." + key;
		const values = module?.[key];
		if (!nonEmpty(values, path, errors)) continue;
		requireUniqueStrings(values, path, errors);
		if (key === "changedFilePatterns") values.forEach((v, i) => requireRepoRelativePattern(v, path + "[" + i + "]", errors));
		if (key === "sourceRules") validateRules(values, path, errors);
	}
}

function validateRules(values, path, errors) {
	for (const rule of values) {
		if (!expectedSourceRules.has(rule)) errors.push(path + " contains unknown rule " + rule);
	}
}

function validatePolicy(policy, schema) {
	const errors = [];
	const keys = ["$schema", "schemaVersion", "authority", "entrypoints", "policyModules", "claimBoundaries"];
	requireOnlyKeys(policy, keys, "coding-policy", errors);
	if (!isObject(policy)) return errors;
	if (policy.$schema !== "./contracts/coding-policy.schema.json") errors.push("$schema must be ./contracts/coding-policy.schema.json");
	validateSchema(schema, errors);
	validateHeader(policy, errors);
	if (!nonEmpty(policy.policyModules, "policyModules", errors)) return errors;
	validateModules(policy.policyModules, errors);
	if (nonEmpty(policy.claimBoundaries, "claimBoundaries", errors)) {
		policy.claimBoundaries.forEach((value, i) => requireString(value, "claimBoundaries[" + i + "]", errors));
	}
	return errors;
}

function validateModules(modules, errors) {
	const seen = new Set();
	modules.forEach((module, i) => validateModule(module, "policyModules[" + i + "]", seen, errors));
	for (const id of expectedModuleIds) {
		if (!seen.has(id)) errors.push("policyModules missing required module " + id);
	}
}

module.exports = { validatePolicy };
