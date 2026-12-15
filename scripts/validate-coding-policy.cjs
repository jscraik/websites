#!/usr/bin/env node
const { execFileSync } = require("node:child_process");
const { existsSync, readFileSync } = require("node:fs");
const { join } = require("node:path");

const repoRoot = process.cwd();
const policyPath = join(repoRoot, "coding-policy.json");
const schemaPath = join(repoRoot, "contracts/coding-policy.schema.json");
const MAX_CHANGED_FILES = 200;
const MAX_CLI_DIAGNOSTIC_CHARS = 240;
const { validatePolicy } = require("./lib/coding-policy.cjs");
const { buildPolicyRoute, uniqueStrings, isInsideRepo, validateRoutePathShape } = require("./lib/policy-routing.cjs");

function parseArgs(argv) {
	const options = { json: false, changedFiles: [], gitBase: null, gitChanged: false, routeRequested: false };
	const errors = [];
	const remaining = [...argv];
	while (remaining.length) {
		const arg = remaining.shift();
		if (arg === "--json") options.json = true;
		else if (arg === "--git-changed") options.gitChanged = options.routeRequested = true;
		else if (arg === "--git-base" || arg === "--changed-file") takeValue(arg, remaining, options, errors);
		else if (arg === "--changed-files" || arg === "--") takePaths(arg, remaining, options);
		else errors.push("unknown argument <redacted>");
	}
	if (emptyRoute(options)) errors.push("--changed-files requires at least one path");
	return { options, errors };
}

function emptyRoute(options) {
	return options.routeRequested && !options.gitChanged && options.gitBase === null && !options.changedFiles.length;
}

function takePaths(arg, remaining, options) {
	options.routeRequested = true;
	if (arg === "--changed-files" && remaining[0] === "--") remaining.shift();
	options.changedFiles.push(...remaining.splice(0));
}

function takeValue(arg, remaining, options, errors) {
	const base = arg === "--git-base";
	if (!remaining.length) {
		errors.push(base ? "--git-base requires a ref" : "--changed-file requires a path");
		return;
	}
	options.routeRequested = true;
	if (base) options.gitBase = remaining.shift();
	else options.changedFiles.push(remaining.shift());
}

function sanitizeCliDiagnosticText(
	value,
	maxLength = MAX_CLI_DIAGNOSTIC_CHARS,
) {
	const sanitized = stripCliDiagnosticControls(String(value))
		.replace(/\s+/g, " ")
		.trim()
		.replace(
			/\b([A-Z0-9_]*(?:TOKEN|KEY|SECRET|PASSWORD)[A-Z0-9_]*=)\S+/gi,
			"$1<redacted>",
		)
		.replace(/\b(Bearer|Basic)\s+\S+/gi, "$1 <redacted>");
	if (sanitized.length === 0) return "<empty>";
	if (sanitized.length > maxLength) {
		return `${sanitized.slice(0, maxLength - 3)}...`;
	}
	return sanitized;
}

function stripCliDiagnosticControls(value) {
	let stripped = "";
	for (const character of value) {
		const codePoint = character.codePointAt(0);
		stripped +=
			codePoint !== undefined && (codePoint <= 31 || codePoint === 127)
				? " "
				: character;
	}
	return stripped;
}

function writeStaticStderr(lines) {
	for (const line of lines) {
		process.stderr.write(`${line}\n`);
	}
}

function validationFailurePayload(errors) {
	return {
		schemaVersion: "coding-policy-validation/v1",
		status: "fail",
		errors: errors.map((error) => sanitizeCliDiagnosticText(error)),
	};
}

function writeStaticValidationFailure(options, errors) {
	writeStaticStderr([
		"coding-policy: failed",
		"- policy validation failed; use --json for diagnostics",
	]);
	if (options.json) {
		process.stdout.write(
			`${JSON.stringify(validationFailurePayload(errors), null, 2)}\n`,
		);
	}
}

function writeStaticFailure(options, stderrLines, errors) {
	writeStaticStderr(stderrLines);
	if (options?.json) {
		process.stdout.write(
			`${JSON.stringify(validationFailurePayload(errors), null, 2)}\n`,
		);
	}
}

function requireSafeGitRef(ref, optionName) {
	if (typeof ref !== "string" || ref.trim().length === 0) {
		throw new Error(`${optionName} requires a non-empty ref`);
	}
	if (!/^[A-Za-z0-9._/@-]+$/.test(ref) || ref.startsWith("-")) {
		throw new Error(
			`${optionName} must contain only letters, numbers, dot, slash, underscore, at-sign, or dash`,
		);
	}
	if (
		ref.includes("..") ||
		ref.includes("@{") ||
		ref.endsWith(".") ||
		ref.includes("//") ||
		ref.includes("/.")
	) {
		throw new Error(`${optionName} must be a plain git ref`);
	}
	return ref;
}

function gitBaseChangedFiles(baseRef) {
	const base = requireSafeGitRef(baseRef, "--git-base");
	const output = execFileSync(
		"git",
		["diff", "--name-status", "--diff-filter=ACDMRTUXB", `${base}...HEAD`],
		{
			cwd: repoRoot,
			encoding: "utf8",
			stdio: ["ignore", "pipe", "pipe"],
		},
	);
	return parseGitNameStatus(output);
}

function gitChangedFiles() {
	const files = [];
	for (const args of [
		["diff", "--name-status", "--diff-filter=ACDMRTUXB"],
		["diff", "--cached", "--name-status", "--diff-filter=ACDMRTUXB"],
		["ls-files", "--others", "--exclude-standard"],
	]) {
		const output = execFileSync("git", args, {
			cwd: repoRoot,
			encoding: "utf8",
			stdio: ["ignore", "pipe", "pipe"],
		});
		files.push(
			...(args[0] === "ls-files"
				? output
						.split(/\r?\n/)
						.map((line) => line.trim())
						.filter((line) => line.length > 0)
				: parseGitNameStatus(output)),
		);
	}
	return uniqueStrings(files);
}

function parseGitNameStatus(output) {
	const files = [];
	for (const line of output.split(/\r?\n/)) {
		const columns = line
			.trim()
			.split("\t")
			.map((column) => column.trim())
			.filter((column) => column.length > 0);
		if (columns.length < 2) continue;
		const status = columns[0];
		if (/^[RC]/.test(status) && columns.length >= 3) {
			files.push(columns[1], columns[2]);
			continue;
		}
		files.push(columns[1]);
	}
	return files;
}

function readPolicyJson() {
	return JSON.parse(readFileSync(policyPath, "utf8"));
}

function readSchemaJson() {
	return JSON.parse(readFileSync(schemaPath, "utf8"));
}

const parsedArgs = parseArgs(process.argv.slice(2));
if (parsedArgs.errors.length > 0) {
	writeStaticFailure(
		parsedArgs.options,
		["coding-policy: failed", "- invalid command line arguments"],
		parsedArgs.errors,
	);
	process.exit(1);
}

if (!existsSync(policyPath)) {
	writeStaticFailure(
		parsedArgs.options,
		["coding-policy: missing coding-policy.json"],
		["coding-policy.json is missing"],
	);
	process.exit(1);
}
if (!existsSync(schemaPath)) {
	writeStaticFailure(
		parsedArgs.options,
		["coding-policy: missing contracts/coding-policy.schema.json"],
		["contracts/coding-policy.schema.json is missing"],
	);
	process.exit(1);
}

let policy;
let schema;
try {
	policy = readPolicyJson();
} catch {
	writeStaticFailure(
		parsedArgs.options,
		["coding-policy: failed to parse coding-policy.json"],
		["coding-policy.json could not be parsed as JSON"],
	);
	process.exit(1);
}

try {
	schema = readSchemaJson();
} catch {
	writeStaticFailure(
		parsedArgs.options,
		["coding-policy: failed to parse contracts/coding-policy.schema.json"],
		["contracts/coding-policy.schema.json could not be parsed as JSON"],
	);
	process.exit(1);
}

if (parsedArgs.options.gitChanged) {
	try {
		parsedArgs.options.changedFiles.push(...gitChangedFiles());
	} catch {
		writeStaticFailure(
			parsedArgs.options,
			[
				"coding-policy: failed",
				"- --git-changed failed to read git changed files",
			],
			["--git-changed failed to read git changed files"],
		);
		process.exit(1);
	}
	parsedArgs.options.changedFiles = uniqueStrings(
		parsedArgs.options.changedFiles,
	);
}
if (parsedArgs.options.gitBase !== null) {
	try {
		parsedArgs.options.changedFiles.push(
			...gitBaseChangedFiles(parsedArgs.options.gitBase),
		);
	} catch {
		writeStaticFailure(
			parsedArgs.options,
			[
				"coding-policy: failed",
				"- --git-base failed to read git changed files",
			],
			["--git-base failed to read git changed files"],
		);
		process.exit(1);
	}
	parsedArgs.options.changedFiles = uniqueStrings(
		parsedArgs.options.changedFiles,
	);
}
if (
	parsedArgs.options.routeRequested &&
	parsedArgs.options.changedFiles.length === 0
) {
	writeStaticFailure(
		parsedArgs.options,
		[
			"coding-policy: failed",
			"- route requests require at least one changed file",
		],
		["route requests require at least one changed file"],
	);
	process.exit(1);
}

const errors = validatePolicy(policy, schema);
if (parsedArgs.options.changedFiles.length > MAX_CHANGED_FILES) {
	errors.push(`changedFiles must include at most ${MAX_CHANGED_FILES} paths`);
}
for (const [index, changedFile] of parsedArgs.options.changedFiles.entries()) {
	if (!isInsideRepo(changedFile)) {
		errors.push(`changedFiles[${index}] must be repo-relative`);
	}
	validateRoutePathShape(changedFile, `changedFiles[${index}]`, errors);
}
if (errors.length > 0) {
	writeStaticValidationFailure(parsedArgs.options, errors);
	process.exit(1);
}

if (parsedArgs.options.json) {
	const payload =
		parsedArgs.options.changedFiles.length > 0
			? buildPolicyRoute(policy, parsedArgs.options.changedFiles)
			: {
					schemaVersion: "coding-policy-validation/v1",
					status: "pass",
					policySchemaVersion: policy.schemaVersion,
					authority: policy.authority,
					policyModules: policy.policyModules.length,
					claimBoundaries: policy.claimBoundaries.length,
				};
	process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
} else {
	console.log(
		"coding-policy: pass (" +
			policy.policyModules.length +
			" modules, " +
			policy.claimBoundaries.length +
			" claim boundaries)",
	);
	if (parsedArgs.options.changedFiles.length > 0) {
		const route = buildPolicyRoute(policy, parsedArgs.options.changedFiles);
		console.log(
			"coding-policy: route (" +
				route.policyModules.length +
				" modules, " +
				route.requiredGates.length +
				" required gates)",
		);
	}
}
