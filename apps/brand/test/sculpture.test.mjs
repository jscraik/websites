import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"
import { PNG } from "pngjs"
import { readDesign } from "../../../packages/brand-kit/scripts/theme.mjs"
import { grid } from "../src/components/ascii-screen.ts"
import { dither, ditherInPlace } from "../src/components/dither.ts"
import { angleAt, paint, sculptureSettings, turnMs } from "../src/components/sculpture-study.ts"
import { experiments, initial, plate, render, subjects } from "../src/components/sculpture.ts"
import { markdown } from "../src/components/study-record.ts"

const { colors, printInks } = readDesign()
const inks = { ...colors, ...printInks }
const html = readFileSync(new URL("../dist/art-direction/index.html", import.meta.url), "utf8")

test("both stills are the first transparent canvas frame, including before hydration", () => {
  assert.ok(html.includes('href="#coded-brain"'))
  assert.equal(html.split('id="coded-brain"').length, 2)
  const stills = [...html.matchAll(/class="proof-(light|dark)" src="data:image\/png;base64,([^"]+)"/g)]
  assert.equal(stills.length, 2)
  for (const [, theme, data] of stills) {
    const still = PNG.sync.read(Buffer.from(data, "base64"))
    const frame = render({ ...initial, dark: theme === "dark" }, inks)
    assert.deepEqual(still.data, Buffer.from(frame.pixels))
    assert.equal(still.width, plate.width)
    assert.equal(still.height, plate.height)
  }
})

test("a browser without a drawing context keeps the still and its caption", () => {
  assert.equal(paint({ getContext: () => null }, inks, initial), false)
  const study = html.split('id="coded-brain"')[1].split("</section>")[0]
  assert.ok(study.includes('href="/purpose/#why-i-called-it-brainwav">Why br<span class="bw-ai">AI</span>nwav?'))
  assert.match(study, /See how dots and letters give a flat image depth\./)
  assert.doesNotMatch(study, /Turn (the|either) model/)
})

test("a turn starts and ends at the chosen angle, even after a delayed frame", () => {
  assert.equal(angleAt(350, 0), 350)
  assert.equal(angleAt(350, turnMs / 4), 80)
  assert.equal(angleAt(350, turnMs), 350)
  assert.equal(angleAt(350, 2 * turnMs), 350)
  assert.equal(angleAt(360, turnMs), 360)
})

for (const [subject, project] of Object.entries(subjects)) {
  test(subject + " has front and back surfaces and returns to the same silhouette", () => {
    const front = project(0, plate.width)
    assert.deepEqual(project(360, plate.width), front)
    assert.notDeepEqual(project(90, plate.width).tones, front.tones)
    assert.notDeepEqual(front.reverse, front.tones)
    for (const face of [front.tones, front.reverse]) {
      assert.ok(face.every(Number.isFinite))
      assert.equal(face.length, plate.width * plate.height)
      assert.ok(face.filter(Boolean).length > face.length / 5)
      assert.ok(face.every((v, i) => !v || (i % plate.width && (i + 1) % plate.width)))
    }
  })
}

test("the sculpture reuses its temporary buffer and matches both portrait dithers", () => {
  const tones = Float32Array.from([.25, .4, .3, .5, .75, .6])
  for (const method of ["Bayer", "Error diffusion"]) {
    const work = tones.slice()
    const expected = dither(tones, 3, method)
    assert.deepEqual(tones, work)
    assert.equal(ditherInPlace(work, 3, method), work)
    assert.deepEqual(work, expected)
  }
})

test("each treatment respects transparency without fading the comparison model", () => {
  for (const print of Object.keys(experiments)) {
    const view = { ...initial, print, angle: 28, transparency: 40 }
    const { pixels, width } = render(view, inks)
    assert.equal(pixels[3], 0)
    assert.ok(pixels.some((v, i) => i % 4 === 3 && v === 153), print)
    assert.ok(pixels.every((v, i) => i % 4 !== 3 || v <= 153), print)
    const split = render({ ...view, split: true }, inks)
    assert.equal(split.pixels[3], 255)
    assert.equal(width, plate.width * (print === "ASCII" ? grid.scale : 1))
    assert.deepEqual(split.pixels.slice(-width), pixels.slice(-width))
  }
})

test("the ASCII print keeps the stem visible as the brain turns edge-on", () => {
  const view = { ...initial, print: "ASCII", dark: true }
  const { Columns, Rows } = sculptureSettings(view, inks)
  assert.deepEqual([Columns, Rows], [96, 54])
  for (const angle of [75, 90, 91, 105, 270]) {
    const { pixels, width, height } = render({ ...view, angle }, inks)
    assert.equal(width, Columns * grid.cellWidth)
    assert.equal(height, Rows * grid.cellHeight)
    const stride = width * 4 * grid.cellHeight
    for (let row = Math.floor(Rows * .75); row < Math.floor(Rows * .92); row++) {
      const band = pixels.subarray(row * stride, (row + 1) * stride)
      assert.ok(band.some((alpha, i) => i % 4 === 3 && alpha >= 82), `gap at ${angle}° row ${row}`)
    }
  }
})

test("duotone pixels keep the two specified ink colours in RGBA order", () => {
  const { pixels } = render({ ...initial, print: "Duotone", transparency: 0 }, inks)
  const used = new Set()
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3]) used.add(Buffer.from(pixels.subarray(i, i + 4)).toString("hex"))
  }
  const expected = [printInks.plum, printInks.cyan].map(colour => colour.slice(1).toLowerCase() + "ff")
  assert.deepEqual(used, new Set(expected))
})

test("exports keep the chosen inks and typed changes, including zero opacity loss", () => {
  const view = { ...initial, print: "Duotone", transparency: 0, clear: false, angle: 17 }
  const recipe = sculptureSettings(view, inks)
  assert.equal(recipe.Background, printInks.magenta)
  assert.equal(recipe["Rotation (degrees)"], 17)
  assert.equal(recipe["Changes from opening print"]["Transparency (%)"].to, 0)
  assert.match(markdown(recipe), /Floyd–Steinberg/)
  const changed = sculptureSettings({ ...view, clear: true }, inks)
  assert.equal(changed.Background, "Transparent")
  assert.ok(!markdown(changed).includes(printInks.magenta))
  const theme = readFileSync(new URL("../../../packages/brand-kit/tokens.css", import.meta.url), "utf8")
  for (const ink of Object.values(printInks)) assert.ok(!theme.includes(ink))
})
