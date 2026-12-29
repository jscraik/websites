import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { test } from "node:test"
import { release } from "../src/components/release-evidence.ts"
import { comparisonFrame, plateOffset, roles, shots, slipPosition, slips, storyRecord } from "../src/components/story-shots.ts"
import { timing } from "../src/components/study-playback.ts"
import { markdown } from "../src/components/study-record.ts"

const built = path => new URL("../dist/" + path, import.meta.url)
const page = readFileSync(built("art-direction/index.html"), "utf8")

test("Art Direction includes a still and three readable options without loading the development comparison", () => {
  assert.match(page, /href="#animation-and-video"/)
  assert.match(page, /id="animation-and-video"/)
  assert.ok(page.includes(shots.Identity.alt[0]))
  assert.deepEqual(roles, ["Identity", "Process", "Personal"])
  for (const role of roles) {
    assert.ok(page.includes(shots[role].title))
    assert.ok(page.includes(shots[role].link))
  }
  assert.doesNotMatch(page, /\/proto\/animation|Compare animation treatments/)
  assert.equal(existsSync(built("proto/animation/index.html")), false)
})

test("the offset print describes the direction of the misplaced blue plate", () => {
  const shot = shots.Identity
  const ms = comparisonFrame("Identity") * 1000 / shot.fps
  assert.equal(plateOffset(ms, shot.values[0]), 0)
  assert.ok(plateOffset(ms, shot.values[1]) > 0)
  assert.match(shot.alt[1], /right/)
  assert.match(storyRecord("Identity", true)["Anti-pattern"], /out of alignment/)
})

test("paper slips use the same sample as the evidence ring", () => {
  assert.deepEqual(slips, [release.local, release.installed, release.action])
  const example = storyRecord("Process", false)
  assert.equal(example.Example, "Sample · " + release.name + " " + release.version)
  assert.equal(example["Sample text"], slips.join(". ") + ".")
  assert.ok(example["Video prompt"].includes(example["Sample text"]))
})

test("the comparison still shows the change, even when the last frame is identical", () => {
  const ms = comparisonFrame("Process") * 1000 / shots.Process.fps
  const stack = (at, gap) => slips.map((_, i) => slipPosition(at, gap, i))
  assert.deepEqual(stack(ms, shots.Process.values[0]), [1, 0, 0])
  assert.deepEqual(stack(ms, shots.Process.values[1]), [1, 1, 1])
  for (const gap of shots.Process.values) assert.deepEqual(stack(6000, gap), [1, 1, 1])
  for (const end of shots.Identity.values) {
    assert.equal(plateOffset(0, end), 148)
    assert.equal(plateOffset(2000, end), end)
    assert.equal(plateOffset(3000, end), end)
  }
})

for (const role of roles) {
  const shot = shots[role]
  test(role + " compares one setting and describes the selected version in both exports", () => {
    const [from, to] = shot.values
    for (const other of [false, true]) {
      const record = storyRecord(role, other)
      assert.equal(record.Selected, other ? shot.alternative : shot.preferred)
      assert.equal(record[shot.field], other ? to : from)
      assert.deepEqual(record["Preferred → alternative"], { [shot.field]: { from, to } })
      assert.equal(record.Why, shot.why)
      assert.equal(record["Anti-pattern"], shot.risk)
      assert.ok(record["Video prompt"].includes(shot.finish[Number(other)]))
      assert.ok(markdown(record).includes(from + " → " + to))
      assert.ok(markdown(record).includes(record["Video prompt"]))
    }
  })

  test(role + " uses a finite timeline that can resume or step through six stills", () => {
    const end = shot.fps * shot.seconds
    const time = timing(shot.fps, end)
    assert.equal(time.milliseconds(end), shot.seconds * 1000)
    assert.equal(end % 6, 0)
    for (let frame = 0; frame <= end; frame++) {
      assert.equal(time.frameAt(0, time.milliseconds(frame)), frame)
      assert.equal(time.frameAt(frame, 0), frame)
      assert.equal(time.frameAt(frame, time.milliseconds(end - frame)), end)
      assert.equal(time.frameAt(frame, 10000), end)
    }
  })
}
