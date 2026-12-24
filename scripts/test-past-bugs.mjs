// Each test here guards a bug we have already fixed, using random inputs instead of one example.
// The commit that fixed it is in the test's name. A failure prints the smallest input that breaks the rule.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import fc from "fast-check";
import { linksToCodestyle } from "./lib/codestyle-link.mjs";
import { urlsFromAttributes, urlsFromCSS, urlsFromSrcset } from "./lib/jose-reference-report.mjs";
import { collectPrBodyContractErrors, REQUIRED_FIELDS, REQUIRED_SECTIONS } from "./lib/pr-template-contract.mjs";
import { featuredWorkCards, workIllustrations } from "../src/lib/portfolio.ts";

const template = readFileSync(new URL("../.github/PULL_REQUEST_TEMPLATE.md", import.meta.url), "utf8");
const checklist = template.split("## Checklist")[1].split("\n## ")[0].trim();
const allFields = [...REQUIRED_FIELDS].flatMap(([section, fields]) => fields.map((field) => ({ section, field })));

/** Build a complete PR body, with one field's lines replaced when asked. */
function prBody({ field, section, lines, command = "- Command: `npm test` -> pass" } = {}) {
  const parts = REQUIRED_SECTIONS.map((heading) => {
    const rows = (REQUIRED_FIELDS.get(heading) ?? []).flatMap((name) =>
      heading === section && name === field ? lines : [`- ${name}: Checked by hand`],
    );
    if (heading === "## Checklist") rows.push(checklist);
    if (heading === "## Validation") rows.push(command);
    return [heading, "", ...rows].join("\n");
  });
  return ["# Pull request", ...parts].join("\n\n");
}
const errorsFor = (options) => collectPrBodyContractErrors(prBody(options), template);

test("the example PR body is valid, so the PR tests below start from a pass", () => {
  assert.deepEqual(errorsFor(), []);
});

test("cdd1765, 51d6ab2: n.a. and n/a always need a real reason", () => {
  const mark = fc.constantFrom("n.a.", "n/a", "N.A.", "N/A");
  const empty = fc.constantFrom("", " because", " because -", " because ...", " because !?");
  fc.assert(fc.property(fc.constantFrom(...allFields), mark, empty, ({ section, field }, start, end) => {
    const errors = errorsFor({ section, field, lines: [`- ${field}: ${start}${end}`] });
    assert.ok(errors.some((error) => error.includes("concrete reason")), errors.join("\n"));
  }));
  fc.assert(fc.property(fc.constantFrom(...allFields), mark, ({ section, field }, start) => {
    assert.deepEqual(errorsFor({ section, field, lines: [`- ${field}: ${start} because nothing on screen changed`] }), []);
  }));
});

test("eb9b176: a field written twice, or a command left blank, is refused", () => {
  fc.assert(fc.property(fc.constantFrom(...allFields), fc.integer({ min: 2, max: 5 }), ({ section, field }, times) => {
    const lines = Array.from({ length: times }, (_, index) => `- ${field}: Answer ${index}`);
    assert.ok(errorsFor({ section, field, lines }).some((error) => error.includes("exactly once")));
  }));
  fc.assert(fc.property(fc.nat(8), fc.constantFrom("pass", "fail", "blocked (no browser)"), (spaces, outcome) => {
    assert.notDeepEqual(errorsFor({ command: `- Command: \`${" ".repeat(spaces)}\` -> ${outcome}` }), []);
  }));
});

test("c28b864: an answer hidden in a code block does not count", () => {
  fc.assert(fc.property(fc.constantFrom(...allFields), fc.constantFrom("`", "~"), fc.integer({ min: 3, max: 6 }), ({ section, field }, mark, length) => {
    const fence = mark.repeat(length);
    assert.notDeepEqual(errorsFor({ section, field, lines: [fence, `- ${field}: Checked by hand`, fence] }), []);
  }));
});

test("9833e66: a Codestyle link counts in text and never in code", () => {
  const link = "[Codestyle](./CODESTYLE.md)";
  const words = fc.array(fc.constantFrom("Read", "the", "rules", "first."), { maxLength: 6 }).map((list) => list.join(" "));
  const ending = fc.constantFrom("\n", "\r\n");
  fc.assert(fc.property(words, words, fc.constantFrom("`", "~"), fc.integer({ min: 3, max: 6 }), ending, (before, inside, mark, length, end) => {
    const fence = mark.repeat(length);
    assert.equal(linksToCodestyle([before, "", fence, inside, link, fence, ""].join(end)), false);
    assert.equal(linksToCodestyle([before, "", fence, inside, fence, "", link].join(end)), true);
  }));
  fc.assert(fc.property(words, fc.integer({ min: 1, max: 4 }), (inside, length) => {
    const ticks = "`".repeat(length);
    assert.equal(linksToCodestyle(`${ticks}${inside}\n${link} ${ticks}`), false);
  }));
});

test("6b2c465: only web addresses are ever captured", () => {
  const base = "https://example.com/page/";
  const other = fc.constantFrom("javascript:run", "JavaScript:run", "file:///etc/hosts", "ftp://example.com/a", "mailto:a@example.com", "tel:123", "vbscript:run");
  fc.assert(fc.property(other, (address) => {
    assert.deepEqual(urlsFromAttributes(`<a href="${address}">`, "href", base), []);
    assert.deepEqual(urlsFromSrcset(`<img srcset="${address} 1x">`, base), []);
    assert.deepEqual(urlsFromCSS(`a{background:url(${address})}`, base), []);
  }));
  fc.assert(fc.property(fc.webUrl({ validSchemes: ["http", "https"] }), (address) => {
    const expected = [new URL(address).href];
    const quoted = address.replaceAll("'", "%27");
    assert.deepEqual(urlsFromAttributes(`<a href="${quoted}">`, "href", base).map(String), [new URL(quoted).href]);
    if (!/[,()]/.test(quoted)) assert.deepEqual(urlsFromSrcset(`<img srcset="${quoted} 1x">`, base).map(String), [new URL(quoted).href], expected[0]);
  }));
});

test("9b3094d, 0a4a268: artwork follows the project, whatever its link or details say", () => {
  const ids = fc.constantFrom(...Object.keys(workIllustrations));
  fc.assert(fc.property(ids, fc.webPath(), fc.string(), (id, href, wrong) => {
    const entry = { id, data: { order: 1, title: "Project", href, publicationState: "published", isFeatured: true, featured: { illustration: wrong } } };
    assert.equal(featuredWorkCards([entry])[0].illustration, workIllustrations[id]);
  }));
});

test("changed files with accents, spaces or quotes in their names still reach the checks", async () => {
  const { collectChangedPaths } = await import("./lib/changed-files.mjs");
  const { mkdtempSync, rmSync, writeFileSync } = await import("node:fs");
  const { execFileSync } = await import("node:child_process");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const repoRoot = mkdtempSync(join(tmpdir(), "changed-files-"));
  const names = ["caf\u00e9.ts", 'a "quoted" name.ts', "plain.ts"];
  try {
    execFileSync("git", ["init", "-q"], { cwd: repoRoot });
    for (const name of names) writeFileSync(join(repoRoot, name), "");
    const found = collectChangedPaths({ repoRoot, modeAll: true }).map((name) => name.normalize("NFC"));
    assert.deepEqual(found.sort(), [...names].sort());
  } finally {
    rmSync(repoRoot, { recursive: true, force: true });
  }
});
