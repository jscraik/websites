import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";
import jpeg from "jpeg-js";

async function readReference(referencePath, sealedCapture) {
  const referenceBytes = await readFile(referencePath);
  const digest = createHash("sha256").update(referenceBytes).digest("hex");
  if (digest !== sealedCapture.sha256 || referenceBytes.byteLength !== sealedCapture.bytes) {
    throw new Error("digest or byte length differs from sealed manifest");
  }
  return referenceBytes[0] === 0xff && referenceBytes[1] === 0xd8
    ? jpeg.decode(referenceBytes, { useTArray: true, formatAsRGBA: true })
    : PNG.sync.read(referenceBytes);
}

export async function compareScenes(page, contract, options) {
  const { candidateOutputRoot, outputRoot, referenceRoot, manifest, digestArtifact, policy, mismatchLimit } = options;
  const visualResults = [];
  for (const scene of contract.scenes) {
    await page.evaluate((index) => {
      const section = document.querySelectorAll("main section")[index];
      section.scrollIntoView({ behavior: "instant", block: "start" });
    }, scene.index);
    await page.waitForTimeout(50);
    const candidateName = `scene-${String(scene.index).padStart(2, "0")}-candidate.png`;
    const candidatePath = path.join(candidateOutputRoot, candidateName);
    await page.screenshot({ path: candidatePath, animations: "disabled" });
    const referenceName = `scene-${String(scene.index).padStart(2, "0")}.png`;
    const candidateBytes = await readFile(candidatePath);
    digestArtifact(path.relative(outputRoot, candidatePath), candidateBytes);
    const manifestPathForScene = `screenshots/1280x720/${referenceName}`;
    const sealedCapture = manifest.captures.find((capture) => capture.path === manifestPathForScene);
    if (!sealedCapture) {
      visualResults.push({ index: scene.index, status: "blocked", reason: `manifest omits ${manifestPathForScene}` });
      continue;
    }
    const referencePath = path.join(referenceRoot, referenceName);
    let reference;
    try {
      reference = await readReference(referencePath, sealedCapture);
    } catch (error) {
      visualResults.push({ index: scene.index, status: "blocked", reason: `${referenceName}: ${error.message}` });
      continue;
    }
    const candidate = PNG.sync.read(candidateBytes);
    if (reference.width !== candidate.width || reference.height !== candidate.height) {
      visualResults.push({ index: scene.index, status: "fail", reason: "image dimensions differ" });
      continue;
    }
    const diff = new PNG({ width: reference.width, height: reference.height });
    const mismatched = pixelmatch(reference.data, candidate.data, diff.data, reference.width, reference.height, { threshold: policy.pixelmatchThreshold });
    const ratio = mismatched / (reference.width * reference.height);
    const diffName = `scene-${String(scene.index).padStart(2, "0")}-diff.png`;
    const diffBytes = PNG.sync.write(diff);
    await writeFile(path.join(outputRoot, diffName), diffBytes);
    digestArtifact(diffName, diffBytes);
    visualResults.push({ index: scene.index, status: ratio <= mismatchLimit ? "pass" : "fail", ratio, limit: mismatchLimit });
  }
  return visualResults;
}
