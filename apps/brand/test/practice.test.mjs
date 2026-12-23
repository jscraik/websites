import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";

const read = path => readFileSync(new URL(path, import.meta.url), "utf8");
const html = read("../dist/index.html");
const colour = read("../dist/colour/index.html");
const type = read("../dist/type/index.html");
const kit = "../../../packages/brand-kit/";
const theme = read(kit + "ui/theme.css");
const tokens = read(kit + "tokens.css");

test("direct links land on one interactive section, even before client scripts run", () => {
  for (const id of ["spacing-lab", "motion", "details", "components"]) {
    assert.ok(html.includes('href="#' + id + '"'), "Add " + id + " to Contents");
    assert.equal(html.split(' id="' + id + '"').length, 2, "Give " + id + " one unique target");
    assert.match(html, new RegExp('<section[^>]* id="' + id + '"'));
  }
});

test("comparisons expose labelled choices and a live result for the sample form", () => {
  for (const name of ["heading", "column-width", "project-names", "sample-result", "status-cue",
    "emphasis", "vertical-gaps", "sample-list", "layout", "feedback", "response-time"]) {
    const choices = (html + colour + type).match(new RegExp('<input[^>]*name="study-' + name + '"[^>]*>', "g")) ?? [];
    assert.ok(choices.length >= 2, "Restore the choices for " + name);
    assert.equal(choices.filter(choice => choice.includes("checked")).length, 1, name);
  }
  assert.match(html, /type="range"[^>]*aria-valuetext="24 pixels"/);
  assert.match(html, /for="sample-version"/);
  assert.match(html, /aria-describedby="sample-result"/);
  assert.match(html, /role="status" id="sample-result"/);
});

function checkRoles(css) {
  const blocks = [...css.matchAll(/(?:^|\n):root(?:\[data-theme="dark"\], \.bw-dark)?\s*\{([^}]+)\}/g)];
  assert.equal(blocks.length, 2, "Define both light and dark theme maps");
  for (const [, block] of blocks) {
    for (const role of ["fg", "bg", "surface", "surface-2", "muted", "line", "focus", "ok", "warn", "bad"]) {
      const ref = block.match(new RegExp("--bw-" + role + ":\\s*var\\((--bw-[\\w-]+)\\)"))?.[1];
      assert.ok(ref && tokens.includes(ref + ":"), "Map --bw-" + role + " to a defined primitive in tokens.css");
    }
  }
}

test("both theme maps resolve to kit primitives", () => {
  checkRoles(theme);
  assert.throws(() => checkRoles(theme.replace("var(--bw-green-900)", "var(--bw-missing)")), /Map --bw-ok/);
});

function checkColours(path, source) {
  const raw = /#[\da-f]{3,8}\b|\b(?:rgba?|hsla?|oklch)\(/i;
  const line = source.split("\n").findIndex(value => raw.test(value));
  assert.equal(line, -1, path + ":" + (line + 1) + " use a semantic role from ui/theme.css instead of a colour literal");
}

test("shared components and comparison examples use theme colours", () => {
  const ui = kit + "ui/";
  for (const file of readdirSync(new URL(ui, import.meta.url))) {
    if (file.endsWith(".tsx")) checkColours(file, read(ui + file));
  }
  for (const file of ["Practice.tsx", "practice.css"]) checkColours(file, read("../src/components/" + file));
  assert.throws(() => checkColours("sample", "color: #abc"), /sample:1 use a semantic role/);
});

test("the worst-case content for development never reaches the built guide", () => {
  const dist = new URL("../dist/", import.meta.url);
  for (const file of readdirSync(dist, { recursive: true }).filter((name) => /\.(html|js)$/.test(name))) {
    assert.doesNotMatch(readFileSync(new URL(file, dist), "utf8"), /northwind-industries|data-switch/, file);
  }
});
