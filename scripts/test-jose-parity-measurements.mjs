import assert from "node:assert/strict";
import { urlsFromAttributes } from "./lib/jose-reference-report.mjs";
import { assertSurfaceParity } from "./lib/jose-parity-checks.mjs";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { assertPatchedChrome, MINIMUM_CHROME_VERSION } from "./lib/patched-chrome.mjs";

import {
  maskPixelRegions,
  resolveEffectiveBackgroundRgb,
} from "./jose-parity-measurements.mjs";

const links = [
  "/proof", "http://example.org/", "  JaVaScript:ignored", "data:text/plain,ignored",
  "vbscript:ignored", "mailto:test@example.org", "tel:123", "file:///ignored", "http://[",
].map((href) => `<a href="${href}"></a>`).join("");
assert.deepEqual(
  urlsFromAttributes(links, "href", "https://example.org/").map((url) => url.href),
  ["https://example.org/proof", "http://example.org/"],
);

const brandTokens = JSON.parse(readFileSync("src/styles/brand-tokens.json", "utf8"));
assert.equal(
  brandTokens.colors.portfolio_bg,
  "#D5D6D0",
  "the portfolio canvas token must map to Jose's stored neutral-03 reference",
);

assert.deepEqual(
  resolveEffectiveBackgroundRgb(["rgba(0, 0, 0, 0)", "rgb(213, 214, 208)"]),
  [213, 214, 208],
  "a transparent hit target must inherit the first painted ancestor background",
);

assert.deepEqual(
  resolveEffectiveBackgroundRgb(["rgba(0, 0, 0, 0)", "rgba(0, 0, 0, 0)"]),
  [255, 255, 255],
  "an entirely transparent chain must resolve to the browser canvas fallback",
);

assert.deepEqual(
  resolveEffectiveBackgroundRgb(["rgba(0, 0, 0, 0.5)", "rgb(255, 255, 255)"]),
  [128, 128, 128],
  "semi-transparent layers must be composited instead of treated as opaque RGB",
);

assert.deepEqual(
  resolveEffectiveBackgroundRgb(["color(srgb 0.903529 0.948235 0.964706 / 0.8)", "rgb(213, 214, 208)"]),
  [227, 236, 238],
  "modern color(srgb) layers must convert normalized channels before compositing",
);

const pixels = new Uint8Array([
  10, 20, 30, 255,
  40, 50, 60, 255,
]);

maskPixelRegions(pixels, 2, 1, [{ x: 0, y: 0, width: 1, height: 1 }]);

assert.deepEqual(
  [...pixels],
  [0, 0, 0, 0, 40, 50, 60, 255],
  "identity-region masking must neutralize only pixels inside the bounded region",
);

// Runner-specific tolerances must survive reuse of the same measurement code.
const box = { x: 0, y: 0, width: 160, height: 40, fontSize: 24, fontWeight: 400 };
const sample = {
  h1: box, nav: box, lead: box, draftRows: [box, box, box], authorImage: { aspectRatio: 1 },
  cards: [box, box], identityRegions: [box, box], blocks: [box, box], sampleColor: [0, 0, 0],
  topContaminationCount: 0, bottomContaminationCount: 0,
};
function compare(name, change, runner) {
  assertSurfaceParity("fixture", name, "mobile", sample, { ...sample, ...change }, runner);
}
compare("blog-top", { lead: { ...box, fontWeight: 450 } }, "cdp");
assert.throws(() => compare("blog-top", { lead: { ...box, fontWeight: 451 } }, "cdp"), /lead.fontWeight/);
compare("blog-top", { lead: { ...box, fontWeight: 575 } }, "playwright");
assert.throws(() => compare("blog-top", { lead: { ...box, fontWeight: 576 } }, "playwright"), /lead.fontWeight/);
assert.throws(() => compare("blog-top", { draftRows: [] }, "cdp"), /draft rows/);
assert.throws(() => compare("about-fun-facts", { nav: null }, "playwright"), /scrolled nav/);
assert.throws(() => compare("about-skills", { blocks: [] }, "playwright"), /candidate blocks/);
for (const runner of ["cdp", "playwright"]) {
  assert.throws(() => compare("about-on-web", { bottomContaminationCount: 1 }, runner), /bottom contamination/);
  assert.throws(() => compare("about-top", { copy: null }, runner), /about copy/);
}

const clippedCard = { ...box, y: -20, height: 120 };
const maskedFacts = { ...sample, identityRegions: [box, box, clippedCard] };
for (const runner of ["cdp", "playwright"]) {
  const check = (identityRegions) => assertSurfaceParity(
    "fixture", "about-fun-facts", "mobile", maskedFacts, { ...maskedFacts, identityRegions }, runner,
  );
  check(maskedFacts.identityRegions);
  assert.throws(() => check([box, box, { ...clippedCard, height: 211 }]), /identityRegion\[2\]\.height/);
  assert.throws(() => check([box, box]), /same number of identity regions/);
}

// Run each entrypoint's actual mask selection and writeDiff call without launching a browser.
async function assertRunnerMask(entry, scriptPath) {
  const callSite = entry.match(/const identityRegions\s*=[\s\S]*?const diff = await writeDiff\([^\n]*\);/);
  assert.ok(callSite, `${scriptPath}: expected an identity mask at the diff call site`);
  const candidateBox = { ...box, x: 20 };
  const calls = [];
  await runInNewContext(`(async () => { ${callSite[0]} })()`, {
    capture: { name: "about-top" },
    referenceSurface: { identityRegions: [box] },
    candidateSurface: { identityRegions: [candidateBox] },
    reference: { filePath: "reference.png" },
    candidate: { filePath: "candidate.png" },
    outputRoot: "fixture",
    pairName: "about-top-mobile",
    writeDiff: (...args) => calls.push(args),
  });
  assert.equal(calls.length, 1, scriptPath);
  assert.deepEqual(Array.from(calls[0][4]), [box, candidateBox], scriptPath);
}

for (const scriptPath of ["tests/screenshots/jose-jamie.spec.ts", "scripts/jose-parity-cdp.mjs"]) {
  const entry = readFileSync(scriptPath, "utf8");
  await assertRunnerMask(entry, scriptPath);
  const cdp = scriptPath.endsWith(".mjs");
  const modules = ["checks", "images", "surface"];
  const source = [entry, ...modules.map((name) => {
    const path = "lib/jose-parity-" + name + ".mjs";
    assert.ok(entry.includes('from "' + (cdp ? "./" : "../../scripts/") + path + '"'));
    return readFileSync("scripts/" + path, "utf8");
  })].join("\n");
  assert.match(source, /resolveEffectiveBackgroundRgb\(measured\.sampleBackgroundLayers\)/);
  assert.match(source, /maskPixelRegions\(reference\.data/);
  assert.match(source, /maskPixelRegions\(candidate\.data/);
  assert.match(source, /copy\s*(?:=|:)\s*captureName === "about-top"/);
  assert.match(source, /\.recognition-list a/);
  assert.doesNotMatch(source, /\.web-table a/);
  assert.match(source, /requireRect\("about copy", reference\.copy, candidate\.copy\)/);
  assert.match(source, /card\[0\]\.height/);
  assert.doesNotMatch(source, /backgroundColor\.match/);
  assert.match(
    source,
    /rect\.y < window\.innerHeight - 8/,
    "bottom contamination must require a materially visible viewport intersection",
  );
  assert.match(source, /"about-fun-facts-mobile": 0\.23/);
  assert.match(source, /reference\.sampleColor\.entries\(\)/);
  if (scriptPath === "scripts/jose-parity-cdp.mjs") {
    assert.match(
      source,
      /assertCandidateShellSurfaces\(page, candidateBaseURL, viewport\.name\)/,
      "CDP parity must check route-independent shell and canvas surfaces before pixel comparisons",
    );
    assert.match(
      source,
      /if \(context\) \{\s+await context\.close\(\)\.catch\(/,
      "CDP parity must release only its own isolated context",
    );
    assert.doesNotMatch(source, /browser\.close\(|browser\.contexts\(/,
      "CDP parity must not close the owner browser or enumerate existing contexts");
    assert.match(source, /process\.exit\(process\.exitCode \?\? 0\)/,
      "CDP parity must terminate without manipulating the external browser");
  }
}

// Execute the real formatter without starting the runner's browser/subprocess entrypoint.
const runnerSource = readFileSync("scripts/jose-parity-runner.mjs", "utf8");
const formatterStart = runnerSource.indexOf("function renderManagedChromiumBlocker(error) {");
const formatterEnd = runnerSource.indexOf("\nfunction run(", formatterStart);
assert.ok(formatterStart >= 0 && formatterEnd > formatterStart);
const renderBlocker = runInNewContext(
  `(${runnerSource.slice(formatterStart, formatterEnd).trim()})`,
  { MINIMUM_CHROME_VERSION },
);
for (const version of ["156.0.8078.72", "unknown"]) {
  let rejection;
  assert.throws(() => {
    try { assertPatchedChrome(version); } catch (error) { rejection = error; throw error; }
  }, /Chrome security check blocked/);
  const output = renderBlocker(rejection);
  assert.ok(output.includes(`Update Google Chrome to ${MINIMUM_CHROME_VERSION} or newer`));
  assert.ok(output.includes(rejection.stack), "preserve the exact original security error");
  assert.doesNotMatch(output, /Mach bootstrap|entitlement|CDP attach/);
}
for (const detail of ["MachPortRendezvousServer failed", "bootstrap_check_in failed", "Chrome executable missing"]) {
  const failure = new Error(detail);
  const output = renderBlocker(failure);
  assert.match(output, /Use the approved Portfolio CDP attach lane instead/);
  assert.ok(output.includes(failure.stack));
  assert.doesNotMatch(output, /Update Google Chrome/);
}

console.log("Jose parity measurement and browser diagnostic contracts passed.");
