import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { test } from "node:test"

const read = path => readFileSync(new URL("../../../" + path, import.meta.url), "utf8")
const kit = path => read("packages/brand-kit/" + path)
const portfolio = read("BRAND_GUIDELINES.md")
const design = kit("DESIGN.md")
const guide = kit("BRAND-GUIDE.md")
const tokens = JSON.parse(read("src/styles/brand-tokens.json"))

function section(text, heading) {
  const start = text.indexOf(heading + "\n")
  assert.notEqual(start, -1, heading)
  return text.slice(start + heading.length + 1).split(/^#{1,3} /m)[0]
}

test("the public contract names the consumed token version and keeps the private kit separate", () => {
  const contract = section(portfolio, "## Canonical System")
  assert.ok(contract.includes("version " + tokens.system.version + " of"))
  assert.ok(contract.includes(tokens.system.canonical_source))
  assert.ok(contract.includes(tokens.system.decision_contract))
  assert.match(contract, /packages\/brand-kit\/DESIGN\.md#decision-scope/)
  assert.match(section(design, "## Decision scope"), /BRAND_GUIDELINES\.md#canonical-system/)
})

test("the rejected portrait treatment agrees with the decision log", () => {
  const rejected = section(design, "## Decision scope").split("\n").find(row => row.startsWith("| Rejected |"))
  const treatment = "A cut-out of Jamie’s photo on a flat blue block"
  assert.ok(kit("taste/DECISIONS.md").includes(treatment))
  assert.equal(rejected?.split("|")[3].trim(), treatment + ".")
  assert.match(design, /Do not cut it out of its background/)
})

test("the selected navigation block agrees with each site and keeps independent keyboard focus", () => {
  const css = read("src/styles/light-theme.css")
  const theme = kit("ui/theme.css")
  const selected = /current navigation block is (\w+)/
  const current = section(portfolio, "### Navigation").match(selected)?.[1]
  const studio = section(design, "### Header, footer and detail").match(selected)?.[1]
  assert.equal(current, "Orange")
  assert.equal(studio, "Blue")
  assert.match(css, /\.block-header li a\[aria-current="page"\]\s*\{\s*background: var\(--light-orange\)/)
  assert.match(css, /aria-current="page"\]:focus-visible\s*\{\s*outline-color:/)
  assert.match(theme, /data-for="brainwav"\] li \[aria-current="page"\]\s*\{\s*background: var\(--bw-blue\)/)
  assert.match(read("src/components/BlockHeader.astro"), /aria-current=\{isCurrent\(href\)/)
})

test("Motion belongs to the private guide and its lab, independently of the portfolio", () => {
  const libraries = section(design, "### Libraries")
  const app = JSON.parse(read("apps/brand/package.json"))
  const timing = "apps/brand/src/components/interaction-lab/timing.ts"
  const usesMotion = existsSync(new URL("../../../" + timing, import.meta.url)) && /from ["']motion["']/.test(read(timing))
  assert.equal(Boolean(app.dependencies.motion), usesMotion)
  assert.match(libraries, /apps\/brand\/package\.json\) for Motion/)
  assert.doesNotMatch(design, /Motion[^.\n]*not installed/i)
  assert.equal(JSON.parse(read("package.json")).dependencies?.motion, undefined)
  assert.equal(app.dependencies.electron, undefined)
})

test("character shading is scoped to covers while guide backgrounds remain experiments", () => {
  const covers = section(guide, "### Cover images")
  assert.equal(covers.match(/!\[Cover:/g)?.length, 4)
  assert.match(covers, /cover studies, shade with characters only/i)
  assert.match(covers, /leave out gradients and glows/i)
  const experiment = guide.split("\n").find(line => /gradients.*experiments in the private guide/i.test(line))
  assert.match(experiment, /experiments in the private guide/i)
  assert.match(experiment, /control fills and status colours unchanged/i)
  assert.match(kit("taste/DIRECTION.md"), /#compare-an-effect-in-context|### Compare an effect in context/)
})

test("the type pairing belongs to the adopted brand and leaves Foundation for universal checks", () => {
  const library = kit("taste/README.md")
  assert.match(library, /^\| Brand standard \| .*Newsreader and Geist.*as Brand\./m)
  assert.doesNotMatch(library, /^\| Foundation \|/m)
  assert.match(section(design, "## Decision scope"), /Foundation \| A principle to check on every project/)
  for (const doc of [portfolio, design, library]) {
    assert.match(doc, /“Always” and “Never” panels.*identity/)
  }
})

test("private keyboard mappings remain proposals with ordinary routes to both tasks", () => {
  const trial = section(kit("taste/DIRECTION.md"), "## Private keyboard experiment")
  assert.match(trial, /Projects on Home.*Control in a case study.*Both mappings are proposals/)
  assert.match(trial, /live portfolio unchanged/)
  assert.match(trial, /ordinary links and controls/)
  assert.match(section(kit("taste/DECISIONS.md"), "## Recording scope"), /#private-keyboard-experiment\) is an Experiment/)
  assert.match(kit("taste/PROJECT-BRIEF.md"), /trial permits.*approve production use/)
})

test("decision scope stays distinct from the evidence scale and is recorded in each brief", () => {
  const scope = section(design, "## Decision scope")
  const rows = [...scope.matchAll(/^\| (\w+) \|/gm)].map(row => row[1])
  assert.deepEqual(rows.slice(1), ["Foundation", "Brand", "Project", "Preference", "Experiment", "Rejected"])
  for (const file of ["README", "DECISIONS", "PROJECT-BRIEF"]) {
    assert.ok(kit("taste/" + file + ".md").includes("../DESIGN.md#decision-scope"), file)
  }
  const prompts = section(kit("taste/PROJECT-BRIEF.md"), "### Record which decisions carry over")
  for (const field of ["surface and scope", "Source and version", "Decision maker and status", "How to verify"]) {
    assert.ok(prompts.includes(field), field)
  }
})

test("the built Foundations reader can follow the decision and review links", () => {
  const html = read("apps/brand/dist/foundations/index.html")
  for (const id of ["design-file--decision-scope", "taste-decisions--recording-scope",
    "taste-brief--record-which-decisions-carry-over", "design-file--ui-critique-and-cleanup"]) {
    assert.equal(html.split('id="' + id + '"').length, 2, id)
    assert.ok(html.includes('href="#' + id + '"'), id)
  }
})

test("the decision prompts can be read in sequence without panning across a table", () => {
  const html = read("apps/brand/dist/foundations/index.html")
  const prompts = html.split('id="taste-brief--record-which-decisions-carry-over"')[1].split("<h4")[0]
  assert.doesNotMatch(prompts, /<table\b/)
  assert.equal(prompts.match(/<li\b/g)?.length, 4)
})
