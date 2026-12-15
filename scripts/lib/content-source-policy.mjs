const boundaryDocPath = "docs/implementation-notes/content-source-boundary.md";
const requiredPackageScript = "node scripts/validate-content-source-boundary.mjs";
const requiredDocStatements = [
	"The portfolio content source of truth is the repository",
	"Do not add a database, hosted CMS, or remote content API for portfolio content",
	"Astro Content Collections are the preferred next storage model",
	"The current owned model is Astro Content Collections",
	"A database requires an architecture decision record before implementation",
];
const requiredReadmeStatements = [
	"portfolio content collections under src/content/",
	"src/content.config.ts",
	"src/content/work/",
	"src/content/blog/",
	"src/content/proof/",
	"npm run validate:portfolio-content",
	"npm run validate:content-source-boundary",
];
const requiredSurfaces = [
	"src/content.config.ts",
	"src/content/work",
	"src/content/blog",
	"src/content/proof",
	"src/pages/work/[slug].astro",
	"src/pages/blog/index.astro",
];
const dependencyBuckets = ["dependencies", "devDependencies", "optionalDependencies"];
const forbiddenDependencies =
	/^(?:@(?:prisma|supabase|sanity|contentful|libsql|firebase)\/|(?:prisma|supabase|mongodb|mongoose|pg|postgres|mysql2?|better-sqlite3|sqlite3|drizzle-orm|knex|typeorm|sequelize|sanity|contentful|airtable|@notionhq\/client|firebase)$)/;
const boundaryMessage = "Portfolio content must stay repo-file-backed unless an ADR changes the boundary.";

const importStart = String.raw`(?:\bfrom\s+|\brequire\(\s*|\bimport\(\s*|\bimport\s*)`;
const forbiddenSpecifiers = [
	["@prisma/client", "@prisma/client import"],
	["@supabase/supabase-js", "@supabase/supabase-js import"],
	["mongodb", "mongodb import"],
	["pg", "pg import"],
	["better-sqlite3", "better-sqlite3 import"],
	["drizzle-orm", "drizzle-orm import"],
	["contentful", "Contentful import"],
	["airtable", "Airtable import"],
	["@notionhq/client", "Notion client import"],
];
const importPatterns = forbiddenSpecifiers.map(([specifier, label]) => ({
	pattern: new RegExp(importStart + "[\"']" + specifier + "[\"']", "g"),
	label,
}));
const sourcePatterns = [
	...importPatterns,
	{
		pattern: new RegExp(importStart + "[\"']@sanity/", "g"),
		label: "Sanity import",
	},
	{
		pattern:
			/process\.env\.(DATABASE_URL|POSTGRES_URL|SUPABASE_URL|SANITY_PROJECT_ID|CONTENTFUL_SPACE_ID|AIRTABLE_API_KEY|NOTION_TOKEN)/g,
		label: "database/CMS environment contract",
	},
	{
		pattern:
			/import\.meta\.env\.(DATABASE_URL|PUBLIC_SUPABASE_URL|SANITY_PROJECT_ID|CONTENTFUL_SPACE_ID|AIRTABLE_API_KEY|NOTION_TOKEN)/g,
		label: "database/CMS environment contract",
	},
];

function isRecord(value) {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

function dependencyFailures(manifest, bucket) {
	const dependencies = manifest[bucket];
	if (dependencies === undefined) return [];
	if (!isRecord(dependencies)) return ["package.json: " + bucket + " must be an object."];
	return Object.keys(dependencies)
		.filter((name) => forbiddenDependencies.test(name))
		.map(
			(name) =>
				"package.json: " + bucket + " includes database/CMS dependency '" + name + "'. " + boundaryMessage,
		);
}

function manifestFailures(manifest) {
	if (!isRecord(manifest)) return ["package.json: expected a JSON object."];
	const script = manifest.scripts?.["validate:content-source-boundary"];
	const failures = dependencyBuckets.flatMap((bucket) => dependencyFailures(manifest, bucket));
	if (script !== requiredPackageScript) {
		failures.unshift(
			"package.json: validate:content-source-boundary must invoke " + requiredPackageScript + ".",
		);
	}
	return failures;
}

function missingStatements(path, source, required, label) {
	return required
		.filter((statement) => !source.includes(statement))
		.map((statement) => path + ": missing " + label + ": " + statement + ".");
}

function readmeFailures(readme) {
	if (!readme) return ["README.md: missing project README."];
	const failures = missingStatements(
		"README.md",
		readme,
		requiredReadmeStatements,
		"current content-source statement",
	);
	if (readme.includes("src/data/work.ts")) {
		failures.push("README.md: must not document src/data/work.ts as the portfolio content source.");
	}
	return failures;
}

function sourceFailures([path, source]) {
	return sourcePatterns.flatMap(({ pattern, label }) =>
		Array.from(source.matchAll(pattern), (match) => {
			const line = source.slice(0, match.index).split("\n").length;
			return path + ":" + line + ": forbidden " + label + ". " + boundaryMessage;
		}),
	);
}

export function contentSourceFailures({ manifest, boundaryDoc, readme, sources, exists }) {
	return [
		...manifestFailures(manifest),
		...(boundaryDoc
			? missingStatements(boundaryDocPath, boundaryDoc, requiredDocStatements, "required boundary statement")
			: [boundaryDocPath + ": missing content source boundary documentation."]),
		...readmeFailures(readme),
		...sources.flatMap(sourceFailures),
		...requiredSurfaces
			.filter((path) => !exists(path))
			.map((path) => path + ": missing file-backed portfolio content surface."),
	];
}
