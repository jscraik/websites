import assert from "node:assert/strict"
import { existsSync, readFileSync, readdirSync } from "node:fs"
import { test } from "node:test"
import ts from "typescript"
import { structureFindings } from "../../../scripts/lib/code-structure.mjs"
import { ids, isAgent, isDiagram, studies, sets, linkTo, limit, provider, settingName } from "../src/components/interaction-lab/studies.ts"
import { brief, keptIds, readCollection, selectView, toggle, visible } from "../src/components/interaction-lab/collection.ts"
import { direction } from "../src/components/interaction-lab/gestures.ts"
import { catalogue, matching, total } from "../src/components/interaction-lab/references.ts"
import { duration, positions } from "../src/components/interaction-lab/timing.ts"
import { plates } from "../src/components/interaction-lab/draw.ts"
import { pass, stepAt, frameAt } from "../src/components/interaction-lab/use-print.ts"

const read = file => readFileSync(new URL(file, import.meta.url), "utf8")
const directory = "../src/components/interaction-lab/"
const files = readdirSync(new URL(directory, import.meta.url)).filter(name => /\.tsx?$/.test(name))

for (const file of [...files.map(name => directory + name), "interaction-lab.test.mjs"]) {
  test("Lab structure · " + file, () => {
    const source = ts.createSourceFile(file, read(file), ts.ScriptTarget.Latest, true)
    assert.deepEqual(structureFindings(source), [])
  })
}

test("the two handovers share endpoints and keep the same positions when scrubbed backwards", () => {
  assert.deepEqual(positions(0), { ease: 0, spring: 0 })
  const quarter = positions(duration / 4)
  assert.ok(quarter.ease < quarter.spring)
  assert.deepEqual(positions(duration), { ease: 1, spring: 1 })
  assert.deepEqual(positions(duration / 4), quarter)
  assert.deepEqual(positions(0), { ease: 0, spring: 0 })
})

test("one distinct renderer per study in eight sets of six", () => {
  assert.equal(ids.length, 48)
  assert.equal(new Set(ids.map(id => studies[id].family)).size, 48)
  assert.deepEqual(Object.keys(plates), ids)
  assert.equal(new Set(Object.values(plates)).size, ids.length)
  assert.deepEqual(sets.flatMap(set => visible(set, {})), ids)
  for (const set of sets) assert.equal(visible(set, {}).length, 6)
  for (const id of ids) assert.ok(studies[id].start >= 0 && studies[id].start <= limit(id))
  assert.equal(selectView("material"), "Material")
  assert.equal(selectView("unknown"), "Signal")
  assert.equal(selectView("portrait-lab", "Kept"), "Kept")
  assert.equal(selectView("kept"), "Kept")
})

test("the printed reference library includes 84 unique links and every starting point", () => {
  const guide = read("../dist/foundations/index.html")
  const study = guide.split('id="taste-direction--102--horizonx-textures"')[1].split('id="taste-direction--103--interaction-lab"')[0]
  const links = [...study.matchAll(/href="(https:\/\/horizonx\.so\/textures\/[^"]+)"/g)].map(item => item[1])
  assert.equal(links.length, 84)
  assert.equal(new Set(links).size, 84)
  for (const id of ids.filter(id => provider(id) === "HorizonX")) {
    assert.ok(study.includes(studies[id].family), id)
    assert.ok(links.includes(linkTo(id)), id)
  }
})

test("find a study by print, family or credited preset across sets", () => {
  const sources = catalogue(read("../../../packages/brand-kit/taste/DIRECTION.md"))
  assert.equal(total(sources), 96)
  const links = Object.values(sources).flat().map(ref => ref.url)
  assert.equal(new Set(links).size, 96)
  for (const id of ids.filter(id => !isDiagram(id))) assert.ok(sources[id].some(ref => ref.url === linkTo(id)), id)
  assert.deepEqual(matching(sources, "  Warm PRESS ").found, ["register"])
  assert.equal(matching(sources, "Warm Press").rows.register.length, 1)
  assert.deepEqual(matching(sources, "silver hound").found, ["moth"])
  assert.deepEqual(matching(sources, "Riso Glow").rows.register, sources.register)
  assert.deepEqual(matching(sources, "Brain waves").found, ["folds"])
  assert.deepEqual(matching(sources, "missing").found, ["handover"])
  assert.deepEqual(matching(sources, "missing99").found, [])
})

test("motion studies use the private notes and can be kept alongside textures", () => {
  const sources = catalogue(read("../../../packages/brand-kit/taste/DIRECTION.md"))
  const diagrams = visible("Diagrams", {})
  assert.deepEqual(matching(sources, "rive").found, diagrams)
  assert.equal(selectView("diagrams"), "Diagrams")
  for (const id of diagrams) {
    assert.deepEqual(sources[id], [])
    assert.equal(linkTo(id), "/foundations/#taste-direction--104--rive-diagrams")
  }
  const { json } = brief({ moth: 1, layers: 74 }, "Keep the lift.")
  assert.deepEqual(JSON.parse(json).picks.map(row => row.percent), [1, 74])
})

test("each loop credits one Scroll Shaders reference in Foundations and the brief", () => {
  const sources = catalogue(read("../../../packages/brand-kit/taste/DIRECTION.md"))
  const guide = read("../dist/foundations/index.html").split('id="taste-direction--105--scroll-shaders"')[1]
  const loops = visible("Loops", {})
  assert.deepEqual(matching(sources, "scroll shaders").found, loops)
  assert.deepEqual(matching(sources, "cobalt cathedral").found, ["beams"])
  assert.equal(selectView("loops"), "Loops")
  for (const id of loops) {
    assert.match(linkTo(id), /^https:\/\/scrollshaders\.com\//)
    assert.equal(sources[id].length, 1)
    assert.ok(guide.includes('href="' + linkTo(id) + '"'))
    assert.ok(brief({ [id]: 0 }, "").markdown.includes(linkTo(id)))
  }
})

test("loops advance in one direction and close from an arbitrary frame", () => {
  for (const id of visible("Loops", {})) {
    assert.equal(frameAt(id, 83, 0), 83)
    assert.equal(frameAt(id, 83, pass / 4), 8)
    assert.equal(frameAt(id, 83, pass), 83)
    let still = 83
    for (let i = 0; i < 10; i++) still = stepAt(id, still)
    assert.equal(still, 83)
  }
  assert.equal(stepAt("layers", 98), 100)
  assert.equal(stepAt("layers", 100), 0)
  assert.equal(Math.round(frameAt("layers", 84, pass)), 84)
})

test("the fictional cover review has six distinct public references", () => {
  const sources = catalogue(read("../../../packages/brand-kit/taste/DIRECTION.md"))
  const guide = read("../dist/foundations/index.html").split('id="taste-direction--106--affectui"')[1]
  const examples = visible("Agents", {})
  assert.deepEqual(matching(sources, "affectui").found, examples)
  assert.deepEqual(matching(sources, "Tool Call Card").found, ["crop"])
  assert.equal(selectView("agents"), "Agents")
  for (const id of examples) {
    assert.ok(isAgent(id))
    assert.match(linkTo(id), /^https:\/\/www\.affectui\.com\/components\//)
    assert.equal(sources[id].length, 1)
    assert.ok(guide.includes('href="' + linkTo(id) + '"'))
  }
})

test("a kept example records its sample state separately from a printed effect", () => {
  const saved = readCollection('{"crop":2,"verdict":2,"trace":9,"pack":3,"handover":-1,"water":42}')
  assert.deepEqual(saved, { crop: 2, verdict: 2, pack: 3, water: 42 })
  assert.equal(settingName("crop", 2), "Reframe")
  assert.equal(settingName("verdict", 0), "Undecided")
  const { markdown, json } = brief(saved, "Keep the frame.")
  const [water, crop, pack, verdict] = JSON.parse(json).picks
  assert.equal(water.percent, 42)
  assert.equal(crop.choice, "Reframe")
  assert.equal(pack.choice, "All three")
  assert.ok(verdict.sample && verdict.choice === "Accept" && !("percent" in verdict))
  assert.match(markdown, /Sample review · Accept/)
  assert.match(markdown, /36 pixels/)
})

test("taps tolerate a little movement without stealing a vertical scroll", () => {
  assert.equal(direction(4, -6, 10), "tap")
  assert.equal(direction(10, 1, 10), "scrub")
  assert.equal(direction(-2, 0, 2), "scrub")
  assert.equal(direction(8, -12, 10), "scroll")
  assert.equal(direction(-22, 22, 10), "scroll")
})

test("new, saved, removed and invalid settings remain separate", () => {
  const empty = readCollection(null)
  assert.deepEqual(visible("Kept", empty), [])
  const first = toggle(empty, "orbit", 0)
  const both = toggle(first, "folds", 100)
  assert.deepEqual(visible("Kept", both), ["folds", "orbit"])
  assert.deepEqual(keptIds(first), ["orbit"])
  assert.deepEqual(toggle(both, "orbit", 11), { folds: 100 })
  assert.deepEqual(readCollection(JSON.stringify(both)), both)
  assert.deepEqual(readCollection('{"other":12,"tide":"1","orbit":101,"foil":-1,"panes":0.5,"moth":17}'), { moth: 17 })
  assert.deepEqual(readCollection("[]"), {})
  assert.throws(() => readCollection("{"), SyntaxError)
})

test("the handover uses only the chosen settings and the reader’s words", () => {
  const { json, markdown } = brief({ tide: 0, press: 96 }, "Keep the blue edge.")
  const { picks, notes } = JSON.parse(json)
  assert.equal(notes, "Keep the blue edge.")
  assert.deepEqual(picks.map(p => p.percent), [0, 96])
  assert.ok(markdown.includes(notes))
  assert.ok(!markdown.includes(studies.folds.title))
  for (const item of picks) {
    assert.ok(markdown.includes(item.title))
    assert.ok(markdown.includes(item.dial + " " + item.percent + "%"))
    assert.ok(markdown.includes(item.source))
  }
})

test("Art Direction hosts every study and its original links in one lab", () => {
  const page = read("../dist/art-direction/index.html")
  assert.match(page, /<h1>Interaction lab<\/h1>/)
  assert.match(page, /class="il-workbench"/)
  assert.doesNotMatch(page, /(?:src|poster)="https?:\/\//)
  assert.ok(!existsSync(new URL("../src/pages/interaction-lab.astro", import.meta.url)))
  assert.ok(!read("../dist/index.html").includes('href="/interaction-lab/'))
  for (const id of ["textures", "release-print", "coded-brain", "kinetic-type", "animation-and-video", "portrait-lab"]) {
    assert.ok(page.includes('href="#' + id + '"'), id)
    assert.ok(page.includes('data-art-panel="' + id + '"'), id)
    assert.equal(page.split('id="' + id + '"').length, 2, id)
  }
  const fallback = page.match(/<noscript>([\s\S]*?)<\/noscript>/)[1]
  for (const id of ids) assert.ok(fallback.includes(linkTo(id)), id)
})
