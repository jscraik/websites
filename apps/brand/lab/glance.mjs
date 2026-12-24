// Draws the one picture an agent opens before designing. Run it again after changing the colours, fonts or artwork:
//   node apps/brand/lab/glance.mjs
// It writes packages/brand-kit/taste/style-at-a-glance.png. No browser is needed. It uses uv to unpack the kit's own font files, as subset-fonts.py does.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readDesign } from "../../../packages/brand-kit/scripts/theme.mjs";

const kit = new URL("../../../packages/brand-kit/", import.meta.url);
const asset = (name) => readFileSync(new URL(`assets/${name}`, kit));
const artwork = { ripple: "ripple.png", cube: "opening-voice.webp", ai: "opening-messaging.png", type: "opening-type.svg", parcel: "opening-positioning.webp" };
// Each weight the picture uses: [file, settings].
const fonts = {
  Heading: ["newsreader-variable.woff2", { wght: 650, opsz: 72 }],
  Editorial: ["newsreader-variable.woff2", { wght: 400, opsz: 72 }],
  Text: ["geist-variable.woff2", { wght: 400 }],
  Medium: ["geist-variable.woff2", { wght: 500 }],
  Name: ["geist-variable.woff2", { wght: 600 }],
};
export const picture = fileURLToPath(new URL("taste/style-at-a-glance.png", kit));

// A fingerprint of everything the picture is made from. It is saved inside the picture, so a test can tell when it is out of date.
export function fingerprint(design = readDesign()) {
  const hash = createHash("sha256").update(JSON.stringify([design.colors, design.brand, design.scales.gray, design.radius]));
  for (const name of [...Object.values(artwork), ...new Set(Object.values(fonts).map(([file]) => file))]) hash.update(asset(name));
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
  const design = readDesign(), { ink, paper, slate, blue, "ai-orange": orange } = design.colors, dark = design.scales.gray[400];
  const cell = 256, row = 288, width = cell * 6, height = row * 5;
  const svg = [], pictures = [];

  // One line of words. Each run is [words, colour].
  const text = (x, y, size, runs, { font = "Text", tight = 0 } = {}) => svg.push(`<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" letter-spacing="${tight * size}">${runs.map(([words, colour]) => `<tspan fill="${colour}">${words}</tspan>`).join("")}</text>`);
  const block = (column, line, wide, high, fill) => svg.push(`<rect x="${column * cell}" y="${line * row}" width="${wide * cell}" height="${high * row}" fill="${fill}"/>`);
  const place = async (name, box) => pictures.push({ input: await sharp(asset(artwork[name]), { density: 144 }).resize({ width: box.w, height: box.h, fit: "contain", background: "#0000" }).png().toBuffer(), left: box.x, top: box.y });
  const mark = (x, y, size, on) => text(x, y, size, [["br", on], ["AI", orange], ["nwav", on]], { font: "Name", tight: -0.02 });

  // The guide's own opening, clear of its ripple, and the cube on the colour Voice uses.
  block(0, 0, 4, 2, paper);
  await place("ripple", { x: 394, y: 198, w: 630, h: 378 });
  mark(40, 62, 26, ink);
  ["Build with AI.", "Know what worked."].forEach((words, i) => text(38, 164 + i * 84, 86, [[words, ink]], { font: "Heading", tight: -0.025 }));
  // Each site has its own heading weight.
  text(40, 500, 32, [["jscraik.com headings", ink]], { font: "Editorial" });
  text(40, 542, 32, [["brainwav.io headings", ink]], { font: "Heading" });
  block(4, 0, 2, 2, slate);
  await place("cube", { x: 1048, y: 52, w: 464, h: 472 });

  // The six colours, with the names and codes from DESIGN.md. The order keeps matching blocks apart.
  const order = ["Orange", "Deep", "Blue", "Slate", "Paper", "Ink"];
  if (order.length !== design.brand.length) throw new Error("The brand colours have changed; update the order here");
  order.forEach((name, i) => {
    const { token, on } = design.brand.find((colour) => colour.name === name);
    block(i, 2, 1, 1, design.colors[token]);
    text(i * cell + 24, 2 * row + 48, 26, [[name, design.colors[on]]], { font: "Medium" });
    text(i * cell + 24, 3 * row - 26, 20, [[design.colors[token], design.colors[on]]]);
  });

  // Three chapter openings, each on the colour its page uses.
  block(0, 3, 2, 1, blue);
  await place("parcel", { x: 74, y: 3 * row + 12, w: 364, h: 264 });
  block(2, 3, 2, 1, ink);
  await place("ai", { x: 2 * cell + 96, y: 3 * row + 28, w: 320, h: 232 });
  block(4, 3, 2, 1, orange);
  await place("type", { x: 4 * cell + 80, y: 3 * row + 30, w: 352, h: 228 });

  // The rules in words, from DESIGN.md and DECISIONS.md.
  const list = (column, fill, on, title, lines) => {
    block(column, 4, 2, 1, fill);
    text(column * cell + 32, 4 * row + 58, 38, [[title, on]], { font: "Heading", tight: -0.015 });
    lines.forEach((words, i) => text(column * cell + 32, 4 * row + 100 + i * 33, 21, Array.isArray(words) ? words : [[words, on]]));
  };
  list(0, paper, ink, "Always", ["A calm page with one thing to explore", "Square blocks on a ruled grid", "Neighbours in different colours", "Newsreader headings, Geist text", "Real brand work in the pictures", [["The AI in br", ink], ["AI", orange], ["nwav is orange", ink]]]);
  list(2, blue, ink, "Never", ["Branching line diagrams", "Line-icon drawings", "Giant punctuation marks", "Colours from outside the brand", "Words cutting into a picture"]);
  list(4, dark, paper, "On a dark page", [`The page is dark grey (${dark}), not black.`, "Orange fills the main button."]);
  svg.push(`<rect x="${4 * cell + 32}" y="${4 * row + 176}" width="228" height="56" rx="${parseInt(design.radius.control)}" fill="${orange}"/>`);
  text(4 * cell + 60, 4 * row + 211, 21, [["Compare versions", ink]], { font: "Medium" });

  // Hairlines between the blocks.
  const line = (x, y, w, h) => svg.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${ink}"/>`);
  for (const y of [2, 3, 4]) line(0, y * row, width, 1);
  line(4 * cell, 0, 1, 2 * row);
  for (let i = 1; i < 6; i++) line(i * cell, 2 * row, 1, row);
  for (const i of [2, 4]) line(i * cell, 3 * row, 1, 2 * row);

  // Blocks go under the pictures; words and lines go over them.
  const layer = (parts) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${parts.join("")}</svg>`);
  const isBlock = (part) => part.startsWith("<rect") && /width="(256|512|1024)" height="(288|576)"/.test(part);
  await sharp(layer(svg.filter(isBlock)))
    .composite([...pictures, { input: layer(svg.filter((part) => !isBlock(part))), left: 0, top: 0 }])
    .flatten({ background: paper }).withExif({ IFD0: { ImageDescription: fingerprint(design) } })
    .png({ compressionLevel: 9, palette: true, quality: 95 }).toFile(picture);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const folder = mkdtempSync(path.join(tmpdir(), "brand-glance-"));
  try { await draw(folder); } finally { rmSync(folder, { recursive: true }); }
}
