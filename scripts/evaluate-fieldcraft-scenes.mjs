import { launchPatchedChrome } from "./lib/patched-chrome.mjs";
import { createHash } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import {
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
import path from "node:path";
import os from "node:os";
import process from "node:process";
import { measureScenes, measureFixedShell } from "./lib/fieldcraft-measurements.mjs";
import { evaluateScene } from "./lib/fieldcraft-scene-checks.mjs";
import { compareScenes } from "./lib/fieldcraft-images.mjs";

const candidateUrl = process.env.CANDIDATE_BASE_URL;
if (!candidateUrl) {
  throw new Error("CANDIDATE_BASE_URL is required");
}

const discoverCandidateId = process.env.FIELDCRAFT_DISCOVER_CANDIDATE_ID === "1";
let candidateId = process.env.FIELDCRAFT_CANDIDATE_ID;
if (!discoverCandidateId && (!candidateId || !/^sha256:[a-f0-9]{64}$/.test(candidateId))) {
  throw new Error("FIELDCRAFT_CANDIDATE_ID must be sha256:<64-hex-digest> for the served candidate resource set");
}
if (discoverCandidateId && candidateId) {
  throw new Error("Do not set FIELDCRAFT_CANDIDATE_ID during discovery");
}
const candidateSlug = discoverCandidateId
  ? `discovery-${process.pid}-${Date.now()}`
  : candidateId.replace(":", "-");

const referenceBundleRoot = path.resolve("docs/reference/fieldcraft-fde/v3");
const policyPath = path.join(referenceBundleRoot, "policy.json");
const manifestPath = path.join(referenceBundleRoot, "manifest.json");
const sceneContractText = await readFile("docs/specifications/fieldcraft-fde-scene-contract.json", "utf8");
const internalContractText = await readFile("docs/specifications/fieldcraft-fde-internal-region-contract.json", "utf8");
const policyBytes = await readFile(policyPath);
const manifestText = await readFile(manifestPath, "utf8");
const contract = parseSceneContract(parseFieldcraftJson(sceneContractText, "scene contract"));
const internalContract = parseInternalRegionContract(parseFieldcraftJson(internalContractText, "internal-region contract"));
const policy = parseEvaluationPolicy(parseFieldcraftJson(policyBytes.toString("utf8"), "evaluation policy"));
const manifest = parseReferenceManifest(parseFieldcraftJson(manifestText, "reference manifest"));
const policyDigest = createHash("sha256").update(policyBytes).digest("hex");
assertReferenceBinding(policyDigest, policy, manifest);
if (JSON.stringify(policy.viewport) !== JSON.stringify(contract.viewport)) {
  throw new Error("Fieldcraft evaluation policy viewport does not match the scene contract");
}
if (JSON.stringify(policy.geometryTolerances) !== JSON.stringify(contract.tolerances)) {
  throw new Error("Fieldcraft scene tolerances do not match the sealed evaluation policy");
}
const geometryTolerances = policy.geometryTolerances;
const outputBase = process.env.FIELDCRAFT_EVIDENCE_DIR ?? "artifacts/fieldcraft-scene-evaluation";
let outputRoot = path.join(outputBase, candidateSlug);
const referenceRoot = process.env.FIELDCRAFT_REFERENCE_SCREENSHOTS
  ? path.resolve(process.env.FIELDCRAFT_REFERENCE_SCREENSHOTS)
  : path.join(referenceBundleRoot, "screenshots/1280x720");
const mismatchLimit = policy.pixelMismatchLimit;
await mkdir(outputRoot, { recursive: true });
let candidateOutputRoot = path.join(outputRoot, "candidate");
await mkdir(candidateOutputRoot, { recursive: true });
const artifactDigests = [];
let candidateResourceManifest = [];
let observedCandidateId = null;
const digestArtifact = (relativePath, bytes) => {
  artifactDigests.push({
    path: relativePath,
    sha256: createHash("sha256").update(bytes).digest("hex"),
    bytes: bytes.byteLength,
  });
};

const renderingEnvironment = {
  browserVersion: null,
  operatingSystem: { platform: process.platform, release: os.release(), architecture: process.arch },
  devicePixelRatio: null,
  colorScheme: null,
  resolvedFonts: [],
};

const buildEvidenceEnvelope = ({ laneEvidence, stateCoverage, pass, browserStatus }) => ({
  reference: {
    bundle: "fieldcraft-fde/v3",
    manifest: "docs/reference/fieldcraft-fde/v3/manifest.json",
    policySha256: policyDigest,
  },
  candidate: { id: candidateId, url: candidateUrl },
  environment: {
    browser: "playwright-chromium",
    browserStatus,
    viewport: contract.viewport,
    reducedMotion: "no-preference",
    browserVersion: renderingEnvironment.browserVersion,
    operatingSystem: renderingEnvironment.operatingSystem,
    devicePixelRatio: renderingEnvironment.devicePixelRatio,
    colorScheme: renderingEnvironment.colorScheme,
    resolvedFonts: renderingEnvironment.resolvedFonts,
  },
  states: stateCoverage,
  commands: [{
    name: "evaluate",
    command: discoverCandidateId
      ? "FIELDCRAFT_DISCOVER_CANDIDATE_ID=1 CANDIDATE_BASE_URL=<candidate-url> node scripts/evaluate-fieldcraft-scenes.mjs"
      : "FIELDCRAFT_CANDIDATE_ID=sha256:<candidate-resource-set-digest> CANDIDATE_BASE_URL=<candidate-url> node scripts/evaluate-fieldcraft-scenes.mjs",
  }],
  outcomes: { laneEvidence, pass },
  completionStatus: pass ? "pass" : Object.values(laneEvidence).includes("blocked") || Object.values(stateCoverage).some((state) => state.status === "blocked") ? "incomplete" : "fail",
  evidenceGaps: Object.entries(stateCoverage).filter(([, state]) => state.status === "blocked").map(([state]) => state),
  artifacts: {
    report: "report.json",
    digests: artifactDigests,
    candidateScreenshots: "candidate/scene-*.png",
    visualDiffs: "scene-*-diff.png",
  },
  claims_boundary: "This report covers only the recorded candidate, viewport, states, and required lanes; blocked lanes cannot support a parity claim.",
});

const writeBlockedReport = async ({ stage, code, browserStatus }) => {
  const laneEvidence = Object.fromEntries(
    policy.requiredLanes.map((lane) => [lane, "blocked"]),
  );
  const stateCoverage = {
    initialScenes: { expected: contract.requiredVisualMatrix.initialScenes, observed: 0, status: "blocked" },
    workflowModals: { expected: contract.requiredVisualMatrix.workflowModals, observed: 0, status: "blocked" },
    deploymentCheckpoints: { expected: contract.requiredVisualMatrix.deploymentCheckpoints, observed: 0, status: "blocked" },
    roadmapStates: { expected: contract.requiredVisualMatrix.roadmapStates, observed: 0, status: "blocked" },
  };
  const report = {
    schemaVersion: 1,
    candidateId,
    observedCandidateId,
    candidateResourceManifest,
    ...buildEvidenceEnvelope({ laneEvidence, stateCoverage, pass: false, browserStatus }),
    viewport: contract.viewport,
    geometry: [],
    completionStatus: "incomplete",
    visual: [],
    consoleFindings: [],
    requestFailures: [],
    policy: { authority: policy.authority, sha256: policyDigest, mismatchLimit, pixelmatchThreshold: policy.pixelmatchThreshold },
    laneEvidence,
    stateCoverage,
    failure: { stage, code, retryable: true },
    pass: false,
  };
  await writeFile(path.join(outputRoot, "report.json"), `${JSON.stringify(report, null, 2)}\n`);
};

let browser;
try {
  const { chromium } = await import("playwright");
  browser = await launchPatchedChrome(chromium);
  renderingEnvironment.browserVersion = browser.version();
} catch {
  await writeBlockedReport({ stage: "browser-launch", code: "browser_unavailable", browserStatus: "unavailable" });
  console.error(`BLOCKED Fieldcraft rendered scene evaluation; see ${outputRoot}/report.json`);
  process.exit(1);
}
let page;
try {
  page = await browser.newPage({ viewport: contract.viewport, reducedMotion: "no-preference" });
} catch {
  await writeBlockedReport({ stage: "page-creation", code: "page_creation_failed", browserStatus: "available" });
  await browser.close().catch(() => undefined);
  console.error(`BLOCKED Fieldcraft browser page creation; see ${outputRoot}/report.json`);
  process.exit(1);
}
const consoleFindings = [];
const requestFailures = [];
const candidateResponses = [];
const maxCandidateResponses = 256;
const maxCandidateResourceBytes = 64 * 1024 * 1024;
let candidateResourceBudgetFailure = null;

page.on("console", (message) => {
  if (["warning", "error"].includes(message.type())) {
    consoleFindings.push({ type: message.type(), text: message.text() });
  }
});
page.on("pageerror", (error) => {
  consoleFindings.push({ type: "pageerror", text: error.message });
});
page.on("requestfailed", (request) => {
  requestFailures.push({ url: request.url(), error: request.failure()?.errorText ?? "unknown" });
});
page.on("response", (response) => {
  if (response.status() >= 200 && response.status() < 300) {
    if (candidateResponses.length >= maxCandidateResponses) {
      candidateResourceBudgetFailure = "candidate_response_count_exceeded";
    } else if (!candidateResourceBudgetFailure) {
      candidateResponses.push(response);
    }
  }
  if (response.status() >= 400) {
    requestFailures.push({
      url: response.url(),
      status: response.status(),
      error: `HTTP ${response.status()}`,
    });
  }
});

try {
  await page.goto(candidateUrl, { waitUntil: "networkidle" });
  await page.evaluate(async () => document.fonts.ready);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  Object.assign(renderingEnvironment, await page.evaluate(() => ({
    devicePixelRatio: window.devicePixelRatio,
    colorScheme: matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light",
    resolvedFonts: [...new Set(
      [...document.querySelectorAll("body, h1, h2, h3, p, button, a")]
        .map((element) => getComputedStyle(element).fontFamily)
        .filter(Boolean),
    )].sort(),
  })));
} catch (error) {
  const code = error.code ?? "candidate_unreachable";
  await writeBlockedReport({ stage: "candidate-navigation", code, browserStatus: "available" });
  await browser.close();
  console.error(`BLOCKED Fieldcraft candidate navigation; see ${outputRoot}/report.json`);
  process.exit(1);
}

try {
  await withControllerDeadline(
    page.evaluate(async () => {
      await Promise.all(
        document.getAnimations().map((animation) => animation.finished.catch(() => undefined)),
      );
    }),
    10_000,
    "animation_deadline_expired",
  );
} catch (error) {
  const code = error.message === "animation_deadline_expired" ? error.message : "animation_stabilization_failed";
  await writeBlockedReport({ stage: "candidate-stabilization", code, browserStatus: "available" });
  await browser.close().catch(() => undefined);
  console.error("BLOCKED Fieldcraft candidate stabilization; see " + outputRoot + "/report.json");
  process.exit(1);
}

try {
const measurements = await measureScenes(page, contract);

if (measurements.sectionCount !== contract.scenes.length) {
  throw new Error(`Fieldcraft scene count mismatch: expected ${contract.scenes.length}, observed ${measurements.sectionCount}`);
}
const measuredScenes = measurements.scenes;
const missingHiddenControls = Object.entries(measurements.hiddenControlInventory)
  .filter(([, present]) => !present)
  .map(([control]) => control);
const activeSceneFixedShellOverlaps = await measureFixedShell(page, contract);
const context = { contract, internalContract, geometryTolerances, missingHiddenControls, activeSceneFixedShellOverlaps };
const results = measuredScenes.map((actual) => evaluateScene(actual, context));
const visualResults = await compareScenes(page, contract, {
  candidateOutputRoot, outputRoot, referenceRoot, manifest, digestArtifact, policy, mismatchLimit,
});

await page.waitForLoadState("networkidle");
const candidateOrigin = new URL(candidateUrl).origin;
if (candidateResourceBudgetFailure) {
  await writeBlockedReport({ stage: "candidate-resources", code: candidateResourceBudgetFailure, browserStatus: "available" });
  await browser.close();
  console.error(`BLOCKED Fieldcraft candidate resource budget exceeded; see ${outputRoot}/report.json`);
  process.exit(1);
}
const candidateResources = [];
let candidateResourceBytes = 0;
for (const response of candidateResponses) {
  let streamedResponse;
  try {
    streamedResponse = await fetch(response.url(), { redirect: "follow" });
  } catch {
    candidateResourceBudgetFailure = "candidate_resource_stream_unavailable";
    break;
  }
  const { bytes, failure } = await readBoundedBody(streamedResponse.body, {
    perResponseLimit: maxCandidateResourceBytes,
    cumulativeRemaining: maxCandidateResourceBytes - candidateResourceBytes,
  });
  if (failure) {
    candidateResourceBudgetFailure = failure;
    break;
  }
  candidateResourceBytes += bytes.byteLength;
  const resourceUrl = new URL(response.url());
  candidateResources.push({
    url: resourceUrl.origin === candidateOrigin ? `${resourceUrl.pathname}${resourceUrl.search}` : resourceUrl.href,
    status: response.status(),
    bytes,
  });
}
if (candidateResourceBudgetFailure) {
  await writeBlockedReport({ stage: "candidate-resources", code: candidateResourceBudgetFailure, browserStatus: "available" });
  await browser.close();
  console.error(`BLOCKED Fieldcraft candidate resource budget exceeded; see ${outputRoot}/report.json`);
  process.exit(1);
}
const observedCandidate = candidateResourceIdentity(candidateResources);
observedCandidateId = observedCandidate.id;
candidateResourceManifest = observedCandidate.manifest;
if (discoverCandidateId) {
  candidateId = observedCandidateId;
  const discoveredCandidateRoot = path.join(outputBase, observedCandidateId.replace(":", "-"));
  await mkdir(discoveredCandidateRoot, { recursive: true });
  const discoveredOutputRoot = path.join(discoveredCandidateRoot, path.basename(outputRoot));
  await rename(outputRoot, discoveredOutputRoot);
  outputRoot = discoveredOutputRoot;
  candidateOutputRoot = path.join(outputRoot, "candidate");
} else if (observedCandidateId !== candidateId) {
  await writeBlockedReport({ stage: "candidate-identity", code: "candidate_identity_mismatch", browserStatus: "available" });
  await browser.close();
  console.error(`BLOCKED Fieldcraft candidate identity mismatch; observed ${observedCandidateId}; see ${outputRoot}/report.json`);
  process.exit(1);
}

const captureEnvironmentCompatible = policy.captureConditions.browserSurface === "playwright-chromium";
const laneEvidence = {
  geometry: results.every((result) => result.lanePass.geometry) ? "pass" : "fail",
  typography: results.every((result) => result.lanePass.typography) ? "pass" : "fail",
  "rendered-line-boxes": results.every((result) => result.lanePass["rendered-line-boxes"]) ? "pass" : "fail",
  collision: results.every((result) => result.lanePass.collision) ? "pass" : "fail",
  "visibility-state": results.every((result) => result.lanePass["visibility-state"]) ? "pass" : "fail",
  interaction: "blocked",
  "runtime-cleanliness": consoleFindings.length === 0 && requestFailures.length === 0 ? "pass" : "fail",
  "visual-difference": !captureEnvironmentCompatible || visualResults.some((result) => result.status === "blocked")
    ? "blocked"
    : visualResults.every((result) => result.status === "pass")
      ? "pass"
      : "fail",
};
const stateCoverage = {
  initialScenes: { expected: contract.requiredVisualMatrix.initialScenes, observed: results.length, status: results.length === contract.requiredVisualMatrix.initialScenes ? "pass" : "blocked" },
  workflowModals: { expected: contract.requiredVisualMatrix.workflowModals, observed: 0, status: "blocked" },
  deploymentCheckpoints: { expected: contract.requiredVisualMatrix.deploymentCheckpoints, observed: policy.capturedStates.deploymentCheckpoints, status: "blocked" },
  roadmapStates: { expected: contract.requiredVisualMatrix.roadmapStates, observed: policy.capturedStates.advancedRoadmapStates, status: "blocked" },
};
const reportPass = requiredEvidencePasses(policy.requiredLanes, laneEvidence, stateCoverage);
const report = {
  schemaVersion: 1,
  ...buildEvidenceEnvelope({ laneEvidence, stateCoverage, pass: reportPass, browserStatus: "available" }),
  candidateId,
  observedCandidateId,
  candidateResourceManifest,
  viewport: contract.viewport,
  geometry: results,
  visual: visualResults,
  consoleFindings,
  requestFailures,
  policy: { authority: policy.authority, sha256: policyDigest, mismatchLimit, pixelmatchThreshold: policy.pixelmatchThreshold },
  laneEvidence,
  stateCoverage,
  pass: reportPass,
  completionStatus: reportPass ? "pass" : Object.values(laneEvidence).includes("blocked") || Object.values(stateCoverage).some((state) => state.status === "blocked") ? "incomplete" : "fail",
  evidenceGaps: Object.entries(stateCoverage).filter(([, state]) => state.status === "blocked").map(([state]) => state),
};
await writeFile(path.join(outputRoot, "report.json"), `${JSON.stringify(report, null, 2)}\n`);
await browser.close();

if (!report.pass) {
  if (report.completionStatus === "incomplete") {
    console.error(`BLOCKED Fieldcraft rendered scene evaluation has incomplete required evidence; see ${outputRoot}/report.json`);
  } else {
    console.error(`FAIL Fieldcraft rendered scene evaluation; see ${outputRoot}/report.json`);
  }
  process.exitCode = 1;
} else {
  console.log(`PASS Fieldcraft rendered scene evaluation; see ${outputRoot}/report.json`);
}
} catch {
  await writeBlockedReport({ stage: "candidate-evaluation", code: "evaluation_failed", browserStatus: "available" });
  await browser.close().catch(() => undefined);
  console.error("BLOCKED Fieldcraft candidate evaluation; see " + outputRoot + "/report.json");
  process.exitCode = 1;
}
