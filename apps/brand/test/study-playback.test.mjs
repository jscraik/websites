import assert from "node:assert/strict"
import { test } from "node:test"
import { playOnce, timing, watchStudy } from "../src/components/study-playback.ts"

test("a paused timeline resumes on the same frame across frame rates", () => {
  for (const fps of [8, 12, 24, 25, 30]) {
    const clock = timing(fps, fps * 3)
    assert.equal(clock.seconds(clock.lastFrame), "3.00")
    for (let frame = 0; frame <= clock.lastFrame; frame++) {
      assert.equal(clock.frameAt(0, clock.milliseconds(frame)), frame)
      assert.equal(clock.frameAt(frame, 0), frame)
      assert.equal(clock.frameAt(frame, 4000), clock.lastFrame)
    }
  }
})

function provide(t, name, value) {
  const original = Object.getOwnPropertyDescriptor(globalThis, name)
  Object.defineProperty(globalThis, name, { configurable: true, value })
  t.after(() => {
    if (original) Object.defineProperty(globalThis, name, original)
    else delete globalThis[name]
  })
}

function animationFrames(t) {
  const queue = new Map()
  let id = 0
  provide(t, "requestAnimationFrame", callback => { queue.set(++id, callback); return id })
  provide(t, "cancelAnimationFrame", token => queue.delete(token))
  return now => {
    const pending = [...queue.values()]
    queue.clear()
    for (const tick of pending) tick(now)
  }
}

test("the last frame renders once and cancelling drops the next scheduled frame", t => {
  const tick = animationFrames(t)
  const seen = []
  const play = () => playOnce(300, ms => seen.push(ms), () => seen.push("stop"))
  play()
  tick(0)
  tick(performance.now() + 400)
  tick(performance.now() + 600)
  assert.deepEqual(seen, [0, 300, "stop"])
  const cancel = play()
  tick(0)
  cancel()
  tick(performance.now() + 400)
  assert.deepEqual(seen, [0, 300, "stop", 0])
})

function viewport(t, target) {
  let observer
  provide(t, "IntersectionObserver", class {
    constructor(callback) { observer = callback }
    observe(node) { assert.equal(node, target) }
    disconnect() { observer = null }
  })
  return visible => observer?.([{ isIntersecting: visible }])
}

function study(t, events) {
  const target = {}, show = viewport(t, target), quiet = new EventTarget()
  quiet.matches = false
  provide(t, "matchMedia", () => quiet)
  provide(t, "document", new EventTarget())
  const remove = watchStudy(target, () => events.push("stop"), value => events.push(value))
  return { show, remove, quiet }
}

function interrupt({ show, quiet }) {
  show(false)
  quiet.matches = true
  quiet.dispatchEvent(new Event("change"))
  document.dispatchEvent(new Event("visibilitychange"))
}

test("leaving the view or changing motion stops playback until the reader acts", t => {
  const events = []
  const page = study(t, events)
  page.show(true)
  interrupt(page)
  assert.deepEqual(events, [false, "stop", "stop", true, "stop"])
  page.remove()
  interrupt(page)
  assert.equal(events.length, 5)
})
