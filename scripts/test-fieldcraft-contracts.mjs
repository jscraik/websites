import assert from "node:assert/strict";
import test from "node:test";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import jpeg from "jpeg-js";
import { PNG } from "pngjs";
import { compareScenes } from "./lib/fieldcraft-images.mjs";
import {
  assertCandidateResourceIdentity,
  candidateResourceIdentity,
  assertReferenceBinding,
  parseEvaluationPolicy,
  parseFieldcraftJson,
  parseInternalRegionContract,
  parseReferenceManifest,
  parseSceneContract,
  requiredEvidencePasses,
  readBoundedBody,
  withControllerDeadline,
} from "./lib/fieldcraft-contracts.mjs";

test("rejects non-object Fieldcraft roots", () => {
  assert.throws(() => parseSceneContract([]), /scene contract must be an object/);
  assert.throws(() => parseInternalRegionContract(null), /internal-region contract must be an object/);
  assert.throws(() => parseEvaluationPolicy("policy"), /evaluation policy must be an object/);
  assert.throws(() => parseReferenceManifest([]), /reference manifest must be an object/);
});

test("rejects invalid JSON at the domain boundary", () => {
  assert.throws(() => parseFieldcraftJson("{", "fixture"), /fixture is invalid JSON/);
});

test("rejects unknown policy and scene-contract keys", () => {
  assert.throws(() => parseSceneContract({ extra: true }), /unknown keys/);
  assert.throws(() => parseEvaluationPolicy({ extra: true }), /unknown keys/);
});

test("rejects a manifest that is not bound to the sealed policy", () => {
  assert.throws(
    () => assertReferenceBinding("sealed", { authority: "evaluator" }, { policySha256: "changed", authority: "evaluator" }),
    /not bound to the sealed evaluation policy/,
  );
});

async function evaluatorSource() {
  const sources = [await readFile("scripts/evaluate-fieldcraft-scenes.mjs", "utf8")];
  for (const name of ["measurements", "scene-checks", "images"]) {
    const path = "./lib/fieldcraft-" + name + ".mjs";
    assert.ok(sources[0].includes('from "' + path + '"'));
    sources.push(await readFile("scripts/" + path, "utf8"));
  }
  return sources.join("\n");
}

test("the evaluator binds sealed thresholds, exact sections, and required state coverage", async () => {
  const source = await evaluatorSource();
  assert.equal(source.includes("FIELDCRAFT_PIXEL_MISMATCH_LIMIT"), false);
  assert.match(source, /threshold: policy\.pixelmatchThreshold/);
  assert.match(source, /policy\.geometryTolerances/);
  assert.match(source, /scene tolerances do not match the sealed evaluation policy/);
  assert.doesNotMatch(source, /contract\.tolerances\.(?:anchorPx|boxPx)/);
  assert.match(source, /sections\.length !== sceneContract\.scenes\.length/);
  assert.match(source, /fixed-shell clearance violations/);
  assert.match(source, /\[data-fixed-shell\], \.site-header, \.shell-header, \.hud, \.pager, \.rail/);
  assert.match(source, /activeSceneFixedShellOverlaps\[scene\.index\] = await page\.evaluate/);
  assert.match(source, /section\.scrollIntoView\(\{ behavior: "instant", block: "start" \}\)/);
  assert.match(source, /page\.on\("response"/);
  assert.match(source, /response\.status\(\) >= 400/);
  assert.match(source, /rendered\(element\) &&/);
  assert.match(source, /referenceBytes\[0\] === 0xff/);
  assert.match(source, /jpeg\.decode\(referenceBytes/);
  assert.match(source, /\[tabindex\]:not\(\[tabindex="-1"\]\)/);
  assert.match(source, /Math\.max\(document\.documentElement\.scrollWidth, document\.body\?\.scrollWidth \?\? 0\) > window\.innerWidth/);
  assert.match(source, /document has horizontal overflow/);
  assert.match(source, /\.split\(\/\\s\+\/\)/);
  assert.match(source, /`\$\{element\.dataset\.sceneRegion\}>\$\{containedRegion\}`/);
  assert.match(source, /contract\.sectionHeight/);
  for (const state of ["workflowModals", "deploymentCheckpoints", "roadmapStates"]) {
    assert.match(source, new RegExp(`${state}: \\{`));
  }
});

test("decodes the sealed JPEG captures before pixel comparison", async () => {
  const bytes = await readFile("docs/reference/fieldcraft-fde/v3/screenshots/1280x720/scene-00.png");
  assert.deepEqual([...bytes.subarray(0, 2)], [0xff, 0xd8]);
  const decoded = jpeg.decode(bytes, { useTArray: true, formatAsRGBA: true });
  assert.equal(decoded.width, 1280);
  assert.equal(decoded.height, 720);
  assert.equal(decoded.data.length, 1280 * 720 * 4);
});

test("blocks admission when any required lane or state lacks passing evidence", () => {
  assert.equal(requiredEvidencePasses(["geometry", "interaction"], { geometry: "pass", interaction: "blocked" }, { initial: { status: "pass" } }), false);
  assert.equal(requiredEvidencePasses(["geometry"], { geometry: "pass" }, { modal: { status: "blocked" } }), false);
  assert.equal(requiredEvidencePasses(["geometry"], { geometry: "pass" }, { initial: { status: "pass" } }), true);
});

test("writes a blocked report when the browser runtime cannot launch", async () => {
  const source = await readFile("scripts/evaluate-fieldcraft-scenes.mjs", "utf8");

  assert.match(source, /await mkdir\(outputRoot, \{ recursive: true \}\)/);
  assert.match(source, /await import\("playwright"\)/);
  assert.match(source, /catch \{/);
  assert.match(source, /writeBlockedReport/);
  assert.match(source, /writeBlockedReport\(\{ stage: "browser-launch", code: "browser_unavailable", browserStatus: "unavailable" \}\)/);
  assert.match(source, /writeFile\(path\.join\(outputRoot, "report\.json"\)/);
  assert.match(source, /let page;\s+try {\s+page = await browser\.newPage/);
  assert.match(source, /writeBlockedReport\({ stage: "page-creation", code: "page_creation_failed", browserStatus: "available" }\)/);
  assert.match(source, /await browser\.close\(\)\.catch\(\(\) => undefined\)/);
  assert.match(source, /BLOCKED Fieldcraft browser page creation/);
  assert.ok(source.indexOf("let observedCandidateId = null") < source.indexOf("const writeBlockedReport"));
  assert.ok(source.indexOf("let candidateResourceManifest = []") < source.indexOf("const writeBlockedReport"));
  for (const field of ["reference", "candidate", "environment", "states", "commands", "outcomes", "artifacts", "claims_boundary"]) {
    assert.match(source, new RegExp(`\\b${field}:`));
  }
});


test("bounded response streaming stops before per-response or cumulative limits", async () => {
  const within = await readBoundedBody(new Response("abcd").body, { perResponseLimit: 4, cumulativeRemaining: 4 });
  assert.equal(within.failure, null);
  assert.equal(within.bytes.toString("utf8"), "abcd");

  const oversized = await readBoundedBody(new Response("abcde").body, { perResponseLimit: 4, cumulativeRemaining: 10 });
  assert.equal(oversized.bytes, null);
  assert.equal(oversized.failure, "candidate_response_bytes_exceeded");

  const cumulative = await readBoundedBody(new Response("abcd").body, { perResponseLimit: 10, cumulativeRemaining: 3 });
  assert.equal(cumulative.bytes, null);
  assert.equal(cumulative.failure, "candidate_resource_bytes_exceeded");
});

test("controller deadline rejects an operation that never settles", async () => {
  await assert.rejects(
    withControllerDeadline(new Promise(() => {}), 5, "animation_deadline_expired"),
    /animation_deadline_expired/,
  );
});

test("controller deadline returns an operation that settles in time", async () => {
  assert.equal(await withControllerDeadline(Promise.resolve("settled"), 50, "deadline_expired"), "settled");
});
test("writes a blocked report and closes the browser when candidate navigation fails", async () => {
  const source = await readFile("scripts/evaluate-fieldcraft-scenes.mjs", "utf8");
  assert.match(source, /const code = error\.code \?\? "candidate_unreachable"/);
  assert.match(source, /writeBlockedReport\(\{ stage: "candidate-navigation", code, browserStatus: "available" \}\)/);
  assert.match(source, /await writeBlockedReport\(\{ stage: "candidate-navigation"/);
  assert.match(source, /await browser\.close\(\)/);
  assert.match(source, /BLOCKED Fieldcraft candidate navigation/);
});

test("records rendering inputs, page errors, blocked visuals, and post-navigation failures", async () => {
  const source = await evaluatorSource();
  for (const field of [
    "browserVersion",
    "operatingSystem",
    "devicePixelRatio",
    "colorScheme",
    "resolvedFonts",
  ]) {
    assert.match(source, new RegExp("\\b" + field + ":"));
  }
  assert.match(source, /page\.on\("pageerror"/);
  assert.match(source, /withControllerDeadline\([\s\S]*?page\.evaluate\([\s\S]*?10_000,[\s\S]*?"animation_deadline_expired"/);
  assert.match(source, /stage: "candidate-stabilization", code/);
  assert.match(source, /BLOCKED Fieldcraft candidate stabilization/);
  assert.match(source, /FIELDCRAFT_CANDIDATE_ID/);
  assert.match(source, /candidate: \{ id: candidateId, url: candidateUrl \}/);
  assert.match(source, /digests: artifactDigests/);
  assert.match(source, /visualResults\.some\(\(result\) => result\.status === "blocked"\)/);
  assert.match(source, /stage: "candidate-evaluation", code: "evaluation_failed"/);
  assert.match(source, /await browser\.close\(\)\.catch/);
});

test("binds evaluator artifacts to deployment identity and candidate paths", async () => {
  const resources = [
    { url: "/", status: 200, bytes: Buffer.from("immutable candidate document") },
    { url: "/brand/font.woff2", status: 200, bytes: Buffer.from("immutable font") },
  ];
  const candidateId = candidateResourceIdentity(resources).id;
  assert.equal(assertCandidateResourceIdentity(candidateId, [...resources].reverse()).id, candidateId);
  assert.throws(
    () => assertCandidateResourceIdentity(candidateId, [{ ...resources[0], bytes: Buffer.from("changed") }, resources[1]]),
    (error) => error.code === "candidate_identity_mismatch",
  );

  const source = await evaluatorSource();
  assert.match(source, /maxCandidateResponses = 256/);
  assert.match(source, /maxCandidateResourceBytes = 64 \* 1024 \* 1024/);
  assert.match(source, /for \(const response of candidateResponses\)/);
  assert.match(source, /stage: "candidate-resources", code: candidateResourceBudgetFailure/);
  assert.doesNotMatch(source, /response\.body\(\)/);
  assert.match(source, /await fetch\(response\.url\(\), { redirect: "follow" }\)/);
  assert.match(source, /readBoundedBody\(streamedResponse\.body/);
  assert.match(source, /cumulativeRemaining: maxCandidateResourceBytes - candidateResourceBytes/);
  const images = await readFile("scripts/lib/fieldcraft-images.mjs", "utf8");
  assert.match(images, /for \(const scene of contract\.scenes\)/);
  assert.match(source, /await compareScenes\(page, contract,[\s\S]*for \(const response of candidateResponses\)/);
  assert.match(source, /FIELDCRAFT_DISCOVER_CANDIDATE_ID/);
  assert.match(source, /observedCandidateId = observedCandidate\.id/);
  assert.match(source, /await mkdir\(discoveredCandidateRoot, \{ recursive: true \}\)/);
  assert.match(source, /path\.join\(discoveredCandidateRoot, path\.basename\(outputRoot\)\)/);
  assert.match(source, /await rename\(outputRoot, discoveredOutputRoot\)/);
  assert.match(source, /outputRoot = discoveredOutputRoot/);
  assert.match(source, /candidateOutputRoot = path\.join\(outputRoot, "candidate"\)/);
  assert.match(source, /stage: "candidate-identity", code: "candidate_identity_mismatch"/);
  assert.match(source, /hiddenControlInventory/);
  assert.match(source, /missing initial hidden controls/);
  assert.match(source, /captureEnvironmentCompatible/);
  assert.match(source, /!captureEnvironmentCompatible \|\| visualResults\.some/);
  assert.match(source, /candidateId,\n  observedCandidateId,\n  candidateResourceManifest,/);
  assert.match(source, /path\.join\(candidateOutputRoot, candidateName\)/);
  assert.match(source, /digestArtifact\(path\.relative\(outputRoot, candidatePath\), candidateBytes\)/);
});

test("binds both candidate screenshots when the first scene has no sealed reference", async (t) => {
  const outputRoot = await mkdtemp(path.join(tmpdir(), "fieldcraft-visual-"));
  t.after(() => rm(outputRoot, { recursive: true, force: true }));
  const candidateOutputRoot = path.join(outputRoot, "candidate");
  const referenceRoot = path.join(outputRoot, "reference");
  await Promise.all([mkdir(candidateOutputRoot), mkdir(referenceRoot)]);

  const bytes = PNG.sync.write(new PNG({ width: 1, height: 1 }));
  await writeFile(path.join(referenceRoot, "scene-01.png"), bytes);
  const manifest = { captures: [{
    path: "screenshots/1280x720/scene-01.png",
    sha256: createHash("sha256").update(bytes).digest("hex"),
    bytes: bytes.length,
  }] };
  const candidateDigests = [];
  const page = {
    evaluate: async () => {},
    waitForTimeout: async () => {},
    screenshot: ({ path: file }) => writeFile(file, bytes),
  };
  const results = await compareScenes(page, { scenes: [{ index: 0 }, { index: 1 }] }, {
    candidateOutputRoot, outputRoot, referenceRoot, manifest,
    digestArtifact: (file, content) => {
      if (file.endsWith("-candidate.png")) candidateDigests.push([file, content]);
    },
    policy: { pixelmatchThreshold: 0.1 },
    mismatchLimit: 0,
  });
  assert.deepEqual(results.map(({ index, status }) => [index, status]), [[0, "blocked"], [1, "pass"]]);
  assert.match(results[0].reason, /manifest omits/);
  assert.deepEqual(candidateDigests, [0, 1].map((index) => [
    path.join("candidate", `scene-0${index}-candidate.png`), bytes,
  ]));
});
