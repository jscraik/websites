import { useCallback, useEffect, useRef, useState } from "react"
import { useGestures } from "./gestures.ts"
import { playOnce, watchStudy } from "../study-playback.ts"
import { draw } from "./draw.ts"
import type { Inks } from "./paper.ts"
import { isLoop, type StudyId } from "./studies.ts"

type Commit = (next: number) => void

export function usePrint(id: StudyId, inks: Inks, value: number) {
  const sheet = useRef<HTMLCanvasElement>(null)
  const [failed, fail] = useState(false)
  const paint = useCallback((at: number) => {
    if (!sheet.current) return
    try { if (!draw(sheet.current, id, at, inks)) fail(true) }
    catch { fail(true) }
  }, [id, inks])
  useRedraw(sheet, value, paint)
  return { sheet, failed }
}

// A long search can match every drawing. Allocate pixels only near the reader.
function watchPaper(sheet: HTMLCanvasElement, active: React.RefObject<boolean>, refresh: () => void) {
  const size = new ResizeObserver(refresh)
  const near = new IntersectionObserver(([entry]) => {
    active.current = entry.isIntersecting
    if (active.current) size.observe(sheet)
    else {
      size.unobserve(sheet)
      sheet.width = 3
      sheet.height = 2
    }
  }, { rootMargin: "1200px 0px" })
  near.observe(sheet)
  return () => { near.disconnect(); size.disconnect() }
}

function useRedraw(sheet: React.RefObject<HTMLCanvasElement | null>, value: number, paint: Commit) {
  const position = useRef(value)
  const active = useRef(false)
  useEffect(() => {
    position.current = value
    if (active.current) paint(value)
  }, [value, paint])
  useEffect(() => {
    if (!sheet.current) return
    const refresh = () => { if (active.current) paint(position.current) }
    const stop = watchPaper(sheet.current, active, refresh)
    document.fonts.addEventListener("loadingdone", refresh)
    return () => { stop(); document.fonts.removeEventListener("loadingdone", refresh) }
  }, [sheet, paint])
}

export const pass = 4000

export function stepAt(id: StudyId, at: number) {
  if (isLoop(id)) return (at + 10) % 100
  return at >= 100 ? 0 : Math.min(at + 10, 100)
}

// Loops keep travelling in one direction. Other dials turn back at their limits.
export function frameAt(id: StudyId, start: number, elapsed: number) {
  if (isLoop(id)) return (start + elapsed * 100 / pass) % 100
  const phase = Math.acos(1 - start / 50)
  return 50 - 50 * Math.cos(phase + elapsed * 2 * Math.PI / pass)
}

function usePlayback(id: StudyId) {
  const [quiet, reduce] = useState(false)
  const [start, run] = useState<number | null>(null)
  const [frame, preview] = useState<number | null>(null)
  const reset = useCallback(() => { run(null); preview(null) }, [])
  useEffect(() => {
    if (start === null) return
    return playOnce(pass, ms => preview(frameAt(id, start, ms)), reset)
  }, [id, start, reset])
  return { quiet, reduce, frame, preview, reset, run, playing: start !== null }
}

export function usePlate(id: StudyId, value: number, inks: Inks, update: Commit) {
  const clock = usePlayback(id)
  const at = Math.round(clock.frame ?? value)
  const { sheet, failed } = usePrint(id, inks, clock.frame ?? value)
  const { reset, reduce, quiet, playing } = clock
  const commit = (next: number) => { reset(); update(next) }
  const { events, clear } = useGestures(clock, commit)
  useEffect(() => watchStudy(sheet.current!, () => { clear(); reset() }, reduce), [sheet, reset, reduce, clear])
  function play() {
    if (quiet) commit(stepAt(id, at))
    else if (playing) commit(at)
    else clock.run(at)
  }
  return { sheet, failed, at, play, playing, quiet, reset, commit, events }
}

export type Plate = ReturnType<typeof usePlate>
