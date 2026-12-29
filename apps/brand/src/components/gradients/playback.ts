import { useEffect, useRef, useState } from "react"
import { useBrandColours } from "../brand-colours"
import { brush } from "./brush"
import { period, type Inks } from "./recipes"

type Frame = (time: number) => void
type Target = HTMLCanvasElement

function fit(canvas: Target) {
  const { width, height } = canvas.getBoundingClientRect()
  const scale = Math.min(3, window.devicePixelRatio || 1)
  const w = Math.max(1, Math.round(width * scale))
  const h = Math.max(1, Math.round(height * scale))
  if (canvas.width !== w) canvas.width = w
  if (canvas.height !== h) canvas.height = h
}

function clock(draw: Frame) {
  let previous = 0, time = 0, id = 0
  function tick(now: number) {
    if (!previous) previous = now
    if (now - previous >= 1000 / 30 - 1) {
      time = (time + Math.min(100, now - previous)) % period
      previous = now
      draw(time)
    }
    id = requestAnimationFrame(tick)
  }
  const stop = () => { cancelAnimationFrame(id); id = previous = 0 }
  const play = () => { if (!id) id = requestAnimationFrame(tick) }
  return { play, stop, print: () => draw(time), step: () => draw(time = (time + 1000) % period) }
}

function observe(targets: Target[], visible: Set<Target>, refresh: () => void) {
  const view = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target as Target)
      else visible.delete(entry.target as Target)
    }
    refresh()
  })
  const size = new ResizeObserver(refresh)
  targets.forEach(target => { view.observe(target); size.observe(target) })
  window.addEventListener("resize", refresh)
  document.addEventListener("visibilitychange", refresh)
  return () => { view.disconnect(); size.disconnect()
    window.removeEventListener("resize", refresh); document.removeEventListener("visibilitychange", refresh) }
}

function controls(screen: Set<Target>, printer: ReturnType<typeof brush>) {
  const timer = clock(time => {
    for (const target of screen) {
      const pen = target.getContext("2d", { alpha: false })
      if (pen) printer.draw(pen, time)
    }
  })
  let playing = false
  const refresh = () => {
    screen.forEach(fit)
    if (document.hidden || !screen.size) return timer.stop()
    timer.print(); playing ? timer.play() : timer.stop()
  }
  return { refresh, step: timer.step, stop: timer.stop, run: (play: boolean) => { playing = play; refresh() } }
}

function mount(root: HTMLElement, inks: Inks, fail: () => void) {
  const printer = brush(inks)
  const targets = Array.from(root.querySelectorAll<Target>("canvas[data-surface]"))
  const screen = new Set<Target>()
  const player = controls(screen, printer)
  const disconnect = observe(targets, screen, player.refresh)
  function destroy() {
    player.stop()
    disconnect()
    printer.source.removeEventListener("webglcontextlost", fail)
    printer.dispose()
  }
  printer.source.addEventListener("webglcontextlost", fail)
  return { ...player, destroy }
}

function useMotion() {
  const [playing, run] = useState(false)
  const [quiet, reduce] = useState(false)
  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => { reduce(preference.matches); run(!preference.matches) }
    update()
    preference.addEventListener("change", update)
    return () => preference.removeEventListener("change", update)
  }, [])
  return { playing, quiet, run }
}

function usePrinter(inks: Inks | null) {
  const root = useRef<HTMLDivElement>(null)
  const [player, set] = useState<ReturnType<typeof mount>>()
  const [failed, fail] = useState(false)
  useEffect(() => {
    if (!inks || !root.current || failed) return
    try {
      const preview = mount(root.current, inks, () => fail(true))
      set(preview)
      return preview.destroy
    } catch { fail(true) }
  }, [inks, failed])
  return { root, player, failed }
}

export function useGradients() {
  const inks = useBrandColours("blue", "blue-400", "blue-700", "blue-1100", "deep", "paper", "ai-orange",
    "orange-300", "orange-700", "orange-1100", "red-700", "red-900", "yellow-1100")
  const { root, player, failed } = usePrinter(inks)
  const { playing, quiet, run } = useMotion()
  useEffect(() => { if (!failed) player?.run(playing && !quiet) }, [playing, quiet, player, failed])
  return { root, failed, inks, player, playing, quiet, run }
}
