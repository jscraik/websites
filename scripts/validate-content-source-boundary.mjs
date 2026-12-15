import { existsSync, mkdtempSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { extname, join } from "node:path";
import { contentSourceFailures } from "./lib/content-source-policy.mjs";

function sourceFiles(path) {
	if (!statSync(path).isDirectory()) return [path];
	return readdirSync(path)
		.filter((name) => name !== ".DS_Store")
		.flatMap((name) => sourceFiles(join(path, name)));
}

function readManifest() {
	const source = readFileSync("package.json", "utf8");
	try {
		return JSON.parse(source);
	} catch (cause) {
		throw new Error("package.json could not be parsed as JSON.", { cause });
	}
}

function readOptional(path) {
	return existsSync(path) ? readFileSync(path, "utf8") : "";
}

const extensions = new Set([".astro", ".js", ".mjs", ".cjs", ".ts", ".tsx", ".jsx", ".json", ".md", ".mdx"]);

function readSources() {
	const paths = existsSync("src") ? sourceFiles("src") : [];
	if (existsSync("astro.config.mjs")) paths.push("astro.config.mjs");
	return paths
		.sort()
		.filter((path) => extensions.has(extname(path)) && path !== "src/content/README.md")
		.map((path) => [path, readFileSync(path, "utf8")]);
}

function collectFailures() {
	return contentSourceFailures({
		manifest: readManifest(),
		boundaryDoc: readOptional("docs/implementation-notes/content-source-boundary.md"),
		readme: readOptional("README.md"),
		sources: readSources(),
		exists: existsSync,
	});
}

function saveDiagnostic(diagnostic) {
	const directory = mkdtempSync(join(tmpdir(), "websites-content-source-"));
	const path = join(directory, "failure.log");
	writeFileSync(path, diagnostic + "\n", { mode: 0o600 });
	return path;
}

function reportFailures(failures) {
	process.exitCode = 1;
	const diagnostic = [
		"Content source-boundary validation failed:",
		...failures.map((failure) => "- " + failure),
	].join("\n");
	try {
		console.error(diagnostic + "\nDiagnostic log: " + saveDiagnostic(diagnostic));
	} catch (error) {
		console.error(diagnostic + "\nCould not save diagnostic log (" + (error.code ?? "unknown error") + ").");
	}
}

try {
	const failures = collectFailures();
	if (failures.length > 0) reportFailures(failures);
	else console.log("Content source-boundary validation passed: portfolio content remains repo-file-backed.");
} catch (error) {
	reportFailures([error.code ? "Could not read inputs (" + error.code + "): " + error.path : error.message]);
}
