// Draws the pictures that open Messaging, Motion and Handover: node apps/brand/lab/openings.mjs
// Same marks and size as the ripple, one or two colours each, on a clear background.
import { readFileSync } from "node:fs";
import { chromium } from "playwright";
import sharp from "sharp";
import { launchPatchedChrome } from "../../../scripts/lib/patched-chrome.mjs";
import { readDesign } from "../../../packages/brand-kit/scripts/theme.mjs";

const assets = new URL("../../../packages/brand-kit/assets/", import.meta.url);
const { colors } = readDesign();
const cell = 12;

// Each picture is painted in greys first: the lighter the grey, the heavier the mark.
const pictures = {
  messaging: { w: 576, h: 432, paint(x, w, h, light) {
    x.fillStyle = light(w, h, 90);
    x.font = "600 540px G"; x.textAlign = "center";
    x.fillText("AI", w / 2, h / 2 + 194);
  }, ink: (C) => C["ai-orange"] },
  handover: { w: 576, h: 432, paint(x, w, h, light) {
    x.strokeStyle = light(w, h, 70); x.lineWidth = 92;
    x.beginPath(); x.moveTo(58, 220); x.lineTo(212, 360); x.lineTo(516, 46); x.stroke();
  }, ink: (C) => C.ink },
  // One ball, drawn at equal moments. The gaps close as it slows, which is what ease-out means.
  motion: { w: 1248, h: 216, paint(x, w, h) {
    for (let i = 0; i < 9; i++) {
      const at = 108 + (1 - (1 - i / 8) ** 2.4) * (w - 216), strength = i === 8 ? 1 : 0.3 + (i / 8) ** 2 * 0.36;
      const grey = (value) => `rgb(${Array(3).fill(Math.round(value * strength))})`;
      const shade = x.createRadialGradient(at - 34, 74, 4, at, 108, 104);
      shade.addColorStop(0, grey(255)); shade.addColorStop(1, grey(78));
      x.fillStyle = shade; x.beginPath(); x.arc(at, 108, 100, 0, 7); x.fill();
    }
  }, ink: (C, a, b, w) => (Math.hypot(a - (w - 108), b - 108) < 102 ? C["ai-orange"] : C.blue) },
};

function draw({ w, h, cell, paint, ink }, C) {
  const source = document.createElement("canvas"); source.width = w; source.height = h;
  const s = source.getContext("2d", { willReadFrequently: true });
  s.fillStyle = "rgb(0,0,0)"; s.fillRect(0, 0, w, h);
  const light = (w, h, low) => { const g = s.createRadialGradient(w * 0.3, h * 0.15, 10, w * 0.45, h * 0.5, w * 0.65); g.addColorStop(0, "white"); g.addColorStop(1, `rgb(${low},${low},${low})`); return g; };
  paint(s, w, h, light);
  const { data } = s.getImageData(0, 0, w, h);
  const canvas = document.createElement("canvas"), x = canvas.getContext("2d"), cw = cell * 0.6;
  canvas.width = w * 2; canvas.height = h * 2; x.scale(2, 2);
  x.font = `600 ${cell}px GM`; x.textAlign = "center"; x.textBaseline = "middle";
  const marks = [..." .:-=+*#%@"];
  for (let r = 0; r * cell < h; r++) for (let c = 0; c * cw < w; c++) {
    let sum = 0, count = 0;
    for (let b = r * cell; b < Math.min(h, (r + 1) * cell); b++) for (let a = Math.round(c * cw); a < Math.min(w, Math.round((c + 1) * cw)); a++) { sum += data[(b * w + a) * 4]; count++; }
    const mark = marks[Math.min(9, Math.ceil((sum / count / 255) * 9.2))];
    if (mark === " ") continue;
    const at = [c * cw + cw / 2, r * cell + cell / 2];
    x.fillStyle = ink(C, ...at, w); x.fillText(mark, ...at);
  }
  return canvas.toDataURL();
}

const browser = await launchPatchedChrome(chromium), page = await browser.newPage();
const font = (name, file) => `@font-face{font-family:${name};src:url(data:font/woff2;base64,${readFileSync(new URL(file, assets)).toString("base64")});font-weight:100 900}`;
await page.setContent(`<style>${font("GM", "geist-mono-variable.woff2")}${font("G", "geist-variable.woff2")}</style>`);
await page.evaluate(() => Promise.all(["600 40px GM", "600 40px G"].map((face) => document.fonts.load(face))));
for (const [name, { w, h, paint, ink }] of Object.entries(pictures)) {
  const method = paint.toString().replace(/^paint/, "function");
  const url = await page.evaluate(`(${draw})({ w: ${w}, h: ${h}, cell: ${cell}, paint: ${method}, ink: ${ink} }, ${JSON.stringify(colors)})`);
  const { size } = await sharp(Buffer.from(url.split(",")[1], "base64")).png({ palette: true, colours: 32, compressionLevel: 9 }).toFile(new URL(`opening-${name}.png`, assets).pathname);
  console.log(`opening-${name}.png, ${Math.round(size / 1024)} KB`);
}
await browser.close();
