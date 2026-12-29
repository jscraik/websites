import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"
import { examples, lab, palettes, period, phase, record, shapes, stops, surfaces, tips } from "../src/components/gradients/recipes.ts"

test("the starting four pair each palette and shape with a different surface", () => {
  assert.equal(examples.length, 4)
  assert.equal(new Set(examples.map(x => x.name)).size, 4)
  assert.deepEqual(new Set(examples.map(x => x.palette)), new Set(palettes))
  assert.deepEqual(new Set(examples.map(x => x.shape)), new Set(shapes))
  assert.equal(new Set(examples.map(x => x.surface)).size, 4)
})

test("Colour shows all four examples in website and app sizes, plus the mixer", () => {
  const page = readFileSync(new URL("../dist/colour/index.html", import.meta.url), "utf8")
  for (const recipe of examples) {
    assert.ok(page.includes("Adjust " + recipe.name))
    for (const size of ["Website", "App"]) {
      assert.ok(page.includes([size, recipe.palette, recipe.shape, recipe.surface].join(" · ")))
    }
  }
  assert.equal(page.split('id="gradient-mixer"').length, 2)
  for (const value of [...palettes, ...shapes, ...surfaces]) assert.ok(page.includes(value), value)
})

test("all 160 recipes preserve their ordered brand stops and surface guidance", () => {
  const names = new Set()
  for (const palette of palettes) for (const shape of shapes) for (const surface of surfaces) {
    const result = record({ palette, shape, surface }, null, "Website")
    names.add([result.Palette, result.Shape, result.Surface].join("/"))
    assert.equal(result.Why, tips[surface])
    assert.ok(result.Why)
    assert.equal(result.Stops, stops[palette].join(" → "))
    assert.equal(stops[palette].length, 6)
    assert.equal(stops[palette][0], stops[palette].at(-1))
    assert.equal(result.Blend, "OKLab")
  }
  assert.equal(names.size, 160)
})

test("OKLab endpoints and motion wrap are stable", () => {
  assert.deepEqual(lab("#000000"), [0, 0, 0])
  const [lightness, a, b] = lab("#ffffff")
  assert.ok(Math.abs(1 - lightness) < 1e-6 && Math.abs(a) < 1e-6 && Math.abs(b) < 1e-6)
  assert.equal(period, 16_000)
  assert.equal(phase(0), phase(period))
  assert.equal(phase(2500), phase(period + 2500))
  assert.equal(phase(period / 2), Math.PI)
})
