import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { test } from "node:test"
import { dither, printProof } from "../src/components/portrait-print.ts"
import { markdown, rows } from "../src/components/study-record.ts"
import { dots, initial, pixels, settings, shader, supportsPaper } from "../src/components/portrait-study.ts"

const output = new URL("../dist/", import.meta.url)
const chapter = readFileSync(new URL("art-direction/index.html", output), "utf8")
const [before, lab] = chapter.split('id="portrait-lab"')
const study = lab.split("</section>")[0]

test("the chapter links to a lazy portrait with a local photograph before hydration", () => {
  assert.ok(before.includes('href="#portrait-lab"'))
  assert.match(before.split("<astro-island").at(-1), /client="seen"/)
  const image = study.match(/<img [^>]*src="\/([^"]+)"[^>]*>/)
  assert.match(image[0], /loading="lazy"/)
  assert.ok(existsSync(new URL(image[1], output)))
  assert.ok(study.includes("Jamie Scott Craik"))
  assert.ok(lab.includes('class="ch-next" href="/foundations/"'))
})

test("a reader can identify the six treatments, both proof sizes and the settings", () => {
  assert.ok(study.includes("Print settings"))
  for (const name of ["Original", "Halftone", "Dither", "ASCII", "Glyphs", "Mixed media", "48 px", "96 px"]) {
    assert.ok(study.includes(`>${name}</button>`), name)
  }
})

test("the shader is optional and the chapter does not preload its renderer", () => {
  assert.ok(study.includes("Paper shaders"))
  assert.doesNotMatch(chapter, /<link [^>]*href="[^"]*(?:PaperPortrait|shader-mount)\./)
  assert.equal(initial.screen, false)
  for (const name of ["Halftone", "Dither"]) assert.ok(supportsPaper(name))
  for (const name of ["Original", "ASCII", "Glyphs", "Mixed media"]) assert.equal(supportsPaper(name), false)
})

test("Bayer repeats the same threshold tile and covers every sixteenth of the tonal range", () => {
  for (let level = 0; level <= 16; level++) {
    const print = dither(new Float32Array(8 * 8).fill(level / 16), 8, "Bayer")
    assert.equal(print.reduce((sum, mark) => sum + mark, 0), level * 4)
    print.forEach((mark, i) => assert.equal(mark, print[i % 4 + (Math.floor(i / 8) % 4) * 8]))
  }
})

test("diffusion passes error to neighbours without wrapping across a row boundary", () => {
  const spread = (width, samples) => [...dither(Float32Array.from(samples), width, "Error diffusion")]
  assert.deepEqual(spread(2, [.25, .4, .3, .5]), [0, 1, 0, 0])
  assert.deepEqual(spread(3, [0, 0, .49, .48, 0, 0]), [0, 0, 0, 0, 0, 0])
  assert.deepEqual(spread(1, [.48, .4, .6, .4]), [0, 1, 0, 1])
})

test("comparing the two dither patterns preserves the source and only uses two inks", () => {
  const gradient = Float32Array.from({ length: 64 }, (_, i) => i / 63)
  const source = gradient.slice()
  const ordered = dither(gradient, 8, "Bayer")
  const diffused = dither(gradient, 8, "Error diffusion")
  assert.notDeepEqual(ordered, diffused)
  assert.deepEqual(gradient, source)
  for (const print of [ordered, diffused]) {
    assert.deepEqual(new Set(print), new Set([0, 1]))
    assert.equal(print.length, source.length)
  }
})

test("the proof keeps the same split as the cover, without fitting the whole right image into the gap", () => {
  const calls = []
  const pen = { drawImage: (...args) => calls.push(args) }
  const proof = { width: 192, getContext: () => pen }
  const left = { width: 1280 }, right = { width: 1280 }
  for (const seam of [null, 0, 25, 50, 100]) {
    calls.length = 0
    printProof(proof, left, right, seam)
    assert.deepEqual(calls[0], [left, 0, 0, 192, 192])
    const x = 1280 * seam / 100, dx = 192 * seam / 100
    const expected = [right, x, 0, 1280 - x, 1280, dx, 0, 192 - dx, 192]
    assert.deepEqual(calls.slice(1), seam === null || seam === 100 ? [] : [expected])
  }
})

test("a missing drawing surface fails explicitly and the next usable surface draws again", () => {
  const proof = { width: 192, getContext: () => null }
  assert.throws(() => printProof(proof, {}, {}, null), /Canvas unavailable/)
  let painted = false
  proof.getContext = () => ({ drawImage() { painted = true } })
  printProof(proof, {}, {}, null)
  assert.equal(painted, true)
})

test("the two exports follow the selected comparison, including a zero split and changes of paper", () => {
  const study = { ...initial, reference: "Dither", seam: 0, paper: "Blue", method: "Error diffusion", density: 80, size: 48 }
  const fields = settings(study)
  const json = JSON.parse(JSON.stringify(fields))
  assert.equal(json.Left, "Halftone")
  assert.equal(json.Right, "Dither")
  assert.equal(json["Left share (%)"], 0)
  assert.equal(json.Stock, "--bw-blue")
  assert.equal(json.Columns, 80)
  assert.equal(json["Thumbnail (px)"], 48)
  assert.equal(json.Dither, "Floyd–Steinberg")
  for (const [key, value] of rows(json)) assert.ok(markdown(fields).includes("**" + key + "** `" + value + "`"))
})

test("changing back to a single photo or a different treatment leaves no stale settings", () => {
  const photo = settings({ ...initial, treatment: "Original" })
  for (const key of ["Columns", "Dither", "Stock", "Right", "Ink"]) assert.equal(key in photo, false)
  assert.equal(settings({ ...initial, treatment: "Dither" }).Dither, "Bayer 4 × 4")
  assert.equal(settings({ ...initial, treatment: "Glyphs" }).Lettering, "JAMIE SCOTT CRAIK")
  assert.equal(settings({ ...initial, treatment: "ASCII" }).Marks, " .:+*#%@")
  assert.equal(settings(initial).Treatment, "Halftone")
  assert.equal(settings(initial).Stock, "--bw-ai-orange")
})

test("at either end of a comparison the reading tip describes the only visible print", () => {
  for (const method of ["Bayer", "Error diffusion"]) {
    const study = { ...initial, reference: "Dither", method }
    const halftone = settings(study).Check
    const dither = settings({ ...study, treatment: "Dither" }).Check
    assert.notEqual(halftone, dither)
    assert.equal(settings({ ...study, seam: 100 }).Check, halftone)
    assert.equal(settings({ ...study, seam: 0 }).Check, dither)
    assert.equal(settings({ ...study, treatment: "Dither", reference: "Halftone", seam: 0 }).Check, halftone)
    const photo = settings({ ...study, treatment: "Original" })
    assert.equal(settings({ ...study, treatment: "Mixed media", reference: "Original", seam: 0 }).Check, photo.Check)
  }
})

test("Paper settings match the static shaders without carrying over print controls", () => {
  const study = { ...initial, reference: "Dither", screen: true, dotSize: 62, pixelSize: 3, method: "Error diffusion" }
  const pair = settings({ ...study, seam: 50 })
  assert.equal(pair.Changes.Dots.from, `HalftoneDots · ${dots.type} · ${dots.grid}`)
  assert.equal(pair.Changes.Dither.to, `ImageDithering · Bayer ${pixels.type}`)
  assert.deepEqual(pair.Changes["Dot size"], { from: .62, to: null })
  assert.deepEqual(pair.Changes["Square (CSS px)"], { from: null, to: 3 })
  assert.equal(pair.Changes.Contrast.from, dots.contrast)
  assert.equal(pair.Speed, 0)
  assert.equal(pair["Pixel limit"], shader.maxPixelCount)
  assert.ok(!("Columns" in pair || "Contrast (%)" in pair))
  assert.ok(markdown(pair).includes("**Changes · Square (CSS px)** `— → 3`"))
})

test("shader hints and exported settings follow the visible side of the split", () => {
  const study = { ...initial, reference: "Dither", screen: true }
  const halftone = settings(study)
  const dither = settings({ ...study, treatment: "Dither" })
  assert.equal("Dither" in halftone, false)
  assert.equal("Dots" in dither, false)
  assert.notEqual(halftone.Check, dither.Check)
  assert.equal(settings({ ...study, seam: 0 }).Check, dither.Check)
  assert.equal(settings({ ...study, seam: 100 }).Check, halftone.Check)
  assert.equal(settings({ ...study, treatment: "Dither", reference: "Halftone", seam: 0 }).Check, halftone.Check)
})
