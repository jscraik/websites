const { normalize, sep } = require("node:path");
const MAX_ROUTE_PATH_LENGTH = 512;
const MAX_ROUTE_SEGMENTS = 64;
function normalizeRepoPath(relativePath) {
	if (typeof relativePath !== "string" || relativePath.trim().length === 0) {
		return "";
	}
	const normalized = normalize(relativePath)
		.replace(/\\/g, "/")
		.replace(/^\.\//, "");
	return normalized === "." ? "" : normalized;
}

function hasParentSegment(relativePath) {
	return relativePath.split(/[\\/]+/).includes("..");
}

function isInsideRepo(relativePath) {
	if (typeof relativePath !== "string") return false;
	const normalized = normalizeRepoPath(relativePath);
	return (
		normalized.length > 0 &&
		!hasParentSegment(relativePath) &&
		!/^[A-Za-z]:\//.test(normalized) &&
		!normalized.startsWith("..") &&
		!normalized.startsWith(sep) &&
		!normalized.startsWith("/")
	);
}

function validateRoutePathShape(relativePath, path, errors) {
	const normalized = normalizeRepoPath(relativePath);
	if (normalized.length > MAX_ROUTE_PATH_LENGTH) {
		errors.push(`${path} must be at most ${MAX_ROUTE_PATH_LENGTH} characters`);
	}
	if (normalized.split("/").length > MAX_ROUTE_SEGMENTS) {
		errors.push(`${path} must have at most ${MAX_ROUTE_SEGMENTS} segments`);
	}
}

function matchesPattern(relativePath, pattern) {
	const patternSegments = normalizeRepoPath(pattern).split("/");
	const pathSegments = normalizeRepoPath(relativePath).split("/");
	let patternIndex = 0;
	let pathIndex = 0;
	let globstarIndex = -1;
	let globstarPathIndex = 0;
	const maxSteps = (patternSegments.length + 1) * (pathSegments.length + 1);
	let steps = 0;
	while (pathIndex < pathSegments.length) {
		steps += 1;
		if (steps > maxSteps) {
			return false;
		}
		const patternSegment = patternSegments[patternIndex];
		if (patternSegment === "**") {
			globstarIndex = patternIndex;
			globstarPathIndex = pathIndex;
			patternIndex += 1;
			continue;
		}
		if (
			patternSegment !== undefined &&
			matchSegment(patternSegment, pathSegments[pathIndex])
		) {
			patternIndex += 1;
			pathIndex += 1;
			continue;
		}
		if (globstarIndex >= 0) {
			patternIndex = globstarIndex + 1;
			globstarPathIndex += 1;
			pathIndex = globstarPathIndex;
			continue;
		}
		return false;
	}
	return patternSegments
		.slice(patternIndex)
		.every((segment) => segment === "**");
}

function matchSegment(patternSegment, pathSegment) {
	if (patternSegment === "*") return true;
	const parts = patternSegment.split("*");
	if (parts.length === 1) return patternSegment === pathSegment;
	let cursor = 0;
	const first = parts[0] ?? "";
	if (first.length > 0) {
		if (!pathSegment.startsWith(first)) return false;
		cursor = first.length;
	}
	for (let index = 1; index < parts.length; index += 1) {
		const part = parts[index] ?? "";
		if (part.length === 0) continue;
		const found = pathSegment.indexOf(part, cursor);
		if (found === -1) return false;
		cursor = found + part.length;
	}
	const last = parts.at(-1) ?? "";
	return last.length === 0 || pathSegment.endsWith(last);
}

function uniqueStrings(values) {
	return Array.from(new Set(values));
}

function buildPolicyRoute(policy, changedFiles) {
	const normalizedChangedFiles = uniqueStrings(
		changedFiles.map(normalizeRepoPath).filter((file) => file.length > 0),
	);
	const routedModules = [];
	for (const module of policy.policyModules) {
		const matchedFiles = normalizedChangedFiles.filter((file) =>
			module.changedFilePatterns.some((pattern) =>
				matchesPattern(file, pattern),
			),
		);
		if (matchedFiles.length === 0) continue;
		routedModules.push({
			id: module.id,
			path: module.path,
			changedFilePatterns: module.changedFilePatterns,
			sourceRules: module.sourceRules,
			requiredGates: module.requiredGates,
			matchedFiles,
		});
	}
	return {
		schemaVersion: "coding-policy-route/v1",
		policySchemaVersion: policy.schemaVersion,
		authority: policy.authority,
		entrypoints: policy.entrypoints,
		changedFiles: normalizedChangedFiles,
		policyModules: routedModules,
		requiredGates: uniqueStrings(
			routedModules.flatMap((module) => module.requiredGates),
		),
		claimBoundaries: policy.claimBoundaries,
	};
}

module.exports = { normalizeRepoPath, isInsideRepo, validateRoutePathShape, buildPolicyRoute, uniqueStrings };
