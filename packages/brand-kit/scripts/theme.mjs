// DESIGN.md's front matter is the only place design values are written.
// This writes them into tokens.css, ui/theme.css and BRAND-GUIDE.md, between the "from DESIGN.md" markers.
//   node scripts/theme.mjs          update the files
//   node scripts/theme.mjs --check  fail if a file no longer matches
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { parse } from "yaml";

const kit = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, kit), "utf8");

export function readDesign(source = read("DESIGN.md")) {
  return parse(source.match(/^---\n([\s\S]*?)\n---/)[1]);
}

// "{blue-700}" points at another colour; anything else is already a CSS value.
const ref = (value) => String(value).replace(/\{([\w-]+)\}/g, "var(--bw-$1)");
const declare = (name, value) => `  --bw-${name}:${ref(value)};`;

function palette(design) {
  const flat = { ...design.colors };
  for (const [family, steps] of Object.entries(design.scales)) {
    for (const [step, value] of Object.entries(steps)) flat[`${family}-${step}`] = value;
  }
  return flat;
}

function hex(design, name) {
  const value = palette(design)[name];
  if (!value) throw new Error(`DESIGN.md has no colour called ${name}`);
  const pointer = value.match(/^\{([\w-]+)\}$/);
  return pointer ? hex(design, pointer[1]) : value;
}

const channels = (value) => [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16));
const luminance = (value) => channels(value).map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);

export function contrast(a, b) {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  // Rounded down, so 4.496 can never read as a passing 4.50.
  return (Math.floor(((high + 0.05) / (low + 0.05)) * 100) / 100).toFixed(2);
}

function cmyk(value) {
  const rgb = channels(value).map((v) => v / 255);
  const k = 1 - Math.max(...rgb);
  return [...rgb.map((v) => (1 - v - k) / (1 - k)), k].map((v) => Math.round(v * 100)).join(" ");
}

function tokens(design) {
  const { type, radius, shadows, outline, motion } = design;
  const themed = (mode) => [
    ...Object.entries(shadows).map(([name, value]) => declare(`shadow-${name}`, value[mode])),
    declare("outline", outline[mode]),
  ];
  return [
    ":root {",
    ...Object.entries(palette(design)).map(([name, value]) => declare(name, value)),
    ...themed("light"),
    ...Object.entries(motion).map(([name, value]) => declare(name, value)),
    ...Object.entries(radius).map(([name, value]) => declare(`radius-${name}`, value)),
    ...Object.entries(type.families).map(([name, value]) => declare(name, value)),
    ...Object.entries(type.sizes).map(([name, value]) => declare(`text-${name}`, value)),
    declare("heading-weight", type.weights["heading-editorial"]),
    "}",
    `[data-site="technical"] {${declare("heading-weight", type.weights["heading-technical"]).trim()}}`,
    "/* On dark surfaces shadows cannot be seen, so a thin light ring replaces them. */",
    '.bw-dark,[data-theme="dark"] {', ...themed("dark"), "}",
  ].join("\n");
}

function roles(design) {
  const entries = Object.entries(design.roles);
  const block = (mode, list = entries) => list.map(([name, value]) => `  --bw-${name}: ${ref(value[mode])};`);
  const stronger = entries.filter(([, value]) => value["light-contrast"]);
  const dark = ':root[data-theme="dark"], .bw-dark {';
  return [
    ":root {", ...block("light"), "}",
    dark, ...block("dark"), "}",
    "@media (prefers-contrast: more) {",
    "  :root {", ...block("light-contrast", stronger).map((line) => `  ${line}`), "  }",
    `  ${dark}`, ...block("dark-contrast", stronger).map((line) => `  ${line}`), "  }",
    "}",
  ].join("\n");
}

const text = (name) => `var(--bw-${name})`;

const guide = {
  table: (design) => ["| Role | Hex | RGB | CMYK estimate | Use |", "|---|---|---|---|---|",
    ...design.brand.map(({ name, token, use }) => {
      const value = hex(design, token);
      return `| ${name} | ${value} | ${channels(value).join(" ")} | ${cmyk(value)} | ${use} |`;
    })].join("\n"),
  contrast: (design) => {
    const on = (a, b) => contrast(hex(design, a), hex(design, b));
    return `Ink gives **${on("ink", "paper")}:1** against Paper, **${on("ink", "blue")}:1** against Blue and **${on("ink", "ai-orange")}:1** against Orange. `
      + `On Paper, underline links in Ink. Blue (${on("blue", "paper")}:1) and Orange (${on("ai-orange", "paper")}:1) need an Ink outline for meaningful shapes on Paper. Never pair the accents for text.`;
  },
  brand: (design) => `<div class="six">${design.brand.map(({ name, token, on }) =>
    `<b style="background:${text(token)};color:${text(on)}">${name}<span>${hex(design, token)}</span></b>`).join("")}</div>`,
  messages: (design) => "Green, yellow and red carry messages. Always pair them with an icon and words. On light pages, message text uses the darker partner: "
    + `${["green", "yellow", "red"].map((name) => `${name} ${hex(design, `${name}-700`)}`).join(", ")}.`,
  type: ({ type }) => ["| Level | Family and weight | Screen size | Line height | Job |", "|---|---|---|---|---|",
    ...type.levels.map(({ name, size, family, use }) => {
      const heading = family === "heading";
      const px = [...type.sizes[size].matchAll(/([\d.]+)rem/g)].map((match) => match[1] * 16);
      const range = px.length > 1 ? `${px[0]}–${px.at(-1)} px` : `${px[0]} px`;
      const weight = heading ? `${type.weights["heading-editorial"]} or ${type.weights["heading-technical"]}` : type.weights.body;
      return `| ${name} | ${type.families[family].split(",")[0]} ${weight} | ${range} | ${type["line-heights"][heading ? "heading" : "body"]} | ${use} |`;
    })].join("\n"),
  scales: (design) => {
    const families = Object.entries(design.scales);
    const steps = Object.keys(families[0][1]);
    const rows = families.map(([family, values]) => {
      const cells = steps.map((step) => {
        const value = values[step];
        const chosen = value.startsWith("#") || value.startsWith("{");
        const shown = chosen && !(design["unlabelled-steps"] ?? []).includes(`${family}-${step}`);
        if (!shown) return `<i style="background:${text(`${family}-${step}`)}"></i>`;
        const code = hex(design, `${family}-${step}`);
        const on = contrast(code, hex(design, "ink")) > contrast(code, hex(design, "paper")) ? "ink" : "paper";
        return `<i style="background:${text(`${family}-${step}`)};color:${text(on)}">${code}</i>`;
      });
      const label = family === "gray" ? "Grey" : family[0].toUpperCase() + family.slice(1);
      return `<div class="ramp"><span>${label}</span>${cells.join("")}</div>`;
    });
    return ['<div class="ramps" role="img" aria-label="Grey, orange, blue, green, red and yellow variants from dark, step 100, to light, step 1200">',
      `<div class="ramp head"><span></span>${steps.map((step) => `<i>${step}</i>`).join("")}</div>`, ...rows, "</div>"].join("\n");
  },
};

function fill(source, open, close, body, path) {
  const start = source.indexOf(open);
  const end = source.indexOf(close, start);
  if (start < 0 || end < 0) throw new Error(`${path} has lost its marker: ${open}`);
  return source.slice(0, start + open.length) + body + source.slice(end);
}

const css = (path, body) => fill(read(path), "/* from DESIGN.md: edit it there, then run npm run brand:theme */\n", "\n/* end DESIGN.md */", body, path);

export function build(design = readDesign()) {
  let page = read("BRAND-GUIDE.md");
  for (const [name, make] of Object.entries(guide)) {
    page = fill(page, `<!-- from DESIGN.md: ${name} -->\n\n`, `\n\n<!-- end ${name} -->`, make(design), "BRAND-GUIDE.md");
  }
  return { "tokens.css": css("tokens.css", tokens(design)), "ui/theme.css": css("ui/theme.css", roles(design)), "BRAND-GUIDE.md": page };
}

// Files that no longer match DESIGN.md.
export const stale = () => Object.entries(build()).filter(([path, body]) => read(path) !== body).map(([path]) => path);

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const changed = stale();
  if (process.argv.includes("--check")) {
    if (changed.length) {
      console.error(`Out of step with DESIGN.md: ${changed.join(", ")}. Change the value in DESIGN.md, then run npm run brand:theme.`);
      process.exit(1);
    }
    console.log("Every generated value matches DESIGN.md.");
  } else {
    const files = build();
    for (const path of changed) writeFileSync(new URL(path, kit), files[path]);
    console.log(changed.length ? `Updated ${changed.join(", ")}.` : "Nothing to update.");
  }
}
