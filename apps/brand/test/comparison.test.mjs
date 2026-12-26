import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"
import { differences, markdown, rows } from "../src/components/study-record.ts"
import { initial, paperVersion, plateFields, revise, settings, treatments, visible } from "../src/components/portrait-study.ts"

test("the original stays pinned until the reader changes it, even across print and shader selections", () => {
  const comparison = revise(initial, { seam: 37, paper: "Paper", size: 48, screen: true })
  assert.deepEqual(visible(comparison), ["Halftone", "Original"])
  const pinned = revise(comparison, { reference: "Mixed media" })
  const other = revise(pinned, { treatment: "Glyphs" })
  assert.deepEqual(other, { ...comparison, treatment: "Glyphs", reference: "Mixed media", screen: false })
  assert.deepEqual(revise(other, initial), initial)
  assert.deepEqual(visible(revise({ ...initial, treatment: "Original" }, { seam: 50 })), ["Original", "Halftone"])
})

test("the renderer version can be reproduced from the package lock", () => {
  const lock = JSON.parse(readFileSync(new URL("../../../package-lock.json", import.meta.url)))
  assert.equal(lock.packages["node_modules/@paper-design/shaders-react"].version, paperVersion)
})

test("only the drawn plate samples the grid set by Columns in a mixed shader comparison", () => {
  const pair = { ...initial, screen: true, reference: "Mixed media", seam: 50, density: 120 }
  const record = settings(pair)
  assert.deepEqual(record.Changes["Sample grid"], { from: "512 × 512", to: "120 × 120" })
  assert.deepEqual(record.Changes["Sample step (px)"], { from: 16, to: 4 })
  assert.deepEqual(settings({ ...pair, density: 72 }).Changes["Sample step (px)"], { from: 16, to: 2 })
  assert.equal(settings({ ...pair, seam: 100 })["Sample step (px)"], 16)
})

function checkRows(record) {
  const json = JSON.parse(JSON.stringify(record))
  const parsed = markdown(record).split("\n").map(line => line.match(/^- \*\*(.+)\*\* `(.*)`$/).slice(1))
  assert.deepEqual(rows(json), parsed)
}

function replay(study) {
  const record = settings(study)
  const [left, right] = visible(study).map(name => plateFields(name, study))
  assert.ok(record.Why && record["Anti-pattern"])
  checkRows(record)
  if (!right) return assert.equal(record.Changes, undefined)
  const replayed = { ...left }
  for (const [name, { from, to }] of Object.entries(record.Changes)) {
    assert.equal(from, left[name] ?? null)
    assert.notEqual(from, to)
    if (to === null) delete replayed[name]
    else replayed[name] = to
  }
  assert.deepEqual(replayed, right)
}

test("every distinct pair exports just its changes at 1%, 50% and 99%, and one plate at either end", () => {
  for (const treatment of treatments) for (const reference of treatments) {
    if (treatment === reference) continue
    for (const seam of [0, 1, 50, 99, 100]) {
      const print = revise(initial, { treatment, reference, seam })
      replay(print)
      replay(revise(print, { screen: true }))
    }
  }
})

test("changing a hidden control never changes the visible recipe", () => {
  const study = { ...initial, reference: "Dither", seam: 100 }
  assert.deepEqual(settings(study), settings({ ...study, method: "Error diffusion" }))
  const screen = { ...study, screen: true }
  assert.deepEqual(settings(screen), settings({ ...screen, pixelSize: 4 }))
  assert.deepEqual(settings({ ...screen, seam: 0 }), settings({ ...screen, seam: 0, dotSize: 70 }))
  const photo = { ...initial, seam: 0 }
  assert.deepEqual(settings(photo), settings({ ...photo, contrast: 90, paper: "Blue", screen: true }))
  assert.deepEqual(differences({ count: 0, shown: false }, {}), {
    count: { from: 0, to: null }, shown: { from: false, to: null },
  })
})
