// Draws the picture that opens Voice: node apps/brand/lab/words.mjs
// A head in profile, speaking. Every block holds a word from the chapter's own “Prefer” list. It is nobody in particular.
import { readFileSync } from "node:fs";
import { chromium } from "playwright";
import sharp from "sharp";
import { launchPatchedChrome } from "../../../scripts/lib/patched-chrome.mjs";
import { readDesign } from "../../../packages/brand-kit/scripts/theme.mjs";

const kit = new URL("../../../packages/brand-kit/", import.meta.url), assets = new URL("assets/", kit);
const { colors } = readDesign();
const words = readFileSync(new URL("BRAND-GUIDE.md", kit), "utf8").match(/\*\*Prefer\*\*\s+(.+)\./)[1].split(", ");

function draw({ words, C, w, h, row }) {
  let seed = 7;
  const random = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const shape = (paint) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d", { willReadFrequently: true }); paint(x); const d = x.getImageData(0, 0, w, h).data; return (a, b) => a >= 0 && b >= 0 && a < w && b < h && d[((b | 0) * w + (a | 0)) * 4 + 3] > 127; };
  const head = shape((x) => x.fill(new Path2D("M400 40C560 32 672 118 694 246C700 290 688 320 700 350C716 398 752 440 780 484C788 504 766 514 736 518C730 530 742 544 758 558C764 574 744 582 706 590C738 604 750 620 740 636C726 650 728 664 738 688C744 738 700 770 636 768C578 766 548 786 544 832C542 884 590 926 720 960L20 960C110 900 196 860 212 780C220 700 128 620 108 440C88 214 222 50 400 40Z")));
  // Hair falls from the brow, round the ear, to the back of the neck.
  const hair = shape((x) => x.fill(new Path2D("M400 0C600 0 700 110 708 214C640 226 580 208 540 262C512 300 520 372 486 414C452 430 440 520 446 566C400 640 330 690 300 800L100 800L60 300Z")));
  const lit = shape((x) => { x.fill(new Path2D("M600 250C660 236 700 262 700 330L786 490L740 520L690 500C660 470 640 420 652 380C640 340 590 320 600 250Z")); x.beginPath(); x.ellipse(620, 506, 62, 40, -0.4, 0, 7); x.fill(); x.fill(new Path2D("M676 660L750 640L744 720C720 760 660 752 650 720Z")); x.beginPath(); x.ellipse(428, 500, 34, 56, 0.2, 0, 7); x.fill(); });
  const dark = shape((x) => { x.beginPath(); x.ellipse(640, 366, 44, 18, 0.1, 0, 7); x.fill(); x.fill(new Path2D("M620 330C650 312 690 318 700 336L696 350C670 336 640 340 622 348Z")); x.fill(new Path2D("M640 584L712 582L712 602L650 604Z")); x.fill(new Path2D("M440 660C500 740 580 768 640 768C560 772 540 800 542 850L400 850C420 780 430 720 440 660Z")); });
  const speech = shape((x) => { x.beginPath(); x.moveTo(790, 574); x.lineTo(w, 440); x.lineTo(w, 716); x.lineTo(790, 604); x.fill(); });
  const canvas = document.createElement("canvas"), x = canvas.getContext("2d");
  canvas.width = w * 1.5; canvas.height = h * 1.5; x.scale(1.5, 1.5);
  x.font = `600 ${row * 0.68}px GM`; x.textBaseline = "middle"; x.textAlign = "center";
  const block = (a, b, width, word, field, ink) => { x.fillStyle = field; x.fillRect(a, b, width - 0.5, row - 0.5); x.fillStyle = ink; x.fillText(word, a + width / 2, b + row / 2 + 0.5); };
  const wide = (word) => x.measureText(word).width + 12;
  const next = () => words[Math.floor(random() * words.length)].toUpperCase();
  const fill = (from, to, y, colour, gaps) => {
    let a = from;
    const shortest = Math.min(...words.map((word) => wide(word.toUpperCase())));
    while (to - a >= Math.min(shortest, 24)) {
      let word = next(), width = wide(word);
      if (width > to - a) { word = words.map((v) => v.toUpperCase()).filter((v) => wide(v) <= to - a).sort((p, q) => q.length - p.length)[0]; width = to - a; if (!word) return; }
      else if (to - a - width < shortest) width = to - a;
      if (!gaps || random() > gaps) block(a, y, width, word, ...colour(a + width / 2, y + row / 2));
      a += width;
    }
  };
  const shade = (a, b) => {
    const n = random();
    if (dark(a, b)) return [C.ink, C.paper];
    if (lit(a, b)) return n < 0.86 ? [C.paper, C.ink] : [C.blue, C.ink];
    if (hair(a, b)) return n < 0.9 ? [C.ink, C["gray-900"]] : [C.blue, C.ink];
    if (b > 850) return n < 0.86 ? [C.ink, C["gray-900"]] : [C.blue, C.ink];
    return n < 0.92 ? [C.blue, C.ink] : [C.paper, C.ink];
  };
  for (let y = 0; y + row <= h; y += row) {
    const runs = (inside) => { const found = []; let from = -1; for (let a = 0; a <= w; a += 4) { const on = a < w && inside(a, y + row / 2); if (on && from < 0) from = a; if (!on && from >= 0) { found.push([from, a]); from = -1; } } return found; };
    // A run is cut where light meets dark, so an eye or a lip keeps its edge.
    for (const [from, to] of runs(head)) {
      let start = from, kind = dark(from, y + row / 2);
      for (let a = from; a <= to; a += 4) { const now = a < to ? dark(a, y + row / 2) : !kind; if (now !== kind) { fill(start, a, y, shade); start = a; kind = now; } }
    }
    for (const [from, to] of runs(speech)) fill(from, to, y, () => [C["ai-orange"], C.ink], (from - 700) / 900 + 0.12);
  }
  return canvas.toDataURL();
}

const browser = await launchPatchedChrome(chromium), page = await browser.newPage();
await page.setContent(`<style>@font-face{font-family:GM;src:url(data:font/woff2;base64,${readFileSync(new URL("geist-mono-variable.woff2", assets)).toString("base64")});font-weight:100 900}</style>`);
await page.evaluate(() => document.fonts.load("600 20px GM"));
const C = { ...colors, "gray-900": readDesign().scales.gray[900] };
const url = await page.evaluate(`(${draw})(${JSON.stringify({ words, C, w: 1152, h: 960, row: 16 })})`);
await browser.close();
const { size } = await sharp(Buffer.from(url.split(",")[1], "base64")).webp({ lossless: true, effort: 6 }).toFile(new URL("opening-voice.webp", assets).pathname);
console.log(`opening-voice.webp, ${Math.round(size / 1024)} KB`);
