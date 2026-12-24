// Checks screens against the design system. Its rules come from DESIGN.md and ui/components.yaml.
//   node scripts/check-styles.mjs           check every screen
//   node scripts/check-styles.mjs --prune   forget recorded problems that are now fixed
//   node scripts/check-styles.mjs --hook    check the file an agent just edited (its details arrive on stdin)
// Problems that were there before the check are counted in styles-baseline.json. That list only shrinks.
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parse } from "yaml";
import { readDesign, stale } from "./theme.mjs";

const root = fileURLToPath(new URL("../../../", import.meta.url));
const kit = "packages/brand-kit/";
const screens = "apps/brand/src/";
const baselinePath = kit + "scripts/styles-baseline.json";
const read = (path) => readFileSync(resolve(root, path), "utf8");

const design = readDesign();
const notes = parse(read(kit + "ui/components.yaml"));
const tokens = new Set([...(read(kit + "tokens.css") + read(kit + "ui/theme.css")).matchAll(/(--bw-[\w-]+)\s*:/g)].map((m) => m[1]));
const colours = Object.entries({
  ...design.colors,
  ...Object.fromEntries(Object.entries(design.scales).flatMap(([name, steps]) => Object.entries(steps).map(([step, value]) => [`${name}-${step}`, value]))),
});

// What each component offers, read from its own file.
function variants(name) {
  const path = `${kit}ui/${name}.tsx`;
  if (!existsSync(resolve(root, path))) return "";
  return [...read(path).matchAll(/\n      (variant|size): \{\n([\s\S]*?)\n      \}/g)]
    .map(([, kind, body]) => `${kind}: ${[...body.matchAll(/^        "?([\w-]+)"?:/gm)].map((m) => m[1]).join(", ")}`).join("; ");
}

// Blank out comments but keep the line numbers.
const blank = (text) => text.replace(/[^\n]/g, " ");
const withoutComments = (source) => source.replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g, blank).replace(/(^|\s)\/\/[^\n]*/g, blank);

// Every opening tag with its attributes. Quotes and braces are followed, so `=>` does not end a tag early.
function* tags(source) {
  for (const start of source.matchAll(/<([A-Za-z][\w.]*)(?=[\s/>])/g)) {
    let depth = 0;
    let quote = "";
    let end = start.index + start[0].length;
    for (; end < source.length; end++) {
      const char = source[end];
      if (quote) { if (char === quote && source[end - 1] !== "\\") quote = ""; }
      else if (char === '"' || char === "'" || char === "`") quote = char;
      else if (char === "{") depth++;
      else if (char === "}") depth--;
      else if (char === ">" && depth === 0) break;
    }
    yield { name: start[1], index: start.index, attributes: source.slice(start.index + start[0].length, end) };
  }
}

function attribute(attributes, pattern) {
  const found = attributes.match(new RegExp(`(?:^|\\s)(?:${pattern})=`));
  if (!found) return;
  const rest = attributes.slice(found.index + found[0].length);
  if (rest[0] !== "{") return { text: rest.slice(1, rest.indexOf(rest[0], 1)), code: false };
  let depth = 0;
  let end = 0;
  do { if (rest[end] === "{") depth++; if (rest[end] === "}") depth--; end++; } while (depth && end < rest.length);
  return { text: rest.slice(1, end - 1), code: true };
}

function classes({ text, code }) {
  if (!code) return text.split(/\s+/).filter(Boolean);
  const strings = [...text.replace(/[!=]==?\s*(["'`]).*?\1/g, "").matchAll(/(["'`])([\s\S]*?)\1/g)].map((m) => m[2]);
  return strings.length ? strings.join(" ").replace(/\$\{[^}]*\}/g, " ").split(/\s+/).filter(Boolean) : [`{${text.trim()}}`];
}

const layout = /^-?(?:m[trblxyse]?-|(?:w|min-w|max-w|min-h|basis|col|row|order|self|justify|items|content|place|gap|top|left|right|bottom|inset|z|translate|wrap)-|(?:flex|grow|shrink|grid)(?:-|$)|(?:static|relative|absolute|sticky|hidden|block|inline|inline-flex|inline-block|sr-only)$)/;
const bare = (name) => name.replace(/^(?:(?:[\w-]|\[[^\]]*\])+:)*/, "").replace(/^!|!$/g, "");
const palette = /^(?:bg|text|border|ring|outline|fill|stroke|from|via|to|decoration|shadow|accent|caret)-(?:white|black|(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d+)(?:\/|$)/;

export function check(path, original) {
  const source = withoutComments(original);
  const screen = path.startsWith(screens);
  const found = [];
  const add = (index, rule, text, fix) => found.push({ path, line: source.slice(0, index).split("\n").length, rule, text, fix });

  for (const match of source.matchAll(/(?<!href=["'])(?<!url\()#(?:[\da-f]{8}|[\da-f]{6}|[\da-f]{3,4})\b(?!-)|\b(?:rgba?|hsla?|oklch|oklab)\([\s\d][^)]*\)/gi)) {
    const same = colours.filter(([, value]) => value.toLowerCase() === match[0].toLowerCase()).map(([name]) => name);
    add(match.index, "typed-colour", match[0], `Use a colour role such as var(--bw-fg).${same.length ? ` This value is ${same.join(" or ")} in DESIGN.md.` : ""} The roles table in DESIGN.md says which one to pick.`);
  }
  for (const match of source.matchAll(/--bw-\w[\w-]*(?!\s*:)(?![\w-])/g)) {
    if (!tokens.has(match[0]) && !source.startsWith("${", match.index + match[0].length) && !/^\s*:/.test(source.slice(match.index + match[0].length))) {
      add(match.index, "unknown-name", match[0], "DESIGN.md has no value with this name. Use one it lists, or ask Jamie to add it.");
    }
  }
  if (screen) {
    for (const match of source.matchAll(/(?<![\w-])font(?:-size)?\s*:\s*([^;}"'`]+)/g)) {
      if (/[\d.](?:px|rem)\b/.test(match[1])) add(match.index, "typed-text-size", match[0].trim(), `Use a shared size: ${Object.keys(design.type.sizes).map((name) => `var(--bw-text-${name})`).join(", ")}.`);
    }
    for (const match of source.matchAll(/border-radius\s*:\s*([^;}"'`]+)/g)) {
      if (/[\d.](?:px|rem)\b/.test(match[1]) && !match[1].includes("--bw-radius")) add(match.index, "typed-corner", match[0].trim(), `Use a shared corner: ${Object.keys(design.radius).map((name) => `var(--bw-radius-${name})`).join(" or ")}. For a corner inside another, use calc() on the outer one.`);
    }
    // A thin line or a flat block of colour drawn with box-shadow is fine. A blurred one must be shared.
    for (const match of source.matchAll(/box-shadow\s*:\s*([^;}"'`]+)/g)) {
      if (/(?:^|,)\s*(?!inset\b)(?:-?[\d.]+[a-z]*\s+){2}(?!0(?![\d.]))[\d.]+/.test(match[1])) add(match.index, "typed-shadow", match[0].trim(), `Use a shared shadow: ${Object.keys(design.shadows).map((name) => `var(--bw-shadow-${name})`).join(" or ")}.`);
    }
    for (const match of source.matchAll(/(?<![\w-])transition(?:-duration|-timing-function)?\s*:\s*([^;}"'`]+)/g)) {
      const slow = [...match[1].matchAll(/([\d.]+)(ms|s)\b/g)].some(([, time, unit]) => time * (unit === "s" ? 1000 : 1) > 300);
      if (slow) add(match.index, "slow-motion", match[0].trim(), "Interface motion lasts 300ms at most. The duration table in DESIGN.md says how long each kind takes.");
      if (/\bease-in\b(?!-)/.test(match[1])) add(match.index, "slow-start", match[0].trim(), "ease-in starts slowly, so it feels late. Use var(--bw-ease-out).");
    }
    for (const match of path.endsWith(".tsx") ? [] : source.matchAll(/[^{};\n]*\[data-slot[^{]*\{([^}]*)/g)) {
      if (/(?:color|background|padding|border|radius|shadow|font|height)[\w-]*\s*:/.test(match[1])) add(match.index, "restyled-component", match[0].trim().slice(0, 80), "Change the component in packages/brand-kit/ui, so every screen gets it.");
    }
  }

  if (path.endsWith(".css")) return found;
  const imported = new Map();
  for (const [, names, file] of source.matchAll(/import\s*\{([^}]+)\}\s*from\s*["']@brainwav\/brand-kit\/ui\/([\w-]+)["']/g)) {
    for (const name of names.split(",")) {
      const [from, local] = name.trim().split(/\s+as\s+/);
      if (from) imported.set(local ?? from, { file, from });
    }
  }
  for (const match of source.matchAll(/import\s+\*\s+as\s+\w+\s+from\s*["']@brainwav\/brand-kit\/ui\/[\w-]+["']/g)) {
    if (screen) add(match.index, "hidden-component", match[0], "Import the component by name, for example import { Button } from \"@brainwav/brand-kit/ui/button\", so its use can be checked.");
  }
  const mainButtons = [];
  for (const { name, index, attributes } of tags(source)) {
    const given = attribute(attributes, "className|class");
    const list = given ? classes(given) : [];
    for (const item of list) {
      if (palette.test(bare(item))) add(index, "typed-colour", item, "Use a role class such as text-foreground, text-muted-foreground, bg-card or bg-muted.");
      else if (screen && /^text-(?:xs|lg|\d?xl)$/.test(bare(item))) add(index, "typed-text-size", item, "Use text-display, text-h1, text-h2, text-h3, text-base or text-label.");
      else if (screen && !imported.has(name) && /^(?:shadow|rounded(?:-[trblse]{1,2})?)-(?!none$|full$|inherit$|sm$|md$|lg$|\(--bw-)/.test(bare(item))) add(index, /^shadow/.test(bare(item)) ? "typed-shadow" : "typed-corner", item, "Use rounded-md for a control, or a shared --bw-radius- or --bw-shadow- value from DESIGN.md.");
      else if (screen && !imported.has(name) && /-\[[^\]]*\d(?:px|rem|em)\]$/.test(item)) add(index, "typed-size", item, "Use a spacing step or shared size from DESIGN.md.");
    }
    if (!screen) continue;

    const component = imported.get(name);
    if (component) {
      const { file, from } = component;
      const wrong = list.filter((item) => !layout.test(bare(item)) || /-\[[^\]]*\d/.test(item));
      const offers = variants(file);
      const fix = `On a shared component, classes may only place it (margin, width, flex or grid). ${offers ? `${from} offers ${offers}. ` : ""}If none fits, change packages/brand-kit/ui/${file}.tsx so every screen gets it.`;
      if (wrong.length) add(index, "restyled-component", `<${name}> ${wrong.join(" ")}`, fix);
      for (const [, spread] of attributes.matchAll(/\{\s*\.\.\.([\s\S]*?)\}(?=[\s/{]|$)/g)) {
        const named = spread.match(/^\w+$/) && source.match(new RegExp(`\\b(?:const|let)\\s+${spread}\\b[^=]*=([\\s\\S]*?)(?:;|\\n\\s*\\n|\\n(?=\\S)|$)`))?.[1];
        if (/\b(?:className|style)\b/.test(named || spread)) add(index, "restyled-component", `<${name}> {...${spread}}`, fix);
      }
      if (attribute(attributes, "style")) add(index, "restyled-component", `<${name}> style`, fix);
      if (path.endsWith(".astro") && /(?:^|\s)asChild(?=[\s=]|$)/.test(attributes)) {
        add(index, "lost-look", `<${name}> asChild`, `In an .astro file, asChild drops the component's look without an error. ${file === "button" ? "Use ButtonLink from packages/brand-kit/ui/button.tsx." : "Put this part in a .tsx file."}`);
      }
      if (file === "button" && (from === "Button" || from === "ButtonLink")) {
        const variant = attribute(attributes, "variant");
        if (!variant || variant.text === "default") mainButtons.push(index);
      }
    } else if (name !== "button" || path.endsWith(".tsx") || !attribute(attributes, "data-plain")?.text.trim()) {
      const type = name === "input" ? attribute(attributes, "type") : undefined;
      const key = type && !type.code ? `${name}:${type.text}` : name;
      const [replacement, note] = Object.entries(notes).find(([, entry]) => entry.replaces?.includes(key)) ?? [];
      const labelsPlainControl = name === "label" && !/\bfor=|\bhtmlFor=/.test(attributes);
      if (replacement && !labelsPlainControl) add(index, "plain-control", `<${key.replace(":", " type=")}>`, `Use the shared ${replacement}. ${note.use}`);
    }
  }
  const most = notes.button.limits["default-variant-per-view"];
  for (const index of mainButtons.slice(most)) add(index, "too-many-main-buttons", source.startsWith("<ButtonLink", index) ? "<ButtonLink>" : "<Button>", `Only ${most} orange button per view. Give the others variant="outline" or "secondary".`);
  return found;
}

const covered = (path) => (path.startsWith(screens) && /\.(?:tsx|astro|css)$/.test(path)) || (path.startsWith(kit + "ui/") && path.endsWith(".tsx"));
const files = () => [screens, kit + "ui/"].flatMap((folder) => readdirSync(resolve(root, folder), { recursive: true }).map((file) => folder + String(file).split(sep).join("/"))).filter(covered).sort();
const recorded = () => (existsSync(resolve(root, baselinePath)) ? JSON.parse(read(baselinePath)) : {});
const key = ({ path, rule, text }) => `${path} | ${rule} | ${text}`;

export function compare(found, baseline) {
  const seen = {};
  const fresh = found.filter((problem) => {
    seen[key(problem)] = (seen[key(problem)] ?? 0) + 1;
    return seen[key(problem)] > (baseline[key(problem)] ?? 0);
  });
  return { seen, fresh };
}

export function checkAll() {
  const baseline = recorded();
  const { seen, fresh } = compare(files().flatMap((path) => check(path, read(path))), baseline);
  const fixed = Object.keys(baseline).filter((name) => (seen[name] ?? 0) < baseline[name]);
  return { baseline, seen, fresh, fixed };
}

const say = (problems) => problems.map(({ path, line, rule, text, fix }) => `${path}:${line} ${rule}: ${text}\n  ${fix}`).join("\n");

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.includes("--hook")) {
    const edited = JSON.parse(readFileSync(0, "utf8")).tool_input?.file_path;
    const path = edited ? relative(root, resolve(edited)).split(sep).join("/") : "";
    const output = [];
    if (covered(path) && existsSync(resolve(root, path))) output.push(say(compare(check(path, read(path)), recorded()).fresh));
    if (["DESIGN.md", "tokens.css", "ui/theme.css", "BRAND-GUIDE.md"].some((name) => path === kit + name) && stale().length) {
      output.push(`Out of step with DESIGN.md: ${stale().join(", ")}. Change the value in DESIGN.md, then run npm run brand:theme.`);
    }
    const message = output.filter(Boolean).join("\n");
    if (message) { console.error(message); process.exit(2); }
  } else {
    const { baseline, seen, fresh, fixed } = checkAll();
    if (process.argv.includes("--prune")) {
      const smaller = Object.fromEntries(Object.entries(baseline).map(([name, count]) => [name, Math.min(count, seen[name] ?? 0)]).filter(([, count]) => count));
      writeFileSync(resolve(root, baselinePath), JSON.stringify(smaller, null, 2) + "\n");
    } else if (fixed.length) {
      console.error(`Fixed, so no longer needed in styles-baseline.json. Run npm run brand:check -- --prune.\n  ${fixed.join("\n  ")}`);
      process.exitCode = 1;
    }
    if (fresh.length) { console.error(say(fresh)); process.exitCode = 1; }
    if (!process.exitCode) console.log(`No new styling problems in ${files().length} files. ${Object.values(recorded()).reduce((sum, count) => sum + count, 0)} older ones are recorded.`);
  }
}
