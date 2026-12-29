import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"
import { sections, example } from "../src/components/component-examples/catalogue.ts"
import { checkFile, codeState, demoCode, flip, monthFor, nextDay, sortedBy, team, timeText } from "../src/components/component-examples/model.ts"

const html = page => readFileSync(new URL("../dist/" + page + "/index.html", import.meta.url), "utf8")

test("each studio example has a unique target inside Components", () => {
  const components = html("components")
  const art = html("art-direction")
  const ids = sections.flatMap(s => s.examples.map(([slug]) => "component-" + slug))
  assert.equal(ids.length, 18)
  assert.equal(new Set(ids).size, 18)
  ids.forEach((id, index) => {
    assert.equal(example(index).id, id)
    assert.equal(components.split('id="' + id + '"').length, 2, id)
    assert.ok(components.includes('href="#' + id + '"'), id)
    assert.ok(!art.includes('id="' + id + '"'), id)
  })
})

test("upload sample checks name and size only, including the upper boundary", () => {
  const valid = { name: "Tide.PDF", size: 10_000_000 }
  assert.equal(checkFile(valid), "")
  for (const name of ["a.jpeg", "a.JPG", "proof.png"]) assert.equal(checkFile({ name, size: 1 }), "")
  assert.match(checkFile({ ...valid, size: 0 }), /empty/)
  assert.match(checkFile({ ...valid, size: valid.size + 1 }), /10 MB/)
  assert.match(checkFile({ ...valid, name: "Tide.pdf.html" }), /Choose/)
})

test("sample code, reversible tags and timer labels", () => {
  assert.match(codeState("26410"), /six digits/)
  assert.match(codeState("26410a"), /six digits/)
  assert.match(codeState("000000"), /match/)
  assert.equal(codeState(demoCode), "")
  assert.deepEqual(flip(flip(["Proof"], "Type"), "Type"), ["Proof"])
  assert.deepEqual([0, 9, 30, 60].map(timeText), ["00:00", "00:09", "00:30", "01:00"])
})

test("month starts on Monday and keyboard movement crosses years and leap days", () => {
  assert.equal(monthFor(0).label, "January 2027")
  assert.equal(monthFor(0).skip, 4)
  assert.equal(monthFor(1).skip, 0)
  assert.equal(monthFor(1).length, 28)
  assert.equal(monthFor(13).dates.at(-1), 29)
  assert.deepEqual(nextDay(0, 1, -1), { offset: -1, day: 31 })
  assert.deepEqual(nextDay(13, 23, 7), { offset: 14, day: 1 })
  assert.deepEqual(nextDay(14, 1, -7), { offset: 13, day: 23 })
})

test("studio team sorts minutes numerically and keeps the original fixture order", () => {
  const original = team.map(member => member.name)
  assert.deepEqual(sortedBy("minutes", false).map(member => member.minutes), [3, 8, 17, 32])
  assert.deepEqual(sortedBy("minutes", true).map(member => member.minutes), [32, 17, 8, 3])
  assert.equal(sortedBy("name", false)[0].name, "Asha Shah")
  assert.equal(sortedBy("status", false)[0].status, "Ready")
  assert.deepEqual(team.map(member => member.name), original)
})
