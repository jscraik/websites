import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"
import { amount, initial, matches, parseViews, priceLabel, samples, start, update, viewName } from "../src/components/product-table/inventory.ts"

test("the product table is a Components example with a keyboard-scrollable region", () => {
  const html = readFileSync(new URL("../dist/components/index.html", import.meta.url), "utf8")
  assert.equal(html.split('id="product-table"').length, 2)
  assert.ok(html.includes('href="#product-table"'))
  assert.match(html, /role="region" aria-label="Print shop products, scroll for more columns" tabindex="0"/i)
  for (const item of samples) assert.ok(html.includes(item.name))
  assert.doesNotMatch(readFileSync(new URL("../dist/art-direction/index.html", import.meta.url), "utf8"), /id="product-table"/)
})

test("stock is a whole number and prices are exact pence", () => {
  for (const value of ["", " ", "-1", "1e3", "12.999", "10000", "£1", "Infinity"]) {
    assert.equal(amount("stock", value), null)
    assert.equal(amount("price", value), null)
  }
  assert.equal(amount("stock", "0"), 0)
  assert.equal(amount("stock", "3.1"), null)
  assert.equal(amount("price", "0.29"), 29)
  assert.equal(amount("price", "19,9"), 1990)
  assert.equal(priceLabel(1990), "£19.90")
})

test("a category count honours the other filters and zero counts as under ten", () => {
  const low = { ...initial, stock: "Under 10" }
  const names = filter => samples.filter(item => matches(item, filter)).map(item => item.name)
  assert.deepEqual(names(low), ["Index", "Orbit", "Signal", "Relay"])
  assert.deepEqual(names({ ...low, categories: ["Print", "Card"] }), ["Orbit", "Relay"])
  assert.deepEqual(names({ ...low, group: "Drafts", stock: "Sold out" }), ["Signal"])
  assert.deepEqual(names({ ...low, group: "Archived" }), [])
  assert.ok(matches({ ...samples[1], stock: 10 }, { ...initial, stock: "10 or more" }))
})

test("a saved view holds filter rules, never the edited product rows", () => {
  const saved = { ...initial, name: "Low stock", stock: "Under 10", categories: ["Book"] }
  const json = JSON.stringify([{ ...saved, products: samples }, null, {}, saved, { ...saved, name: "All" }])
  assert.deepEqual(parseViews(json), [saved])
  assert.equal(viewName(" low   STOCK ", [saved]), "")
  assert.equal(viewName("  Drafts ", []), "")
  assert.deepEqual(parseViews("broken"), [])
  assert.deepEqual(parseViews('[{"categories":"Print","name":"Invalid","group":"All","stock":"Under 10"}]'), [])
  assert.deepEqual(parseViews("null"), [])
})

test("an inline edit leaving the current view also clears that selection", () => {
  const filter = { ...initial, stock: "Under 10" }
  const selected = ["B02", "P03"]
  const edit = { type: "change", ids: ["B02"], patch: { stock: 10 }, filter, status: "Saved." }
  const next = update({ ...start, selected }, edit)
  assert.deepEqual(next.selected, ["P03"])
  assert.equal(next.items[1].stock, 10)
  assert.deepEqual(update(next, { type: "undo" }).items, samples)
  assert.equal(samples[1].stock, 7)
})

test("bulk edits only change the selected products and archiving is reversible", () => {
  const selected = ["P01", "B05"]
  const edit = { type: "change", ids: selected, filter: initial, status: "Saved." }
  const next = update({ ...start, selected }, { ...edit, patch: { price: 299 } })
  assert.deepEqual(next.items.filter(item => item.price === 299).map(item => item.id), selected)
  const archived = update(next, { ...edit, patch: { archived: true } })
  assert.deepEqual(archived.selected, [])
  assert.equal(archived.items.filter(item => matches(item, initial)).length, samples.length - 2)
  const restored = update(archived, { ...edit, filter: { ...initial, group: "Archived" }, patch: { archived: false } })
  assert.equal(restored.items.filter(item => matches(item, initial)).length, samples.length)
  assert.equal(restored.items[0].price, 299)
  assert.deepEqual(update(archived, { type: "reset" }).items, samples)
})
