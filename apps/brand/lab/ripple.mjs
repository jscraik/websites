// Draws the ripple behind the opening words: node apps/brand/lab/ripple.mjs
// Same marks, light and colours as the covers, on a clear background so one file works in both themes.
import { readFileSync } from "node:fs";
import { chromium } from "playwright";
import sharp from "sharp";
import { launchPatchedChrome } from "../../../scripts/lib/patched-chrome.mjs";
import { readDesign } from "../../../packages/brand-kit/scripts/theme.mjs";

const assets = new URL("../../../packages/brand-kit/assets/", import.meta.url);
const { colors } = readDesign();
const ripple = { w: 1200, h: 720, cell: 12, cx: 960, cy: 560, fade: 1150 };

function draw({ w, h, cell, cx, cy, fade }, C) {
  const canvas = document.createElement("canvas"), x = canvas.getContext("2d"), cw = cell * 0.6;
  canvas.width = w * 2; canvas.height = h * 2; x.scale(2, 2);
  const SX = 4, SY = 6, cols = Math.ceil(w / cw), rows = Math.ceil(h / cell), BW = cols * SX, BH = rows * SY;
  const Z = new Float32Array(BW * BH).fill(-1e9), L = new Float32Array(BW * BH), K = new Uint8Array(BW * BH), sx = cw / SX, sy = cell / SY;
  const dot = (px, py, z, l, k) => { for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const u = Math.round(px / sx) + a, v = Math.round(py / sy) + b; if (u < 0 || v < 0 || u >= BW || v >= BH) continue; const n = v * BW + u; if (z > Z[n]) { Z[n] = z; L[n] = l; K[n] = k; } } };
  const lit = (nx, ny, nz) => { const d = Math.max(0, (nx * -0.45 + ny * -0.62 + nz * 0.64) / 0.998); return 0.12 + 0.74 * d + 0.22 * d ** 12; };
  const ball = (cx, cy, r, z = 0) => { for (let a = 0; a < Math.PI / 2; a += 0.012) for (let b = 0; b < 6.284; b += 0.012) { const n = [Math.sin(a) * Math.cos(b), Math.sin(a) * Math.sin(b), Math.cos(a)]; dot(cx + r * n[0], cy + r * n[1], z + r * n[2], 0.45 + 0.6 * lit(...n), 1); } };
  // Water seen from a low angle: height rises and falls with distance, and the slope decides the light.
  const flat = 0.5, size = 13, away = (a, b) => Math.hypot(a - cx, (b - cy) / flat);
  const height = (a, b) => { const d = away(a, b); return Math.cos(d / size) * Math.max(0, 1 - d / fade) ** 0.8 * Math.min(1, d / 40); };
  for (let j = 0; j < BH; j++) for (let i = 0; i < BW; i++) {
    const a = i * sx, b = j * sy, near = 1 - away(a, b) / fade;
    if (near <= 0) continue;
    const slope = (height(a - 3, b) - height(a + 3, b)) * 0.45 + (height(a, b - 2) - height(a, b + 2)) * 0.75;
    dot(a, b, -1e3, Math.max(0, height(a, b) * 0.85 + slope * 0.7 + 0.14 * near) * Math.min(1, near * 2), 0);
  }
  ball(cx, cy - 12, 38);
  const marks = [..." .:-=+*#%@"];
  x.font = `600 ${cell}px GM`; x.textAlign = "center"; x.textBaseline = "middle";
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    let sum = 0, warm = 0; for (let j = 0; j < SY; j++) for (let i = 0; i < SX; i++) { const n = (r * SY + j) * BW + c * SX + i; sum += L[n]; warm += K[n]; }
    const mark = marks[Math.min(9, Math.floor(Math.min(1, sum / 24) ** 0.9 * 10))]; if (mark === " ") continue;
    x.fillStyle = warm > 11 ? C["ai-orange"] : C.blue; x.fillText(mark, c * cw + cw / 2, r * cell + cell / 2);
  }
  return canvas.toDataURL();
}

const browser = await launchPatchedChrome(chromium), page = await browser.newPage();
const font = readFileSync(new URL("geist-mono-variable.woff2", assets)).toString("base64");
await page.setContent(`<style>@font-face{font-family:GM;src:url(data:font/woff2;base64,${font});font-weight:100 900}</style>`);
await page.evaluate(() => document.fonts.load("600 40px GM"));
const url = await page.evaluate(`(${draw})(${JSON.stringify(ripple)}, ${JSON.stringify(colors)})`);
const { size } = await sharp(Buffer.from(url.split(",")[1], "base64")).png({ palette: true, colours: 32, compressionLevel: 9 }).toFile(new URL("ripple.png", assets).pathname);
console.log(`ripple.png, ${Math.round(size / 1024)} KB`);
await browser.close();
