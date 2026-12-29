import { useCallback, useEffect, useMemo, useRef } from "react"
import type { PointerEvent } from "react"
import { clamp } from "./paper.ts"

type Point = PointerEvent<HTMLCanvasElement>
type Drag = { pointer: number; x: number; y: number; threshold: number; moving: boolean }
type Preview = (value: number | null) => void

function amount(event: Point) {
  const box = event.currentTarget.getBoundingClientRect()
  return Math.round(100 * clamp((event.clientX - box.left) / box.width))
}

export function direction(x: number, y: number, threshold: number) {
  if (Math.max(Math.abs(x), Math.abs(y)) < threshold) return "tap"
  return Math.abs(x) > Math.abs(y) ? "scrub" : "scroll"
}

function hoverIntent(show: () => void) {
  let timer = 0, active = false
  const reveal = () => { active = true; show() }
  return {
    wait() {
      if (!active) timer ||= window.setTimeout(reveal, 100)
      return !active
    },
    clear() { clearTimeout(timer); timer = 0; active = false },
  }
}

// Read the latest position once per frame. A fly-by never starts a hover preview.
function previewQueue(preview: Preview) {
  let frame = 0, latest = 0
  const paint = () => { frame = 0; preview(latest) }
  const intent = hoverIntent(paint)
  function move(value: number, hover: boolean) {
    latest = value
    if (hover && intent.wait()) return
    frame ||= requestAnimationFrame(paint)
  }
  const clear = () => { intent.clear(); cancelAnimationFrame(frame); frame = 0 }
  return { move, clear }
}

function capture(e: Point): Drag {
  e.currentTarget.setPointerCapture(e.pointerId)
  const threshold = e.pointerType === "mouse" ? 2 : 10
  return { pointer: e.pointerId, x: e.clientX, y: e.clientY, threshold, moving: false }
}

function useTracking(preview: Preview) {
  const drag = useRef<Drag | null>(null)
  const queue = useMemo(() => previewQueue(preview), [preview])
  const clear = useCallback(() => { drag.current = null; queue.clear() }, [queue])
  function cancel() { clear(); preview(null) }
  function press(e: Point, stop: () => void) {
    if (e.button !== 0 || !e.isPrimary) return
    clear()
    stop()
    drag.current = capture(e)
    if (e.pointerType === "mouse") queue.move(amount(e), false)
  }
  return { drag, queue, clear, cancel, press }
}

function track(e: Point, state: ReturnType<typeof useTracking>, hover: boolean) {
  const drag = state.drag.current
  if (!drag) {
    if (hover && e.pointerType === "mouse" && !e.buttons) state.queue.move(amount(e), true)
    return
  }
  if (drag.pointer !== e.pointerId) return
  const intent = direction(e.clientX - drag.x, e.clientY - drag.y, drag.threshold)
  if (!drag.moving && intent === "scroll") return state.cancel()
  if (intent === "scrub") drag.moving = true
  if (drag.moving) state.queue.move(amount(e), false)
}

function finish(e: Point, state: ReturnType<typeof useTracking>, commit: (next: number) => void) {
  const drag = state.drag.current
  if (!drag || drag.pointer !== e.pointerId) return
  state.clear()
  const intent = direction(e.clientX - drag.x, e.clientY - drag.y, drag.threshold)
  if (!drag.moving && intent === "scroll") return state.cancel()
  commit(amount(e))
}

type Clock = { preview: Preview; reset: () => void; quiet: boolean; playing: boolean }

export function useGestures(clock: Clock, commit: (next: number) => void) {
  const state = useTracking(clock.preview)
  const { drag, clear } = state
  useEffect(() => clear, [clear])
  const abort = (e: Point) => { if (drag.current?.pointer === e.pointerId) state.cancel() }
  const hover = !clock.playing && !clock.quiet
  const events = {
    onPointerDown: (e: Point) => state.press(e, clock.reset),
    onPointerMove: (e: Point) => track(e, state, hover),
    onPointerUp: (e: Point) => finish(e, state, commit),
    onPointerLeave: () => { if (!drag.current && !clock.playing) state.cancel() },
    onPointerCancel: abort, onLostPointerCapture: abort,
  }
  return { events, clear }
}
