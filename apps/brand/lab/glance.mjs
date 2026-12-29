// Draws the one picture an agent opens before designing. It shows every page of the guide, then the colours and rules. Run it again after changing the colours, fonts or pages:
//   node apps/brand/lab/glance.mjs
// It writes packages/brand-kit/taste/style-at-a-glance.png.
// The pages are photographs in lab/pages, one per page, taken in light mode with the Technology site at 1440 x 1080.
// When a page changes, save a new photograph over the old one first. It uses uv to unpack the kit's own font files, as subset-fonts.py does.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readDesign } from "../../../packages/brand-kit/scripts/theme.mjs";

const kit = new URL("../../../packages/brand-kit/", import.meta.url);
const asset = (name) => readFileSync(new URL(`assets/${name}`, kit));
const photograph = (name) => readFileSync(new URL(`pages/${name}.webp`, import.meta.url));
// Four across, beside and below the home page, then five across. The order keeps matching colours apart.
export const four = ["purpose", "positioning", "colour", "artwork", "voice", "type", "messaging", "digital", "handover", "print", "art-direction", "motion"];
export const five = ["spacing", "foundations", "accessibility", "components", "small-details"];
export const sitePages = () => readdirSync(new URL("../src/pages/", import.meta.url)).filter((name) => name.endsWith(".astro")).map((name) => name.slice(0, -6));
// Each weight the picture uses: [file, settings].
const fonts = {
  Heading: ["newsreader-variable.woff2", { wght: 650, opsz: 72 }],
  Editorial: ["newsreader-variable.woff2", { wght: 400, opsz: 72 }],
  Text: ["geist-variable.woff2", { wght: 400 }],
  Medium: ["geist-variable.woff2", { wght: 500 }],
};
export const picture = fileURLToPath(new URL("taste/style-at-a-glance.png", kit));
export const identity = "Jamie Scott Craik and brAInwav";
export const scope = "These rules apply to the current identity. Follow each client’s own brief.";

// A fingerprint of everything the picture is made from. It is saved inside the picture, so a test can tell when it is out of date.
export function fingerprint(design = readDesign()) {
  const hash = createHash("sha256").update(JSON.stringify([design.colors, design.brand, design.scales.gray, design.radius]));
  for (const name of new Set(Object.values(fonts).map(([file]) => file))) hash.update(asset(name));
  for (const name of ["index", ...four, ...five]) hash.update(photograph(name));
  return `brand-sources-${hash.update(readFileSync(fileURLToPath(import.meta.url))).digest("hex").slice(0, 16)}`;
}

export async function savedFingerprint() {
  const { default: sharp } = await import("sharp");
  return (await sharp(picture).metadata()).exif?.toString("latin1").match(/brand-sources-[0-9a-f]{16}/)?.[0];
}

// The picture library cannot read compressed fonts, so plain copies go in a temporary folder.
function unpackFonts(folder) {
  execFileSync("uv", ["run", "--no-project", "--with", "fonttools==4.69.1", "--with", "brotli", "python", "-c", `
import json, sys
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
assets, folder, fonts = sys.argv[1], sys.argv[2], json.loads(sys.argv[3])
for family, (file, settings) in fonts.items():
    font = instantiateVariableFont(TTFont(assets + file), settings)
    font["name"].names = [n for n in font["name"].names if n.nameID not in (16, 17, 21, 22, 25)]
    for name_id, value in ((1, family), (2, "Regular"), (4, family), (6, family)):
        font["name"].setName(value, name_id, 3, 1, 0x409)
    font["OS/2"].usWeightClass = 400
    font.flavor = None
    font.save(folder + "/" + family + ".ttf")
`, fileURLToPath(new URL("assets/", kit)), folder, JSON.stringify(fonts)], { stdio: ["ignore", "ignore", "inherit"] });
  writeFileSync(path.join(folder, "fonts.conf"), `<fontconfig><dir>${folder}</dir><cachedir>${folder}</cachedir></fontconfig>`);
  // Both are read when the picture library starts, so it is loaded after this.
  Object.assign(process.env, { FONTCONFIG_FILE: path.join(folder, "fonts.conf"), PANGOCAIRO_BACKEND: "fontconfig" });
}

async function draw(folder) {
  unpackFonts(folder);
  const { default: sharp } = await import("sharp");
  const design = readDesign(), { ink, paper, blue, "ai-orange": orange } = design.colors, dark = design.scales.gray[400];
  const width = 1540, large = { w: 385, h: 282 }, small = { w: 308, h: 225 };
  const colours = 4 * large.h + small.h, banner = colours + 150, rules = banner + 76, height = rules + 316;
  const blocks = [], words = [], pictures = [];

  // One line of words. Each run is [words, colour].
  const text = (x, y, size, runs, { font = "Text", tight = 0 } = {}) => words.push(`<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" letter-spacing="${tight * size}">${runs.map(([part, colour]) => `<tspan fill="${colour}">${part}</tspan>`).join("")}</text>`);
  const box = (list, x, y, w, h, fill, radius = 0) => list.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${fill}"/>`);

  // A photograph without the Contents rail. Only the home page keeps its header, since every page has the same one.
  const place = async (name, x, y, { w, h }, header = false) => {
    const page = sharp(photograph(name)), size = await page.metadata();
    const area = { left: Math.ceil(size.width * 0.04), top: header ? 0 : Math.ceil(size.height * 0.0615) };
    area.width = size.width - area.left;
    area.height = Math.min(size.height - area.top, Math.round(area.width * h / w));
    pictures.push({ input: await page.extract(area).resize(w, h, { position: "top" }).png().toBuffer(), left: x, top: y });
    box(words, x, y + h - 1, w, 1, ink);
    if (x) box(words, x, y, 1, h, ink);
  };
  await place("index", 0, 0, { w: 2 * large.w, h: 2 * large.h }, true);
  for (const [i, name] of four.entries()) {
    const [column, row] = i < 4 ? [2 + i % 2, Math.floor(i / 2)] : [i % 4, Math.floor(i / 4) + 1];
    await place(name, column * large.w, row * large.h, large);
  }
  for (const [i, name] of five.entries()) await place(name, i * small.w, 4 * large.h, small);

  // The six colours, with the names and codes from DESIGN.md. The order keeps matching blocks apart.
  const order = ["Blue", "Deep", "Orange", "Ink", "Paper", "Slate"];
  if (order.length !== design.brand.length) throw new Error("The brand colours have changed; update the order here");
  order.forEach((name, i) => {
    const { token, on } = design.brand.find((colour) => colour.name === name), x = Math.round(i * width / 6);
    box(blocks, x, colours, Math.ceil(width / 6), 150, design.colors[token]);
    text(x + 24, colours + 46, 26, [[name, design.colors[on]]], { font: "Medium" });
    text(x + 24, colours + 126, 20, [[design.colors[token], design.colors[on]]]);
  });

  // The rules in words, from DESIGN.md and DECISIONS.md.
  box(blocks, 0, banner, width, rules - banner, ink);
  text(32, banner + 48, 32, [[identity, paper]], { font: "Heading" });
  text(545, banner + 47, 22, [[scope, paper]]);
  const third = Math.round(width / 3);
  const list = (column, fill, on, title, lines) => {
    box(blocks, column * third, rules, third + 1, height - rules, fill);
    text(column * third + 32, rules + 58, 38, [[title, on]], { font: "Heading", tight: -0.015 });
    lines.forEach((line, i) => text(column * third + 32, rules + 104 + i * 34, 21, Array.isArray(line) ? line : [[line, on]]));
  };
  list(0, paper, ink, "Always", ["A calm page with one thing to explore", "A layout made for its content", "Neighbours in different colours", "Newsreader headings, Geist text", "Real brand work in the pictures", [["The AI in br", ink], ["AI", orange], ["nwav is orange", ink]]]);
  list(1, blue, ink, "Never", ["Generic branching diagrams", "Line-icon drawings", "Giant punctuation marks", "Colours from outside the brand", "Words cutting into a picture"]);
  list(2, dark, paper, "On a dark page", [`The page is dark grey (${dark}), not black.`, "Orange fills the main button."]);
  box(words, 2 * third + 32, rules + 162, 228, 52, orange, parseInt(design.radius.control));
  text(2 * third + 60, rules + 195, 21, [["Compare versions", ink]], { font: "Medium" });
  // Each site has its own heading weight.
  text(2 * third + 32, rules + 256, 28, [["jscraik.com headings", paper]], { font: "Editorial" });
  text(2 * third + 32, rules + 292, 28, [["brainwav.io headings", paper]], { font: "Heading" });

  const layer = (parts) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${parts.join("")}</svg>`);
  await sharp(layer(blocks))
    .composite([...pictures, { input: layer(words), left: 0, top: 0 }])
    .flatten({ background: paper }).withExif({ IFD0: { ImageDescription: fingerprint(design) } })
    .png({ compressionLevel: 9, palette: true, quality: 95 }).toFile(picture);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const folder = mkdtempSync(path.join(tmpdir(), "brand-glance-"));
  try { await draw(folder); } finally { rmSync(folder, { recursive: true }); }
}
