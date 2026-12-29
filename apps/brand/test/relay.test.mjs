import assert from "node:assert/strict"
import { test } from "node:test"
import { crossing, exposure, playbackStart, readTreatment, selectTreatment } from "../lab/relay/timeline.ts"
import { film } from "../lab/relay/film.ts"
import { ink } from "../lab/relay/ink.ts"
import { craft } from "../lab/relay/craft.ts"
import { field } from "../lab/relay/light.ts"

const looks = [...film, ...ink, ...craft, field]

test("the light rests on each mast and settles after one arrival pulse", () => {
  assert.deepEqual(crossing(0), crossing(.1))
  assert.equal(crossing(0).x, 134)
  assert.equal(crossing(.48).y, 85)
  assert.equal(crossing(.86).x, 666)
  assert.equal(crossing(.86).y, crossing(0).y)
  assert.equal(crossing(.86).arrival, 0)
  assert.deepEqual(crossing(.96), crossing(1))
})

test("only an untouched poster or a finished shot starts from zero", () => {
  assert.equal(playbackStart(.5, true), 0)
  assert.equal(playbackStart(.5, false), .5)
  assert.equal(playbackStart(0, false), 0)
  assert.equal(playbackStart(1, false), 0)
})

test("old links still work and Colour field has its own address", () => {
  assert.equal(looks[readTreatment(new URLSearchParams())], field)
  for (const [i, look] of looks.entries()) {
    const query = new URLSearchParams({ v: String(1 + Math.floor(i/2)), finish: String(1 + i%2) })
    assert.equal(looks[readTreatment(query)], look)
  }
  for (const link of ["v=5", "v=-1", "v=1.5&finish=3", "v=hello"]) {
    assert.equal(readTreatment(new URLSearchParams(link)), 0)
  }
})

test("choosing the pinned treatment swaps the two sides and keeps them distinct", () => {
  assert.deepEqual(selectTreatment(3, 0, 4), { right: 4, left: 0 })
  assert.deepEqual(selectTreatment(3, 0, 0), { right: 0, left: 3 })
  assert.deepEqual(selectTreatment(3, null, 0), { right: 0, left: null })
})

function checkStills(shot) {
  let at = 0
  for (let n = 0; n < 16 && at < 1; n++) {
    const next = shot.nextStill(at)
    assert.ok(next > at && next <= 1)
    at = next
  }
  assert.equal(at, 1)
  assert.equal(shot.nextStill(at), 0)
}

function checkExposure(seconds, a, b) {
  const shot = exposure(seconds, a.fps, b.fps)
  assert.equal(shot.rate, Math.min(a.fps, b.fps))
  assert.equal(shot.end, seconds * shot.rate)
  for (let i = 0; i <= shot.end; i++) assert.equal(shot.frameAt(i / shot.end), i)
  checkStills(shot)
}

test("all treatment pairs share an exact frame, with finite stills at every duration", () => {
  for (let seconds = 1; seconds <= 8; seconds += .5) {
    for (const a of looks) for (const b of looks) checkExposure(seconds, a, b)
  }
})
