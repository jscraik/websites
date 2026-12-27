import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"
import { contrast, ratioLabel } from "../../../packages/brand-kit/lib/contrast.ts"
import { readDesign } from "../../../packages/brand-kit/scripts/theme.mjs"
import { emphasisRecord, inks, message, placements } from "../src/components/colour-emphasis.ts"
import { release } from "../src/components/release-evidence.ts"
import { markdown, rows } from "../src/components/study-record.ts"

const read = path => readFileSync(new URL(path, import.meta.url), "utf8")
const colour = read("../dist/colour/index.html")
const purpose = read("../dist/purpose/index.html")

test("the name has one account in Purpose and a working link from the coded brain", () => {
  const id = "why-i-called-it-brainwav"
  assert.equal(purpose.split(`id="${id}"`).length, 2)
  const section = purpose.split(`id="${id}"`)[1].split("</section>")[0]
  assert.match(section, /Jamie Scott Craik.*<strong>brain<\/strong>.*<strong>AI<\/strong>.*<strong>wav<\/strong>/s)
  assert.ok(read("../dist/art-direction/index.html").includes(`href="/purpose/#${id}"`))
})

test("Messaging preserves the two CLI package names and commands", () => {
  const page = read("../dist/messaging/index.html")
  for (const [name, pkg] of [["rSearch", "@brainwav/rsearch"], ["wSearch", "@brainwav/wsearch-cli"]]) {
    assert.ok(page.includes(`<strong>${name}</strong>`))
    assert.ok(page.includes(`<code>${name.toLowerCase()}</code>`))
    assert.ok(page.includes(`<code>${pkg}</code>`))
  }
})

test("the three agent documents scope layouts separately and all eight portfolio entries resolve", () => {
  const page = read("../dist/foundations/index.html")
  const ids = ["design-file--choose-a-layout-for-the-brief", "taste-direction--choose-the-layout-for-the-reader",
    "taste-decisions--layout-scope", "taste-direction--the-coded-brain"]
  const entries = [...page.matchAll(/href="#(taste-direction--(?:01|02|68|69|7[0-3])--[^"]+)"/g)]
  assert.equal(new Set(entries.map(match => match[1])).size, 8)
  for (const id of [...ids, ...entries.map(match => match[1])]) {
    assert.ok(page.includes(`href="#${id}"`), id)
    assert.equal(page.split(`id="${id}"`).length, 2, id)
  }
})

test("the ratio label never rounds a failing sample up to the threshold", () => {
  const { colors } = readDesign()
  assert.equal(contrast("#777777", "#ffffff"), "4.47")
  assert.equal(ratioLabel(4.496), "4.49")
  assert.equal(ratioLabel(4.5), "4.50")
  assert.equal(contrast(colors["ai-orange"], colors.blue), "1.01")
  for (const [ink, field] of [["ink", "blue"], ["ink", "ai-orange"], ["blue", "ai-orange"]]) {
    assert.ok(colour.includes(contrast(colors[ink], colors[field]) + ":1"))
  }
})

function applyComparison(record, target) {
  const result = { ...inks("Action") }
  const changed = record["Action → " + target]
  for (const [key, { from, to }] of Object.entries(changed)) {
    assert.equal(from, result[key])
    assert.notEqual(to, from)
    result[key] = to
  }
  assert.deepEqual(result, inks(target))
}

test("every orange placement keeps both outcomes and exports only the settings that change", () => {
  assert.deepEqual(placements, ["Artwork", "Action", "All three"])
  for (const choice of placements) for (const grey of [false, true]) {
    const record = JSON.parse(JSON.stringify(emphasisRecord(choice, grey)))
    assert.ok(record.Why && record["Anti-pattern"])
    assert.equal(record.Selected, choice)
    assert.equal(record.Filter, grey ? "grayscale(1)" : "none")
    assert.equal(record.Local, message.local)
    assert.equal(record.Installed, message.installed)
    for (const [key, value] of Object.entries(inks(choice))) assert.equal(record[key + " setting"], value)
    applyComparison(record, choice === "Artwork" ? choice : "All three")
    assert.equal(markdown(record).split("\n").length, rows(record).length)
  }
})

test("the handover and the two paths agree on the evidence and the next action", () => {
  const examples = purpose.match(/<dl class="traits">([\s\S]+?)<\/dl>/)[1]
  const traits = [...examples.matchAll(/<dt>([^<]+)<\/dt><dd><strong>([^<]+)<\/strong>/g)]
  assert.deepEqual(traits.map(([, name]) => name), ["Curious", "Precise", "Candid", "Patient", "Practical"])
  const wording = Object.fromEntries(traits.map(([, name, text]) => [name, text]))
  assert.ok(wording.Precise.includes(release.version))
  assert.equal(wording.Candid, release.local + ". " + release.installed + ".")
  assert.equal(wording.Practical, release.action + ". " + release.instruction)
  for (const phrase of [release.local, release.version, release.installed, release.action, release.instruction]) {
    assert.ok(colour.includes(phrase), phrase)
  }
  assert.ok(purpose.includes('href="/colour/#colour-emphasis"') && colour.includes('id="colour-emphasis"'))
  assert.ok(colour.includes('href="/purpose/#personality-title"') && purpose.includes('id="personality-title"'))
  assert.ok(purpose.includes('href="/art-direction/#release-print"') && read("../dist/art-direction/index.html").includes('id="release-print"'))
})

test("the traits link in Foundations reaches the open example on Purpose exactly once", () => {
  const foundations = read("../dist/foundations/index.html")
  assert.match(foundations, /href="\/purpose\/#personality">five existing traits<\/a>/)
  assert.equal(purpose.match(/id="personality"/g)?.length, 1)
  assert.match(purpose, /<section id="personality"[^>]*aria-labelledby="personality-title"/)
})

test("the transcript keeps the same five examples and the source labels when rows stack", () => {
  const table = purpose.match(/<table class="trait-table"[^>]*>([\s\S]*?)<\/table>/)[1]
  const labels = [...table.matchAll(/<th scope="col">([^<]+)<\/th>/g)].map(([, text]) => text)
  const traits = [...table.matchAll(/<th scope="row">([^<]+)<\/th>/g)].map(([, name]) => name)
  const examples = purpose.match(/<dl class="traits">([\s\S]+?)<\/dl>/)[1]
  assert.deepEqual(traits, [...examples.matchAll(/<dt>([^<]+)<\/dt>/g)].map(([, name]) => name))
  assert.deepEqual(labels, ["Trait", "Show it", "Avoid", "Why"])
  const stacked = [...table.matchAll(/<span aria-hidden="true">([^<]+)<\/span>/g)].map(([, text]) => text)
  assert.deepEqual(stacked, traits.flatMap(() => labels.slice(1)))
})

test("keyboard opening and reduced motion do not wait for the accordion height or visibility", () => {
  const styles = read("../../../packages/brand-kit/ui/theme.css")
  const key = '[data-slot="accordion-item"]:not(:has(:focus-visible))'
  const transitions = styles.split("\n").filter(line => line.includes("transition: grid-template-rows"))
  assert.ok(transitions.every(line => styles.slice(0, styles.indexOf(line)).split("{").at(-2).includes(key)))
  const reduced = styles.split("@media (prefers-reduced-motion: reduce)").at(-1).split("\n}")[0]
  assert.doesNotMatch(reduced, /transition-property:[^;]*\bvisibility\b/)
  const settings = read("../src/components/StudySettings.tsx")
  assert.match(settings, /<AccordionContent>\s*<div className="study-copy">\s*<CopyButton[^>]*Copy Markdown[^>]*>\s*<CopyButton[^>]*Copy JSON/)
})
