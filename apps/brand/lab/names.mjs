// Draws the two names in printed dots for the site footers, a wide and a narrow version of each: node apps/brand/lab/names.mjs
// The letters come from the kit's own font files. In brAInwav, the AI is always orange.
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";
import { launchPatchedChrome } from "../../../scripts/lib/patched-chrome.mjs";
import { readDesign } from "../../../packages/brand-kit/scripts/theme.mjs";

const assets = new URL("../../../packages/brand-kit/assets/", import.meta.url);
const { colors } = readDesign();
const jamie = { font: "500 *px N", gap: 0.86 }, brainwav = { font: "600 *px G", gap: 1, lines: [["br", "AI", "nwav"]] };
const names = {
  "name-jamie": { ...jamie, lines: [["Jamie Scott Craik"]], width: 1152, cell: 6 },
  "name-jamie-narrow": { ...jamie, lines: [["Jamie"], ["Scott"], ["Craik"]], width: 342, cell: 3.6 },
  "name-brainwav": { ...brainwav, width: 1152, cell: 8 },
  "name-brainwav-narrow": { ...brainwav, width: 342, cell: 3.6 },
};

// How much of each cell the letters cover, from 0 to 1, and whether the cell is in the AI. Drawn four times larger, so small dots stay accurate.
function cover({ font, gap, lines, width, cell }) {
  const zoom = 4, canvas = document.createElement("canvas"), c = canvas.getContext("2d", { willReadFrequently: true });
  c.font = font.replaceAll("*", 100);
  const size = (98 * width * zoom) / Math.max(...lines.map((line) => c.measureText(line.join("")).width));
  canvas.width = width * zoom; canvas.height = Math.ceil(size * gap * (lines.length + 0.4));
  c.font = font.replaceAll("*", size);
  lines.forEach((line, row) => { let x = 0; for (const text of line) { c.fillStyle = text === "AI" ? "#f00" : "#00f"; c.fillText(text, x, size * (0.86 + row * gap)); x += c.measureText(text).width; } });
  const { data } = c.getImageData(0, 0, canvas.width, canvas.height), step = cell * zoom, found = [];
  for (let b = 0; b + step <= canvas.height; b += step) for (let a = 0; a + step <= canvas.width; a += step) {
    let sum = 0, red = 0, all = 0;
    for (let j = Math.round(b); j < b + step; j++) for (let i = Math.round(a); i < a + step; i++) { const at = (j * canvas.width + i) * 4; all++; sum += data[at + 3]; if (data[at] > 128) red++; }
    if (sum / 255 / all > 0.12) found.push([(a + step / 2) / zoom, (b + step / 2) / zoom, sum / 255 / all, red * 2 > sum / 255]);
  }
  return found;
}

const browser = await launchPatchedChrome(chromium), page = await browser.newPage();
const face = (name, file) => `@font-face{font-family:${name};src:url(data:font/woff2;base64,${readFileSync(new URL(file, assets)).toString("base64")});font-weight:100 900}`;
await page.setContent(`<style>${face("N", "newsreader-variable.woff2")}${face("G", "geist-variable.woff2")}</style>`);
await page.evaluate(() => Promise.all(["500 40px N", "600 40px G"].map((font) => document.fonts.load(font))));
for (const [name, options] of Object.entries(names)) {
  const dots = await page.evaluate(`(${cover})(${JSON.stringify(options)})`), { cell } = options, groups = {};
  // Each dot is a zero-length line with a round end. Six sizes are enough, and keep the file small.
  for (const [x, y, part, ai] of dots) (groups[`${ai ? colors["ai-orange"] : colors.paper} ${+(cell * 0.92 * Math.sqrt(Math.ceil(part * 6) / 6)).toFixed(2)}`] ??= []).push(`M${+x.toFixed(1)} ${+y.toFixed(1)}h0`);
  const edge = (at, pick) => pick(...dots.map((dot) => dot[at])), half = cell / 2;
  const box = [edge(0, Math.min) - half, edge(1, Math.min) - half, edge(0, Math.max) - edge(0, Math.min) + cell, edge(1, Math.max) - edge(1, Math.min) + cell].map((value) => +value.toFixed(1));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.join(" ")}" width="${box[2]}" height="${box[3]}" stroke-linecap="round">${Object.entries(groups).map(([key, path]) => { const [color, wide] = key.split(" "); return `<path stroke="${color}" stroke-width="${wide}" d="${path.join("")}"/>`; }).join("")}</svg>\n`;
  writeFileSync(new URL(`${name}.svg`, assets), svg);
  console.log(name, box[2], box[3], dots.length, `${Math.round(svg.length / 1024)} KB`);
}
await browser.close();
