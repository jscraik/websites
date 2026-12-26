import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { parse } from "yaml";
import { build, contrast, readDesign, stale } from "../../../packages/brand-kit/scripts/theme.mjs";

test("tokens, theme and the colour and type tables match DESIGN.md", () => {
  assert.deepEqual(stale(), [], "Change the value in DESIGN.md, then run npm run brand:theme");
});

test("a changed colour reaches every generated file", () => {
  const design = readDesign();
  design.colors.blue = "#123456";
  design.type.sizes.body = "1.25rem";
  const files = build(design);
  assert.match(files["tokens.css"], /--bw-blue:#123456;/);
  assert.match(files["BRAND-GUIDE.md"], /\| Blue \| #123456 \| 18 52 86 \|/);
  assert.match(files["BRAND-GUIDE.md"], /\| Body \| Geist 400 \| 20 px \|/);
});

test("DESIGN.md explains every role and names no unknown colour", () => {
  const design = readDesign();
  const prose = readFileSync(new URL("../../../packages/brand-kit/DESIGN.md", import.meta.url), "utf8").split("\n---\n")[1];
  const explained = prose.split("\n").filter((line) => line.startsWith("| ")).flatMap((line) => line.split("|")[1].split(",").map((name) => name.trim()));
  const known = new Set([...Object.keys(design.colors), ...Object.entries(design.scales).flatMap(([name, steps]) => Object.keys(steps).map((step) => `${name}-${step}`))]);
  for (const [role, values] of Object.entries(design.roles)) {
    assert.ok(explained.includes(role), `Say what ${role} is for in DESIGN.md`);
    for (const value of Object.values(values)) assert.ok(known.has(value.slice(1, -1)), `${role} points at ${value}, which does not exist`);
  }
});

test("every shared component says when to use it, when not to, and what to use instead", () => {
  const ui = new URL("../../../packages/brand-kit/ui/", import.meta.url);
  const notes = parse(readFileSync(new URL("components.yaml", ui), "utf8"));
  const files = readdirSync(ui).filter((file) => /\.tsx?$/.test(file)).map((file) => file.replace(/\.tsx?$/, ""));
  assert.deepEqual(Object.keys(notes).sort(), files.sort(), "Each component needs one entry in ui/components.yaml");
  for (const [name, note] of Object.entries(notes)) {
    assert.ok(note.use && note.example, `${name} needs a use and an example`);
    assert.ok(note.not?.length, `${name} needs a case for when not to use it`);
    for (const entry of note.not) assert.ok(entry.when && entry.why && entry.instead, `${name}: say when, why and what instead`);
    for (const [limit, value] of Object.entries(note.limits ?? {})) assert.equal(typeof value, "number", `${name}: ${limit} must be a number`);
  }
});

test("buttons and toggles have no size under 44 px", () => {
  for (const file of ["button.tsx", "toggle.tsx"]) {
    const source = readFileSync(new URL(`../../../packages/brand-kit/ui/${file}`, import.meta.url), "utf8");
    const sizes = [...source.match(/size: \{([\s\S]*?)\n      \}/)[1].matchAll(/"(?:min-h|h|size)-(\d+)\b/g)].map((match) => match[1] * 4);
    assert.ok(sizes.length, `${file} has sizes`);
    for (const size of sizes) assert.ok(size >= 44, `${file} has a ${size} px size`);
  }
});

test("white text on the delete button stays readable, at rest and on hover", () => {
  const source = readFileSync(new URL("../../../packages/brand-kit/ui/button.tsx", import.meta.url), "utf8");
  const classes = source.match(/destructive:\s*"([^"]+)"/)[1].split(" ");
  const strength = (name) => {
    const found = classes.find((item) => item.replace(/\/\d+$/, "") === name);
    assert.ok(found, `The delete button needs ${name}`);
    return Number(found.split("/")[1] ?? 100) / 100;
  };
  const { colors, scales } = readDesign();
  const mix = (top, under, amount) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(top.slice(i, i + 2), 16) * amount + parseInt(under.slice(i, i + 2), 16) * (1 - amount)).toString(16).padStart(2, "0")).join("");
  for (const [name, red, page] of [["bg-destructive", scales.red[700], colors.paper], ["hover:bg-destructive", scales.red[700], colors.paper],
    ["dark:bg-(--bw-red-700)", scales.red[700], colors["charcoal-2"]], ["dark:hover:bg-(--bw-red-700)", scales.red[700], colors["charcoal-2"]]]) {
    const ratio = contrast("#ffffff", mix(red, page, strength(name)));
    assert.ok(ratio >= 4.5, `${name} gives ${ratio}:1`);
  }
});

test("long labels and messages wrap instead of being cut off or running out of their box", () => {
  for (const file of ["button.tsx", "toggle.tsx", "alert.tsx", "item.tsx", "field.tsx", "label.tsx"]) {
    const source = readFileSync(new URL(`../../../packages/brand-kit/ui/${file}`, import.meta.url), "utf8");
    assert.match(source, /wrap-anywhere/, `${file} needs wrap-anywhere`);
    assert.doesNotMatch(source, /whitespace-nowrap|line-clamp-1\b/, `${file} cuts off long text`);
  }
});

test("both text fields look the same, and both fade when they are switched off", () => {
  for (const file of ["input.tsx", "textarea.tsx"]) {
    const source = readFileSync(new URL(`../../../packages/brand-kit/ui/${file}`, import.meta.url), "utf8");
    for (const name of ["bg-transparent", "border-input", "disabled:opacity-50", "disabled:cursor-not-allowed"]) assert.ok(source.includes(name), `${file} needs ${name}`);
    assert.doesNotMatch(source, /\bbg-card\b/, file);
  }
});

test("the header shows four pages at most, and the page being shown is filled in a different colour on each site", () => {
  const css = readFileSync(new URL("../../../packages/brand-kit/ui/theme.css", import.meta.url), "utf8");
  const demo = readFileSync(new URL("../src/components/SiteDemo.tsx", import.meta.url), "utf8");
  const notes = parse(readFileSync(new URL("../../../packages/brand-kit/ui/components.yaml", import.meta.url), "utf8"));
  assert.match(css, /site-header"\] li \[aria-current="page"\] \{ background: var\(--bw-ai-orange\); color: var\(--bw-ink\)/);
  assert.match(css, /data-for="brainwav"\] li \[aria-current="page"\] \{ background: var\(--bw-blue\)/);
  const { colors } = readDesign();
  for (const fill of [colors["ai-orange"], colors.blue]) assert.ok(contrast(colors.ink, fill) >= 4.5);
  const lists = [...demo.matchAll(/^    links: (.*)$/gm)];
  assert.equal(lists.length, 2);
  for (const [, links] of lists) assert.ok(links.match(/label:/g).length <= notes["site-frame"].limits["header-links"]);
});

test("a link that looks like the orange button always has Ink words", () => {
  const css = readFileSync(new URL("../../../packages/brand-kit/ui/theme.css", import.meta.url), "utf8");
  assert.match(css, /^a\[data-slot="button"\]\[data-variant="default"\] \{ color: var\(--bw-on-action\); \}$/m);
  assert.deepEqual(readDesign().roles["on-action"], { light: "{ink}", dark: "{ink}" });
});
