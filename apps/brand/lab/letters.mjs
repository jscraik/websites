// Draws the dot lettering that opens Type and imagery: node apps/brand/lab/letters.mjs
// The shapes come from the kit's own font files: a Newsreader capital in solid dots, a Geist small letter in printed dots.
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";
import { launchPatchedChrome } from "../../../scripts/lib/patched-chrome.mjs";
import { readDesign } from "../../../packages/brand-kit/scripts/theme.mjs";

const assets = new URL("../../../packages/brand-kit/assets/", import.meta.url);
const { colors } = readDesign();
const size = 1200;

// How much of each cell the letter covers, from 0 to 1.
function cover({ letter, font, x, y, cell, size }) {
  const canvas = document.createElement("canvas"); canvas.width = canvas.height = size;
  const c = canvas.getContext("2d", { willReadFrequently: true });
  c.font = font; c.fillText(letter, x, y);
  const { data } = c.getImageData(0, 0, size, size), found = [];
  for (let b = 0; b + cell <= size; b += cell) for (let a = 0; a + cell <= size; a += cell) {
    let sum = 0;
    for (let j = b; j < b + cell; j += 2) for (let i = a; i < a + cell; i += 2) sum += data[(j * size + i) * 4 + 3];
    const part = sum / 255 / (cell / 2) ** 2;
    if (part > 0.02) found.push([a + cell / 2, b + cell / 2, part]);
  }
  return found;
}

const browser = await launchPatchedChrome(chromium), page = await browser.newPage();
const face = (name, file) => `@font-face{font-family:${name};src:url(data:font/woff2;base64,${readFileSync(new URL(file, assets)).toString("base64")});font-weight:100 900}`;
await page.setContent(`<style>${face("N", "newsreader-variable.woff2")}${face("G", "geist-variable.woff2")}</style>`);
await page.evaluate(() => Promise.all(["700 40px N", "600 40px G"].map((font) => document.fonts.load(font))));
const read = (options) => page.evaluate(`(${cover})(${JSON.stringify({ ...options, size })})`);
const big = await read({ letter: "A", font: "700 860px N", x: -8, y: 760, cell: 24 });
const small = await read({ letter: "a", font: "600 760px G", x: 706, y: 760, cell: 10 });
await browser.close();

const n = (value) => String(+value.toFixed(1));
const dot = (x, y, r) => `M${n(x - r)} ${n(y)}a${n(r)} ${n(r)} 0 1 0 ${n(r * 2)} 0a${n(r)} ${n(r)} 0 1 0-${n(r * 2)} 0`;
const solid = big.filter(([, , part]) => part > 0.42).map(([x, y]) => dot(x, y, 11.2)).join("");
// Lighter at the top left and heavier at the bottom right, like the ring that opens Colour.
const printed = small.filter(([, , part]) => part > 0.4).map(([x, y]) => dot(x, y, 2.4 + Math.min(1, Math.max(0, (x - 706 + (y - 330)) / 820)) * 3.4)).join("");
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 40 1120 740" width="1120" height="740"><path fill="${colors.ink}" d="${solid}"/><path fill="${colors.paper}" d="${printed}"/></svg>\n`;
writeFileSync(new URL("opening-type.svg", assets), svg);
console.log(`opening-type.svg, ${Math.round(svg.length / 1024)} KB`);
