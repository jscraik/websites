import ts from "typescript";

export const MAX_FILE_LINES = 500;

const decisions = new Set([
	ts.SyntaxKind.IfStatement,
	ts.SyntaxKind.ForStatement,
	ts.SyntaxKind.ForInStatement,
	ts.SyntaxKind.ForOfStatement,
	ts.SyntaxKind.WhileStatement,
	ts.SyntaxKind.DoStatement,
	ts.SyntaxKind.CaseClause,
	ts.SyntaxKind.DefaultClause,
	ts.SyntaxKind.ConditionalExpression,
	ts.SyntaxKind.CatchClause,
]);
const booleanOperators = new Set([ts.SyntaxKind.AmpersandAmpersandToken, ts.SyntaxKind.BarBarToken]);

export function isFunctionLike(node) {
	return (
		ts.isFunctionDeclaration(node) ||
		ts.isFunctionExpression(node) ||
		ts.isArrowFunction(node) ||
		ts.isMethodDeclaration(node) ||
		ts.isConstructorDeclaration(node) ||
		ts.isGetAccessorDeclaration(node) ||
		ts.isSetAccessorDeclaration(node)
	);
}

export function physicalLines(source) {
	return source.length === 0 ? 0 : source.replace(/(?:\r\n|\r|\n)$/, "").split(/\r\n|\r|\n/).length;
}

function decisionCount(node) {
	if (decisions.has(node.kind)) return 1;
	return Number(ts.isBinaryExpression(node) && booleanOperators.has(node.operatorToken.kind));
}

export function functionComplexity(node) {
	let complexity = 1;
	function visit(child) {
		if (isFunctionLike(child)) return;
		complexity += decisionCount(child);
		ts.forEachChild(child, visit);
	}
	ts.forEachChild(node, visit);
	return complexity;
}

function controlLevel(node) {
	if (ts.isIfStatement(node) && ts.isIfStatement(node.parent) && node.parent.elseStatement === node) return 0;
	if (ts.isCaseClause(node) || ts.isDefaultClause(node)) return 0;
	return Number(decisions.has(node.kind) || ts.isSwitchStatement(node) || ts.isTryStatement(node));
}

export function controlDepth(node) {
	let maximum = 0;
	function visit(child, parentDepth) {
		if (isFunctionLike(child)) return;
		const depth = parentDepth + controlLevel(child);
		maximum = Math.max(maximum, depth);
		ts.forEachChild(child, (descendant) => visit(descendant, depth));
	}
	ts.forEachChild(node, (child) => visit(child, 0));
	return maximum;
}

export function functionSpan(node, source) {
	const decorators = ts.canHaveDecorators(node) ? (ts.getDecorators(node) ?? []) : [];
	const afterDecorators = decorators.at(-1)?.end ?? node.getStart(source);
	const start = ts.skipTrivia(source.text, afterDecorators);
	const first = source.getLineAndCharacterOfPosition(start).line + 1;
	const last = source.getLineAndCharacterOfPosition(node.end - 1).line + 1;
	return { line: first, lines: last - first + 1 };
}

const caps = { fileLines: MAX_FILE_LINES, functionLines: 15, nesting: 3, complexity: 10 };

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

function checkNodes(source, inspect) {
	const findings = [];
	function visit(node) {
		if (isFunctionLike(node) && node.body) findings.push(...checkFunction(node, source));
		const dependency = inspect?.(node, source);
		if (dependency) {
			const line = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
			findings.push(line + ": " + dependency);
		}
		ts.forEachChild(node, visit);
	}
	ts.forEachChild(source, visit);
	return findings;
}

export function structureFindings(source, inspect) {
	const syntax = source.parseDiagnostics.map(
		(diagnostic) => "TypeScript parser: " + ts.flattenDiagnosticMessageText(diagnostic.messageText, " "),
	);
	if (syntax.length > 0) return syntax;
	const findings = checkNodes(source, inspect);
	const lines = physicalLines(source.text);
	if (lines > caps.fileLines) findings.push("file lines " + lines + " exceeds " + caps.fileLines);
	return findings;
}
