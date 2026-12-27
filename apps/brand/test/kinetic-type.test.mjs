import assert from "node:assert/strict"
import { test } from "node:test"
import { cues, frameAt, lastFrame, milliseconds, treatments, typeRecord, wave, words } from "../src/components/kinetic-type.ts"
import { markdown } from "../src/components/study-record.ts"

test("the timeline can pause and resume on any frame, including its end", () => {
  assert.equal(milliseconds(lastFrame), 3600)
  for (let frame = 0; frame <= lastFrame; frame++) {
    assert.equal(frameAt(0, milliseconds(frame)), frame)
    assert.equal(frameAt(frame, 0), frame)
    assert.equal(frameAt(frame, milliseconds(lastFrame - frame)), lastFrame)
    assert.equal(frameAt(frame, 5000), lastFrame)
  }
})

test("each curve travels and returns to its original position without a cut", () => {
  for (const height of treatments.Path.pair) {
    assert.notEqual(wave(0, height), wave(lastFrame / 2, height))
    assert.equal(wave(lastFrame, height), wave(0, height))
  }
})

test("both rhythms account for all three words and end on the same frame", () => {
  assert.deepEqual(cues(treatments.Rhythm.pair[0]), [0, 27, 54, lastFrame])
  assert.deepEqual(cues(treatments.Rhythm.pair[1]), [0, 36, 72, lastFrame])
})

for (const [mode, { pair, setting, why, risk }] of Object.entries(treatments)) {
  test(mode + " exports both choices and only the changing settings", () => {
    const preferred = typeRecord(mode, false), other = typeRecord(mode, true)
    assert.equal(other.Words, words.join(" "))
    assert.equal(preferred.Why, why)
    assert.equal(other["Anti-pattern"], risk)
    const delta = preferred["Preferred → alternative"]
    assert.deepEqual(other["Preferred → alternative"], delta)
    assert.deepEqual(Object.keys(delta), mode === "Rhythm" ? words.map(w => w + " (ms)") : [setting])
    assert.deepEqual(Object.values(delta).at(-1), { from: pair[0], to: pair[1] })
    for (const [key, { from, to }] of Object.entries(delta)) {
      assert.deepEqual([preferred[key], other[key]], [from, to])
      assert.ok(markdown(other).includes(from + " → " + to))
    }
  })
}
