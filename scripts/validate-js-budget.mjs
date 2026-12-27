import { init, parse as imports } from "es-module-lexer";
import { parse } from "ultrahtml";
import { querySelectorAll } from "ultrahtml/selector";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const repoRoot = process.cwd();
const distRoot = path.join(repoRoot, "dist");
const sourceRoots = ["src/components", "src/layouts", "src/pages"];
const initialLimit = 150_000;
const optionalLimit = 175_000;
const failures = [];

if (!fs.existsSync(distRoot)) {
  console.error("JavaScript budget validation failed: dist/ is missing. Run ASTRO_TELEMETRY_DISABLED=1 npm run build first.");
  process.exit(1);
}

for (const file of sourceRoots.flatMap((root) => listFiles(path.join(repoRoot, root))).filter((file) => file.endsWith(".astro"))) {
  const relativePath = path.relative(repoRoot, file);
  const source = fs.readFileSync(file, "utf8");
  for (const match of source.matchAll(/\sclient:(?:load|idle|visible|media|only)\b/g)) {
    failures.push(relativePath + ":" + lineForIndex(source, match.index) + ": client hydration requires deliberate review and a JavaScript budget update.");
  }
}

// Charge each file once across the entire site. A static edge on any page
// wins over a dynamic edge elsewhere. Unreferenced output still costs bytes.
await init;
const files = listFiles(distRoot);
const jsFiles = files.filter(file => /\.m?js$/.test(file));
const sizes = new Map(jsFiles.map(file => [file, zlib.gzipSync(fs.readFileSync(file)).byteLength]));
const initial = new Set();
let inlineBytes = 0;

function visit(specifier, parent) {
  const url = new URL(specifier, new URL(path.relative(distRoot, parent), "https://site.invalid/"));
  const file = path.join(distRoot, decodeURIComponent(url.pathname));
  if (url.origin !== "https://site.invalid" || !sizes.has(file)) {
    failures.push("Unmeasured script in " + path.relative(distRoot, parent) + ": " + specifier);
    return;
  }
  if (initial.has(file)) return;
  initial.add(file);
  followStaticImports(fs.readFileSync(file, "utf8"), file);
}

function followStaticImports(code, parent) {
  for (const entry of imports(code)[0]) {
    if (entry.d === -1) visit(entry.n, parent);
  }
}

for (const file of files.filter(file => file.endsWith(".html"))) {
  const page = parse(fs.readFileSync(file, "utf8"));
  for (const tag of querySelectorAll(page, "script, link")) {
    const { src, type, rel, href, as } = tag.attributes;
    if (tag.name === "link") {
      if (rel === "modulepreload" || (rel === "preload" && as === "script")) visit(href, file);
    } else if (src) {
      visit(src, file);
    } else if (!type || type === "module" || type.endsWith("javascript")) {
      const code = tag.children.map(child => child.value).join("");
      inlineBytes += zlib.gzipSync(code).byteLength;
      followStaticImports(code, file);
    }
  }
}

if (!initial.size) failures.push("No initial portfolio scripts found.");
let first = inlineBytes;
let optional = 0;
for (const [file, size] of sizes) {
  if (initial.has(file)) first += size;
  else optional += size;
}
for (const [label, bytes, limit] of [["Initial", first, initialLimit], ["Optional", optional, optionalLimit]]) {
  console.log(label + " JavaScript: " + bytes + " / " + limit + " gzip bytes");
  if (bytes > limit) failures.push(label + " JavaScript gzip budget exceeded.");
}

if (failures.length > 0) {
  console.error("JavaScript budget validation failed:");
  for (const failure of failures) console.error("- " + failure);
  process.exit(1);
}

console.log("JavaScript budget validation passed: " + jsFiles.length + " JS files.");

function listFiles(root) {
  if (!fs.existsSync(root)) return [];
  return fs.readdirSync(root, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(root, entry.name);
    if (entry.isDirectory()) return listFiles(fullPath);
    if (entry.isFile()) return [fullPath];
    return [];
  });
}

function lineForIndex(source, index) {
  return source.slice(0, index).split("\n").length;
}
