import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";
import { maskPixelRegions } from "../jose-parity-measurements.mjs";

/** @param {{x:number, y:number, width:number, height:number}[]} identityRegions */
export async function writeDiff(outputRoot, referencePath, candidatePath, relativePath, identityRegions = []) {
  const reference = PNG.sync.read(await readFile(referencePath));
  const candidate = PNG.sync.read(await readFile(candidatePath));
  if (reference.width !== candidate.width || reference.height !== candidate.height) {
    return undefined;
  }

  maskPixelRegions(reference.data, reference.width, reference.height, identityRegions);
  maskPixelRegions(candidate.data, candidate.width, candidate.height, identityRegions);

  const diff = new PNG({ width: reference.width, height: reference.height });
  const mismatches = pixelmatch(reference.data, candidate.data, diff.data, reference.width, reference.height, {
    threshold: 0.1,
  });
  const metrics = {
    mismatches,
    ratio: mismatches / (reference.width * reference.height),
    width: reference.width,
    height: reference.height,
    maskedIdentityRegions: identityRegions.length,
  };

  const filePath = path.join(outputRoot, relativePath);
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, PNG.sync.write(diff));
  return { filePath, relativePath, metrics };
}

export async function writeContactSheet(outputRoot, rows) {
  const filePath = path.join(outputRoot, "compare.html");
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(
    filePath,
    [
      "<!doctype html>",
      "<html lang=\"en\">",
      "  <head>",
      "    <meta charset=\"utf-8\" />",
      "    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\" />",
      "    <title>Jose / Jamie CDP screenshot comparison</title>",
      "    <style>",
      "      body { margin: 0; padding: 32px; font-family: ui-sans-serif, system-ui, sans-serif; background: #f4f3ed; color: #20231f; }",
      "      h1 { margin: 0 0 24px; font-size: 28px; }",
      "      section { margin-bottom: 48px; }",
      "      h2 { font-size: 16px; text-transform: uppercase; letter-spacing: .08em; }",
      "      .grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; align-items: start; }",
      "      figure { margin: 0; }",
      "      figcaption { margin-bottom: 8px; font-size: 12px; font-weight: 700; text-transform: uppercase; color: #656960; }",
      "      img { width: 100%; height: auto; border: 1px solid rgba(0, 0, 0, .12); border-radius: 8px; background: white; }",
      "    </style>",
      "  </head>",
      "  <body>",
      "    <h1>Jose / Jamie CDP screenshot comparison</h1>",
      rows.join("\n"),
      "  </body>",
      "</html>",
      "",
    ].join("\n")
  );
}

export function renderRow(name, reference, candidate, diff) {
  return [
    "<section>",
    "  <h2>" + name + "</h2>",
    "  <div class=\"grid\">",
    "    <figure><figcaption>Jose reference</figcaption><img src=\"" + reference + "\" alt=\"" + name + " Jose reference\" /></figure>",
    "    <figure><figcaption>Jamie prototype</figcaption><img src=\"" + candidate + "\" alt=\"" + name + " Jamie prototype\" /></figure>",
    "    <figure><figcaption>Pixel diff</figcaption>" +
      (diff ? "<img src=\"" + diff + "\" alt=\"" + name + " pixel diff\" />" : "<p>Different image dimensions; diff skipped.</p>") +
      "</figure>",
    "  </div>",
    "</section>",
  ].join("\n");
}
