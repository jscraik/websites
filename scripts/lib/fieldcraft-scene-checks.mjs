const near = (actual, expected, tolerance) => Math.abs(actual - expected) <= tolerance;
const normalizeAlign = (value) => ({ left: "start", right: "end" })[value] ?? value;

function checkHeading(actual, expectedHeading, { contract, geometryTolerances }, fail) {
  const checks = [
    ["geometry", "x", actual.heading.box.x, expectedHeading.x, geometryTolerances.anchorPx],
    ["geometry", "localY", actual.heading.localY, expectedHeading.localY, geometryTolerances.anchorPx],
    ["geometry", "width", actual.heading.box.width, expectedHeading.width, geometryTolerances.boxPx],
    ["geometry", "height", actual.heading.box.height, expectedHeading.height, geometryTolerances.boxPx],
    ["geometry", "sectionHeight", actual.sectionBox.height, contract.sectionHeight, geometryTolerances.boxPx],
    ["typography", "fontSize", actual.heading.fontSize, expectedHeading.fontSize, 0.1],
    ["typography", "lineHeight", actual.heading.lineHeight, expectedHeading.lineHeight, 0.1],
  ];
  for (const [lane, key, observed, wanted, tolerance] of checks) {
    if (!near(observed, wanted, tolerance)) fail(lane, `${key}: expected ${wanted}±${tolerance}, observed ${observed}`);
  }
}

function checkTypography(actual, expectedHeading, contract, fail) {
  if (normalizeAlign(actual.heading.align) !== expectedHeading.align) {
    fail("typography", `align: expected ${expectedHeading.align}, observed ${actual.heading.align}`);
  }
  if (actual.heading.color !== contract.colors[expectedHeading.color]) {
    fail("typography", `color: expected ${contract.colors[expectedHeading.color]}, observed ${actual.heading.color}`);
  }
  if (expectedHeading.lines && actual.heading.lines.length !== expectedHeading.lines) {
    fail("rendered-line-boxes", `lines: expected ${expectedHeading.lines}, observed ${actual.heading.lines.length}`);
  }
  if (actual.heading.clipped) fail("rendered-line-boxes", "heading is internally clipped");
}

function checkVisibility(actual, { missingHiddenControls, activeSceneFixedShellOverlaps }, fail) {
  if (actual.sceneOverflow) fail("visibility-state", "scene has horizontal overflow");
  if (actual.documentOverflow) fail("visibility-state", "document has horizontal overflow");
  if (actual.collisions.length) fail("collision", `undeclared collisions: ${JSON.stringify(actual.collisions)}`);
  if (actual.hiddenStateViolations.length) fail("visibility-state", `hidden state violations: ${actual.hiddenStateViolations.join(", ")}`);
  if (actual.index === 0 && missingHiddenControls.length) fail("visibility-state", `missing initial hidden controls: ${missingHiddenControls.join(", ")}`);
  const fixedShellOverlaps = activeSceneFixedShellOverlaps[actual.index] ?? [];
  if (fixedShellOverlaps.length) fail("collision", `fixed-shell clearance violations: ${JSON.stringify(fixedShellOverlaps)}`);
}

function checkRegions(observed, internalScene, internalContract, fail) {
  for (const [key, bounds] of Object.entries(internalScene.regions)) {
    const box = observed.get(key);
    if (!box) {
      fail("geometry", `missing internal region: ${key}`);
      continue;
    }
    for (const [dimension, value, wanted] of [["x", box.x, bounds[0]], ["y", box.y, bounds[1]], ["width", box.width, bounds[2]], ["height", box.height, bounds[3]]]) {
      if (!near(value, wanted, internalContract.tolerancePx)) {
        fail("geometry", `region ${key}.${dimension}: expected ${wanted}±${internalContract.tolerancePx}, observed ${value}`);
      }
    }
  }
}

function checkCollisions(observed, internalScene, fail) {
  const intersect = (a, b) => Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y));
  for (const [left, right] of internalScene.collisionPairs) {
    const a = observed.get(left);
    const b = observed.get(right);
    if (a && b && intersect(a, b) > 0) fail("collision", `contract collision: ${left}/${right}`);
  }
}

function checkInternal(actual, internalContract, fail) {
  const internalScene = internalContract.scenes.find((scene) => scene.index === actual.index);
  if (internalScene) {
    const observed = new Map(actual.regions.map((region) => [region.key, region.localBox]));
    checkRegions(observed, internalScene, internalContract, fail);
    checkCollisions(observed, internalScene, fail);
  }
}

export function evaluateScene(actual, context) {
  const { contract, internalContract } = context;
  const expected = contract.scenes[actual.index];
  const laneFailures = Object.fromEntries(
    ["geometry", "typography", "rendered-line-boxes", "collision", "visibility-state"]
      .map((lane) => [lane, []]),
  );
  const fail = (lane, message) => laneFailures[lane].push(message);
  if (actual.missing) {
    for (const lane of Object.keys(laneFailures)) fail(lane, "missing scene or heading");
    return { index: actual.index, name: expected.name, pass: false, failures: ["missing scene or heading"], laneFailures, lanePass: Object.fromEntries(Object.keys(laneFailures).map((lane) => [lane, false])) };
  }
  checkHeading(actual, expected.heading, context, fail);
  checkTypography(actual, expected.heading, contract, fail);
  checkVisibility(actual, context, fail);
  checkInternal(actual, internalContract, fail);
  return sceneResult(actual.index, expected.name, laneFailures);
}

function sceneResult(index, name, laneFailures) {
  const lanePass = Object.fromEntries(Object.entries(laneFailures).map(([lane, failures]) => [lane, failures.length === 0]));
  const failures = Object.values(laneFailures).flat();
  return { index, name, pass: failures.length === 0, failures, laneFailures, lanePass };
}
