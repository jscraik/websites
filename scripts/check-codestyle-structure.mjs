import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, normalize } from "node:path";
import ts from "typescript";
import {
	MAX_FILE_LINES,
	controlDepth,
	functionComplexity,
	functionSpan,
	isFunctionLike,
	physicalLines,
} from "./lib/code-structure.mjs";

const entrypoint = "scripts/validate-content-source-boundary.mjs";
const policy = "scripts/lib/content-source-policy.mjs";
const policySpecifier = "./lib/content-source-policy.mjs";
const policyExport = "contentSourceFailures";
const files = [
	entrypoint,
	policy,
	"scripts/lib/code-structure.mjs",
	"scripts/check-codestyle-structure.mjs",
	"scripts/validate-design-system.mjs",
	"scripts/lib/design-system-contrast.mjs",
	"scripts/lib/design-system-expectations.mjs",
	"scripts/lib/design-system-surface-checks.mjs",
];
const caps = { fileLines: MAX_FILE_LINES, functionLines: 15, nesting: 3, complexity: 10 };
const allowedCliImports = new Set(["node:fs", "node:os", "node:path", policySpecifier]);
const hostBindings = new Set(["process", "console", "require", "globalThis", "fetch", "eval", "Function"]);

function readSources() {
	return files.map((path) => {
		const text = readFileSync(path, "utf8");
		return ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
	});
}

function exported(statement) {
	return (
		ts.isExportDeclaration(statement) ||
		ts.isExportAssignment(statement) ||
		Boolean(statement.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword))
	);
}

function hasPolicyBinding(statement) {
	const clause = statement.importClause;
	const names = clause?.namedBindings;
	return (
		statement.moduleSpecifier.text === policySpecifier &&
		!clause?.name &&
		names &&
		ts.isNamedImports(names) &&
		names.elements.length === 1 &&
		names.elements[0].name.text === policyExport &&
		!names.elements[0].propertyName
	);
}

function moduleFindings(source) {
	const imports = source.statements.filter(ts.isImportDeclaration);
	const exports = source.statements.filter(exported);
	if (source.fileName === policy) return checkPolicyModule(imports, exports);
	if (source.fileName !== entrypoint) return [];
	const findings = [];
	if (!imports.some(hasPolicyBinding))
		findings.push("CLI must import the named " + policyExport + " binding.");
	if (imports.some((entry) => !allowedCliImports.has(entry.moduleSpecifier.text))) {
		findings.push("CLI imports must stay within filesystem, temporary paths and content policy.");
	}
	if (exports.length > 0) findings.push("CLI must expose its behavior through the command only.");
	return findings;
}

function checkPolicyModule(imports, exports) {
	const [entry] = exports;
	const validExport =
		exports.length === 1 &&
		ts.isFunctionDeclaration(entry) &&
		entry.name?.text === policyExport &&
		!entry.modifiers.some((modifier) => modifier.kind === ts.SyntaxKind.DefaultKeyword);
	const findings = [];
	if (!validExport) findings.push("Policy must export only the named " + policyExport + " function.");
	if (imports.length > 0) findings.push("Policy must consume supplied inputs without imports.");
	return findings;
}

function dependencyFinding(node, source) {
	const checkedModule = source.fileName === policy || source.fileName === entrypoint;
	if (!checkedModule) return undefined;
	if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
		return "Use the declared static imports for this content-source module.";
	}
	if (source.fileName === policy && ts.isIdentifier(node) && hostBindings.has(node.text)) {
		return "Policy must use supplied inputs instead of " + node.text + ".";
	}
	return undefined;
}

function checkFunction(node, source) {
	const { line, lines } = functionSpan(node, source);
	const measures = [
		["function lines", lines, caps.functionLines],
		["control-flow nesting", controlDepth(node), caps.nesting],
		["complexity", functionComplexity(node), caps.complexity],
	];
	return measures
		.filter(([, actual, max]) => actual > max)
		.map(([label, actual, max]) => line + ": " + label + " " + actual + " exceeds " + max);
}

function checkNodes(source) {
	const findings = [];
	function visit(node) {
		if (isFunctionLike(node) && node.body) findings.push(...checkFunction(node, source));
		const dependency = dependencyFinding(node, source);
		if (dependency) {
			const line = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
			findings.push(line + ": " + dependency);
		}
		ts.forEachChild(node, visit);
	}
	ts.forEachChild(source, visit);
	return findings;
}

function checkSource(source) {
	const syntax = source.parseDiagnostics.map(
		(diagnostic) => "TypeScript parser: " + ts.flattenDiagnosticMessageText(diagnostic.messageText, " "),
	);
	if (syntax.length > 0) return syntax;
	const findings = [...moduleFindings(source), ...checkNodes(source)];
	const lines = physicalLines(source.text);
	if (lines > caps.fileLines) findings.push("file lines " + lines + " exceeds " + caps.fileLines);
	return findings;
}

function dependencySpecifier(node) {
	if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) return node.moduleSpecifier;
	if (!ts.isCallExpression(node)) return undefined;
	if (node.expression.kind === ts.SyntaxKind.ImportKeyword || node.expression.getText() === "require") {
		return node.arguments[0];
	}
	return undefined;
}

function referencesPrivatePolicy(node, path) {
	const specifier = dependencySpecifier(node);
	return (
		specifier &&
		ts.isStringLiteralLike(specifier) &&
		normalize(join(dirname(path), specifier.text)) === policy
	);
}

function privateImports(path) {
	const text = readFileSync(path, "utf8");
	const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true);
	const findings = [];
	function visit(node) {
		if (referencesPrivatePolicy(node, path)) {
			findings.push(path + ": access the content-source policy through " + entrypoint + ".");
		}
		ts.forEachChild(node, visit);
	}
	ts.forEachChild(source, visit);
	return findings;
}

function checkConsumers() {
	return ["scripts", "src"]
		.flatMap((directory) =>
			readdirSync(directory, { recursive: true, withFileTypes: true })
				.filter((entry) => entry.isFile() && /\.(?:[cm]?[jt]s|[jt]sx)$/.test(entry.name))
				.map((entry) => join(entry.parentPath, entry.name))
				.filter((path) => path !== entrypoint && path !== policy)
				.flatMap(privateImports),
		)
		.sort();
}

function run() {
	const findings = readSources().flatMap((source) =>
		checkSource(source).map((finding) => source.fileName + ": " + finding),
	);
	findings.push(...checkConsumers());
	if (findings.length === 0) {
		console.log("Codestyle structure passed for " + files.length + " validation files.");
		return;
	}
	console.error(findings.join("\n"));
	process.exitCode = 1;
}

try {
	run();
} catch (error) {
	console.error("Codestyle structure could not run: " + error.message);
	process.exitCode = 1;
}
