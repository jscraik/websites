// Makes the pictures behind the cube that opens Voice: the colour of each small tile, the five other styles, and a still of the whole cube.
// Run node apps/brand/lab/portrait.mjs /path/to/photo
// The photo stays out of the repository. The outlines below were traced from that one photo, so a new photo needs new ones.
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { chromium } from "playwright";
import sharp from "sharp";
import { launchPatchedChrome } from "../../../scripts/lib/patched-chrome.mjs";
import { readDesign } from "../../../packages/brand-kit/scripts/theme.mjs";

const photo = process.argv[2];
if (!photo) throw new Error("Say which photo to draw: node apps/brand/lab/portrait.mjs /path/to/photo");
const N = 1254, { colors, scales } = readDesign();
const grey = `data:image/png;base64,${(await sharp(photo).resize(N, N).greyscale().png().toBuffer()).toString("base64")}`;

async function draw({ grey, N, C, S, words }) {
  const image = new Image();
  image.src = grey;
  await image.decode();
  const pixels = (paint) => { const c = document.createElement("canvas"); c.width = c.height = N; const x = c.getContext("2d"); paint(x); return x.getImageData(0, 0, N, N).data; };
  const shape = (path) => { const d = pixels((x) => x.fill(new Path2D(path))); return (i) => d[i * 4 + 3] > 127; };
  const person = shape("M400 165L440 115L520 82L610 73L700 88L770 128L815 190L835 270L852 385L846 435L840 490L832 545L802 628L762 692L728 752L800 768L845 810L853 870L930 930L990 1010L1060 1090L1150 1140L1254 1200L1254 1254L0 1254L0 850L100 790L175 745L185 710L270 700L300 650L345 615L365 600L340 560L320 500L313 440L325 412L358 405L340 365L355 300L370 230Z");
  const lens = shape("M400 354L470 353L560 368L588 385L581 430L556 474L526 478L440 465L407 445L397 400ZM650 390L720 383L800 394L826 408L816 468L796 496L750 500L690 490L664 470L650 430Z");
  const face = shape("M385 330L460 285L600 262L740 290L845 390L850 480L835 545L802 628L776 690L735 750L690 830L600 940L520 900L440 790L380 690L345 610L313 500L313 410L360 405Z");
  const cap = shape("M320 390L330 200L520 50L700 50L860 200L870 420L845 392L740 290L600 262L460 285L385 330L360 405Z");
  const LENS = 0, FACE = 1, CAP = 2, CLOTHES = 3, NONE = 9;
  const source = pixels((x) => x.drawImage(image, 0, 0)), light = new Float32Array(N * N), part = new Uint8Array(N * N);
  for (let i = 0; i < N * N; i++) { light[i] = source[i * 4]; part[i] = !person(i) ? NONE : lens(i) ? LENS : cap(i) ? CAP : face(i) || i < 600 * N ? FACE : CLOTHES; }
  const blur = (from, n) => {
    const w = N + 1, sum = new Float64Array(w * w), to = new Float32Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 0, s = 0; x < N; x++) { s += from[y * N + x]; sum[(y + 1) * w + x + 1] = sum[y * w + x + 1] + s; }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = Math.max(0, x - n), b = Math.min(N, x + n + 1), c = Math.max(0, y - n), d = Math.min(N, y + n + 1); to[y * N + x] = (sum[d * w + b] - sum[c * w + b] - sum[d * w + a] + sum[c * w + a]) / ((b - a) * (d - c)); }
    return to;
  };
  // Lift the small details, then stretch light and shade inside each part, so the beard and the cap both keep theirs.
  const soft = blur(blur(light, 26), 26), lift = { [LENS]: 1.5, [FACE]: 1.1 };
  for (let i = 0; i < N * N; i++) light[i] += (light[i] - soft[i]) * (lift[part[i]] ?? 0.5);
  for (const kind of [LENS, FACE, CAP, CLOTHES]) {
    const values = [];
    for (let i = 0; i < N * N; i += 7) if (part[i] === kind) values.push(light[i]);
    values.sort((a, b) => a - b);
    const low = values[Math.floor(values.length * 0.03)], high = values[Math.floor(values.length * 0.97)];
    for (let i = 0; i < N * N; i++) if (part[i] === kind) light[i] = Math.max(0, Math.min(1, (light[i] - low) / (high - low)));
  }
  // The crop puts the eyes, nose and mouth in the middle square of the cube, so no gap crosses them.
  const n = 81, crop = { x: -65, y: -95, size: 1330 };
  // What one patch of the photo holds: which part, how light it is, and how much of it is lens.
  const look = (x0, y0, w, h = w) => {
    const seen = [0, 0, 0, 0, 0], sums = [0, 0, 0, 0, 0];
    let all = 0;
    for (let v = Math.floor(y0); v < y0 + h; v++) for (let u = Math.floor(x0); u < x0 + w; u++) {
      const inside = u >= 0 && v >= 0 && u < N && v < N, i = v * N + u, kind = !inside || part[i] === NONE ? 4 : part[i];
      seen[kind]++; sums[kind] += inside ? light[i] : 0; all++;
    }
    const kind = seen[LENS] / all > 0.6 ? LENS : [4, FACE, CAP, CLOTHES].reduce((best, k) => (seen[k] > seen[best] ? k : best));
    // A patch half on a lens is where the frame runs, so it stays dark and the glasses keep their edge.
    return { kind, value: kind !== LENS && seen[LENS] / all > 0.12 ? 0 : seen[kind] ? sums[kind] / seen[kind] : 0, ring: ring(x0 + w / 2, y0 + h / 2) };
  };
  // The brand ripple, starting clear of the head. It is the same on every side.
  const ring = (u, v) => { const far = Math.hypot(u - 600, v - 430); return far < 385 ? 0 : Math.max(0, Math.cos(((far - 420) / 132) * Math.PI * 2)); };
  const pick = (value, steps) => steps.find(([from]) => value >= from)[1];
  const greys = [[0.82, C.paper], [0.56, S.gray[900]], [0.36, S.gray[800]], [0.18, S.gray[700]], [-1, C.ink]];
  const blues = [[0.74, S.blue[1000]], [0.46, C.blue], [0.24, S.blue[700]], [-1, S.blue[400]]];
  const oranges = [[0.7, S.orange[1000]], [0.26, C["ai-orange"]], [-1, S.orange[700]]];
  const solid = ({ kind, value, ring }) => (kind === 4 ? pick(ring, [[0.6, S.blue[700]], [0.1, S.blue[400]], [-1, C.ink]]) : pick(value, kind === LENS ? oranges : kind === CLOTHES ? blues : greys));
  const front = (col, row) => solid(look(crop.x + (col * crop.size) / n, crop.y + (row * crop.size) / n, crop.size / n));

  // The other five sides. Each is one square picture; the cube cuts it into nine.
  const side = 1026, unit = crop.size / side;
  const sheet = document.createElement("canvas"), s = sheet.getContext("2d", { willReadFrequently: true });
  sheet.width = side; sheet.height = side * 5;
  const page = (index, field, paint) => { s.save(); s.translate(0, index * side); s.beginPath(); s.rect(0, 0, side, side); s.clip(); s.fillStyle = field; s.fillRect(0, 0, side, side); paint(); s.restore(); };
  const spot = (a, b, w, h) => look(crop.x + a * unit, crop.y + b * unit, w * unit, h * unit);
  // The cap is always read in larger patches, so its wording stays private in the finer styles.
  const at = (a, b, w, h) => { const seen = spot(a, b, w, h), wide = seen.kind === CAP && spot(a + w / 2 - 14, b + h / 2 - 14, 28, 28); return wide?.kind === CAP ? { ...seen, value: wide.value } : seen; };
  const disc = (a, b, radius, colour) => { if (radius < 0.5) return; s.fillStyle = colour; s.beginPath(); s.arc(a, b, radius, 0, 7); s.fill(); };
  // ASCII on Blue: dense characters make the shadows, as ink does.
  page(0, C.blue, () => {
    const w = 9.5, h = 15, ramp = " .:-=+*#%@";
    s.font = "700 16px GM"; s.textAlign = "center"; s.textBaseline = "middle";
    for (let b = 0; b < side; b += h) for (let a = 0; a < side; a += w) {
      const { kind, value, ring } = at(a, b, w, h), dark = kind === 4 ? ring * 0.38 : kind === LENS ? 0.95 : 1 - value * 0.93;
      if (kind === LENS) { s.fillStyle = C["ai-orange"]; s.fillRect(a, b, w + 0.5, h + 0.5); }
      else if (kind !== 4 && kind !== CLOTHES && value > 0.45) { s.fillStyle = C.paper; s.globalAlpha = Math.min(1, (value - 0.45) * 2.4); s.fillRect(a, b, w + 0.5, h + 0.5); s.globalAlpha = 1; }
      s.fillStyle = C.ink; s.fillText(kind === LENS ? ramp[Math.round((1 - value) * 7)] : ramp[Math.min(9, Math.floor(dark * 10))], a + w / 2, b + h / 2);
    }
  });
  // Printed dots on Paper: darker is bigger.
  page(1, C.paper, () => {
    const d = 11.4;
    for (let row = 0, b = d / 2; b < side + d; b += d * 0.87, row++) for (let a = row % 2 ? d : d / 2; a < side + d; a += d) {
      const { kind, value, ring } = at(a - d / 2, b - d / 2, d, d);
      disc(a, b, d * (kind === 4 ? ring * 0.34 : kind === LENS ? 0.4 + value * 0.2 : Math.sqrt(1 - value) * 0.6), kind === LENS ? C["ai-orange"] : kind === CLOTHES || kind === 4 ? C.blue : C.ink);
    }
  });
  // Blocks that each hold a word from the Voice chapter's “Prefer” list.
  page(2, C.slate, () => {
    const h = 15;
    let seed = 7;
    const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    s.font = "700 11px GM"; s.textAlign = "center"; s.textBaseline = "middle";
    for (let b = 0; b < side; b += h) for (let a = 0; a < side;) {
      const first = at(a, b, 8, h), colour = solid(first);
      if (first.kind === 4 && first.ring < 0.1) { a += 8; continue; }
      const word = words[Math.floor(random() * words.length)], full = s.measureText(word).width + 9;
      let end = a + 8;
      while (end < a + full && end < side && solid(at(end, b, 8, h)) === colour) end += 8;
      const width = end - a, room = Math.floor((width - 4) / 6.7);
      s.fillStyle = colour; s.fillRect(a, b, width - 1, h - 1);
      s.fillStyle = first.kind === LENS || first.value > 0.36 ? C.ink : S.gray[800];
      if (room > 0) s.fillText(width >= full ? word : word.slice(0, room), a + width / 2, b + h / 2 + 0.5);
      a = end;
    }
  });
  // Smooth colour for the glass side. The cube bends it as it turns.
  page(3, C.ink, () => {
    // Painted small, then enlarged and blurred once. Blurring every square on its own crashes the browser's graphics.
    const d = 6, count = side / d, little = document.createElement("canvas"), g = little.getContext("2d", { willReadFrequently: true });
    little.width = little.height = count;
    for (let row = 0; row < count; row++) for (let col = 0; col < count; col++) {
      const { kind, value, ring } = at(col * d, row * d, d, d);
      g.fillStyle = kind === LENS ? C["ai-orange"] : `color-mix(in oklab, ${value > 0.5 && kind !== 4 ? C.paper : C.blue} ${kind === 4 ? ring * 55 : value > 0.5 ? (value - 0.5) * 200 : value * 200}%, ${value > 0.5 && kind !== 4 ? C.blue : C.ink})`;
      g.fillRect(col, row, 1, 1);
    }
    s.filter = "blur(3px)"; s.drawImage(little, 0, 0, side, side); s.filter = "none";
  });
  // Solid dots, all one size, like a lit sign.
  page(4, C.ink, () => { const d = side / 54; for (let b = d / 2; b < side; b += d) for (let a = d / 2; a < side; a += d) disc(a, b, d * 0.43, solid(at(a - d / 2, b - d / 2, d, d))); });

  const canvas = document.createElement("canvas"), x = canvas.getContext("2d");
  canvas.width = canvas.height = n;
  for (let row = 0; row < n; row++) for (let col = 0; col < n; col++) { x.fillStyle = front(col, row); x.fillRect(col, row, 1, 1); }
  return { grid: canvas.toDataURL(), styles: sheet.toDataURL() };
}

const browser = await launchPatchedChrome(chromium), page = await browser.newPage();
const assets = new URL("../../../packages/brand-kit/assets/", import.meta.url).pathname;
const words = readFileSync(assets + "../BRAND-GUIDE.md", "utf8").match(/\*\*Prefer\*\*\s+(.+)\./)[1].split(", ").map((word) => word.toUpperCase());
await page.setContent(`<style>@font-face{font-family:GM;src:url(data:font/woff2;base64,${readFileSync(assets + "geist-mono-variable.woff2").toString("base64")});font-weight:100 900}</style>`);
await page.evaluate(() => document.fonts.load("700 16px GM"));
const { grid, styles } = await page.evaluate(`(${draw})(${JSON.stringify({ grey, N, C: colors, S: scales, words })})`);
// The still picture is the moving cube's own first frame, so the page can swap one for the other without a jump.
const code = stripTypeScriptTypes(readFileSync(new URL("../../../packages/brand-kit/cube.ts", import.meta.url), "utf8"));
await page.setContent(`<script type="module">${code}; window.ready = { makeCube, home };</script>`);
await page.waitForFunction("window.ready");
const still = await page.evaluate(async ({ grid, styles, hex }) => {
  const [picture, sheet] = await Promise.all([grid, styles].map(async (src) => { const image = new Image(); image.src = src; await image.decode(); return image; }));
  const canvas = document.createElement("canvas");
  canvas.width = 2960; canvas.height = 2800;
  window.ready.makeCube(canvas, picture, sheet, hex).draw(window.ready.home, [1, -1, 0.2]);
  return canvas.toDataURL();
}, { grid, styles, hex: colors.ink });
await browser.close();
const bytes = (url) => Buffer.from(url.split(",")[1], "base64");
const small = await sharp(bytes(grid)).png({ palette: true }).toFile(assets + "portrait-tiles.png");
const large = await sharp(bytes(still)).resize(1480).webp({ quality: 84, effort: 6 }).toFile(assets + "opening-voice.webp");
const sheet = await sharp(bytes(styles)).webp({ quality: 62, effort: 6 }).toFile(assets + "portrait-styles.webp");
// The home tile is small, so it gets a lighter copy.
const little = await sharp(bytes(styles)).resize(360).webp({ quality: 60, effort: 6 }).toFile(assets + "portrait-styles-small.webp");
console.log(`portrait-styles-small.webp ${Math.round(little.size / 1024)} KB, portrait-tiles.png ${small.size} bytes, portrait-styles.webp ${Math.round(sheet.size / 1024)} KB, opening-voice.webp ${Math.round(large.size / 1024)} KB`);
