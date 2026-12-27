import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";

const read = path => readFileSync(new URL(path, import.meta.url), "utf8");
const home = read("../dist/index.html");
const routes = { foundations: "foundations", "spacing-lab": "spacing", motion: "motion", details: "small-details", components: "components", accessibility: "accessibility" };
const example = path => read("../dist/" + path + "/index.html");
const html = Object.values(routes).map(example).join("\n");
const colour = read("../dist/colour/index.html");
const type = read("../dist/type/index.html");
const artwork = read("../dist/artwork/index.html");
const kit = "../../../packages/brand-kit/";
const theme = read(kit + "ui/theme.css");
const tokens = read(kit + "tokens.css");

test("example shortcuts reach unique targets and the size study starts at 24 px", () => {
  const menus = [...html.matchAll(/<nav class="study-links"[^>]*>([\s\S]*?)<\/nav>/g)]
  assert.equal(menus.length, 4)
  for (const [, menu] of menus) {
    const links = [...menu.matchAll(/href="([^"]+)"/g)]
    assert.ok(links.length >= 3)
    for (const [, href] of links) assert.ok(href.startsWith("#") ? html.includes(` id="${href.slice(1)}"`) : Object.values(routes).includes(href.split("/")[1]), href)
  }
  const sizes = html.split('id="icon-context"')[1].split("</fieldset>")[0]
  assert.equal(sizes.match(/role="radio"/g)?.length, 3)
  assert.match(sizes, /<button(?=[^>]*role="radio")(?=[^>]*value="24")[^>]*aria-checked="true"/)
  assert.match(html, /<input(?=[^>]*name="icon-size")(?=[^>]*value="24")[^>]*checked/)
})

test("the homepage swatches name the same four inks as the kit", () => {
  const palette = home.split('class="mosaic"')[1].split('href="/colour/"')[1].split("</a>")[0]
  for (const name of ["ai-orange", "blue", "paper", "ink"]) {
    const value = tokens.match(new RegExp("--bw-" + name + ":\\s*(#[0-9a-f]+)", "i"))[1]
    assert.ok(palette.includes(value.toUpperCase()), name)
  }
})

test("the Positioning tile reuses the smallest preview and has an independent original", () => {
  const tile = home.split('class="sign-tile"')[1].split("</a>")[0]
  const preview = tile.match(/<img src="([^"]+)"/)[1]
  const original = tile.match(/data-fallback-src="([^"]+)"/)[1]
  assert.notEqual(original, preview)
  assert.ok(home.includes('srcset="' + preview + " 480w,"))
  for (const asset of [preview, original]) assert.ok(readFileSync(new URL("../dist" + asset, import.meta.url)).length)
})

test("Artwork keeps the two JSC marks and a real tab-size specimen together", () => {
  const marks = artwork.split('id="jsc-mark"')[1].split("</section>")[0]
  assert.match(marks, /<img[^>]+alt="Joined JSC initials in charcoal"/)
  assert.match(marks, /<img[^>]+alt="Joined JSC initials in off-white"/)
  assert.match(marks, /<img[^>]+width="16" height="16"[^>]+alt="JSC"/)
})

test("the motion study is linked from Type and has a readable first frame before hydration", () => {
  assert.ok(type.includes('href="#kinetic-type"'))
  const study = type.split('id="kinetic-type"')[1].split("</section>")[0]
  assert.ok(study.includes('role="img" aria-label="Know what worked."'))
  assert.ok(study.includes('href="#type-curve"'))
  assert.ok(!home.includes('id="kinetic-type"'))
})

test("icon construction offers the size proofs and starts with the full icon and guides", () => {
  const study = artwork.split('id="app-icon-construction"')[1].split("</section>")[0]
  assert.equal(study.match(/name="icon-width"/g)?.length, 10)
  assert.equal(study.match(/name="icon-field"/g)?.length, 3)
  assert.match(study, /<img[^>]*width="1024"[^>]*alt="brAInwav icon · Full neuron"/)
  assert.match(study, /viewBox="0 0 1024 1024"/)
  assert.equal(study.split('viewBox="0 0 1024 1024"')[1].split("</svg>")[0].match(/<circle /g)?.length, 4)
  assert.match(study, /data-actual="false"/)
})

test("platform comparisons expose three studies and a shared 32 px proof", () => {
  const study = artwork.split('id="icon-platforms"')[1].split("</section>")[0]
  for (const name of ["Apple", "Windows", "Mobile"]) {
    assert.equal(study.split(`data-platform="${name}"`).length, 3)
  }
  assert.equal(study.match(/name="platform-size"/g)?.length, 4)
  assert.equal(study.match(/<path /g)?.length, 47)
  assert.equal(study.match(/width="32" height="32"/g)?.length, 3)
  assert.match(study, /data-dark="false"/)
  assert.match(study, /Android adaptive icons/)
})

test("decision studies start with a readable summary and a 44 px target", () => {
  for (const id of ["proportion", "simplicity", "reach", "button-states"]) {
    assert.equal(html.split(`id="${id}"`).length, 2)
    assert.ok(html.includes(`href="#${id}"`))
  }
  assert.match(html, /class="reach-group"[^>]*width:44px;height:44px/)
  assert.match(html, /aria-label="Hit target 1 of 6"/)
  assert.match(html, /Version 1\.2\.0 · Installed build untested/)
  assert.equal(html.match(/name="study-preview-state"/g)?.length, 9)
  assert.match(html, /data-preview="Default"/)
})

test("Digital keeps the example journey separate from the proposed studio design", () => {
  const digital = read("../dist/digital/index.html")
  assert.match(digital, /brainwav\.io example is a proposal/)
  assert.match(digital, /Illustrative help centre/)
  const preview = digital.match(/<div class="ch-site">([\s\S]*?)<\/astro-island>/)[1]
  assert.match(preview, /aria-label="Sample page on jscraik.com"/)
  assert.match(preview, /data-slot="site-header"[\s\S]*?aria-current="page">Work<\/a>/)
  assert.match(preview, /Which checks still count\?/)
  assert.match(preview, /class="site-art">\s*<img\b[^>]*\ssrc="[^"]*\/opening-handover\.[^"/]+\.png"/)
  assert.match(preview, /class="site-art"[\s\S]*?data-slot="site-footer"/)
  assert.match(preview, /role="status">Work is marked in orange\.<\/p>[\s\S]*?class="site-stage"/)
  assert.equal(digital.match(/name="study-website-structure"/g)?.length, 3)
})

test("typography opens with the guide settings before hydration", () => {
  assert.match(type, /href="#type-lab"/)
  assert.equal(type.split('id="type-lab"').length, 2)
  for (const name of ["heading", "tracking", "column-width", "leading"]) {
    const radios = type.match(new RegExp(`<input[^>]*name="study-${name}"[^>]*>`, "g"))
    assert.equal(radios?.length, 3, name)
    assert.deepEqual(radios.map(input => input.includes("checked")), [false, true, false], name)
  }
})

test("Foundations starts with the release results and depth visible for comparison", () => {
  const section = html.split('id="foundations"')[1].split("</section>")[0]
  assert.match(section, /<button(?=[^>]*data-depth)[^>]*aria-pressed="true"/)
  assert.match(section, /<details open[^>]*>\s*<summary[^>]*>Check results/)
  assert.match(section, /Installed build untested/)
})

test("colour relationships starts with the low-contrast pair and offers both Ink alternatives", () => {
  const study = colour.split('id="colour-relationships"')[1].split("</section>")[0]
  assert.equal(study.match(/name="study-text-and-background"/g)?.length, 3)
  assert.match(study, /<output><strong>1\.01/)
  assert.match(study, /Too faint for body text/)
  assert.match(study, /Orange on Blue[\s\S]*Ink on Blue[\s\S]*Ink on Orange/)
  assert.match(study, /aria-pressed="false"[^>]*>Greyscale/)
})

test("colour modes pair the same roles and type specimens expose four measurements", () => {
  const panels = colour.split('id="colour-modes"')[1].split("</section>")[0].split('class="mode"').slice(1)
  assert.equal(panels.length, 2)
  const labels = panel => [...panel.matchAll(/<strong[^>]*>([^<]+)<\/strong>/g)].map(match => match[1])
  assert.equal(labels(panels[0]).length, 9)
  assert.deepEqual(labels(panels[0]), labels(panels[1]))
  const specimens = type.split('id="typography"')[1].split("</section>")[0]
  assert.equal(specimens.match(/data-specimen/g)?.length, 6)
  assert.equal(specimens.match(/<dd\b/g)?.length, 24)
})

test("the spacing reference renders ten actual-size bars and starts at the icon gap", () => {
  const scale = html.split('id="spacing-lab"')[1].split("</fieldset>")[0]
  const sizes = [4, 8, 12, 16, 24, 32, 48, 64, 96, 128]
  assert.equal(scale.match(/name="spacing-step"/g)?.length, sizes.length)
  assert.deepEqual([...scale.matchAll(/<i [^>]*style="width:(\d+)px"/g)].map(match => Number(match[1])), sizes)
  assert.match(scale, /<input(?=[^>]*name="spacing-step")(?=[^>]*value="8")[^>]*checked/)
})

test("the task index links seven families to working examples", () => {
  const index = html.split('aria-labelledby="families"')[1].split("</nav>")[0]
  assert.equal(index.match(/<strong>/g)?.length, 7)
  const links = [...index.matchAll(/href="([^"]*)#([^"]+)"/g)]
  assert.ok(links.length >= 14)
  for (const [, path, target] of links) assert.equal(example(path ? path.split("/")[1] : "components").split(' id="' + target + '"').length, 2, target)
})

test("studies render their starting points before hydration", () => {
  const release = html.split('id="result-study"')[1].split('id="input-examples"')[0]
  assert.match(release, /data-layout="Row"/)
  assert.match(release, /Installed build untested/)
  for (const state of ["Loading", "Empty", "Error", "Unavailable", "Success"]) assert.ok(release.includes(state))
  assert.ok(html.includes('id="icon-filter"'))
  assert.ok(html.includes("Copy JSX"))
  assert.ok(html.includes("var(--bw-action)"))
  const access = html.split('id="accessibility"')[1].split("</section>")[0]
  for (const name of ["Show targets", "200% text", "Remove colour", "Reduce motion", 'role="status"']) assert.ok(access.includes(name), name)
})

test("direct links land on one interactive section, even before client scripts run", () => {
  for (const [id, path] of Object.entries(routes)) {
    assert.ok(home.includes('href="/' + path + '/"'), path);
    assert.ok(home.includes('"#' + id + '":"/' + path + '/#' + id + '"'), id);
    assert.ok(!home.includes(' id="' + id + '"'));
    assert.match(example(path), new RegExp('<section[^>]* id="' + id + '"'));
  }
});

test("comparisons expose labelled choices and a live result for the sample form", () => {
  for (const name of ["heading", "tracking", "column-width", "leading", "project-names", "sample-result", "status-cue",
    "emphasis", "vertical-gaps", "sample-list", "layout", "feedback", "response-time"]) {
    const choices = (html + colour + type).match(new RegExp('<input[^>]*name="study-' + name + '"[^>]*>', "g")) ?? [];
    assert.ok(choices.length >= 2, "Restore the choices for " + name);
    assert.equal(choices.filter(choice => choice.includes("checked")).length, 1, name);
  }
  assert.match(html, /<span(?=[^>]*role="slider")(?=[^>]*aria-label="Gutter")[^>]*aria-valuetext="24 pixels"/);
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
