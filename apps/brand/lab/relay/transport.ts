import { playOnce, watchStudy } from "../../src/components/study-playback"
import { exposure, playbackStart } from "./timeline"

const play = document.querySelector<HTMLButtonElement>("#play")!
const seek = document.querySelector<HTMLInputElement>("#seek")!
const duration = document.querySelector<HTMLInputElement>("#duration")!
const rate = document.querySelector<HTMLSelectElement>("#rate")!
const clock = document.querySelector<HTMLOutputElement>("#clock")!
const reset = document.querySelector<HTMLButtonElement>(".proto-picker-replay")!
const preview = document.querySelector<HTMLElement>(".screen")!
const seconds = () => Number(duration.value)

let stop: (() => void) | undefined
let poster = true
let quiet = false
let position = .5
let last = -1
let shot = exposure(seconds(), 24)
let paint: (t: number) => void

function action() {
  if (quiet) return position === 1 ? "Reset" : "Step"
  if (stop) return "Pause"
  return position === 1 ? "Replay" : "Play"
}

function label() {
  const text = action()
  play.dataset.action = text === "Reset" ? "replay" : text.toLowerCase()
  play.querySelector("span")!.textContent = text
}

function show(at: number) {
  position = at
  const frame = shot.frameAt(position)
  if (frame === last) return
  last = frame
  const time = (frame / shot.rate).toFixed(2)
  paint(frame / shot.end)
  seek.value = String(frame)
  seek.setAttribute("aria-valuetext", time + " seconds of " + seconds() + ", frame " + frame)
  clock.value = time + " / " + seconds().toFixed(1) + "s"
}

function pause() {
  stop?.()
  stop = undefined
  label()
}

function seekTo(at: number) {
  poster = false
  show(at)
  pause()
}

function start() {
  const from = playbackStart(position, poster)
  seekTo(from)
  const remaining = (1 - from) * seconds() * 1000 / Number(rate.value)
  stop = playOnce(remaining, ms => show(from + (1 - from) * ms / remaining), pause)
  label()
}

// The controls can still be visible with the entire picture behind the sticky header.
function showPreview() {
  const bounds = preview.getBoundingClientRect()
  const header = Math.max(0, document.querySelector("body > header")?.getBoundingClientRect().bottom ?? 0)
  if (bounds.top >= header && bounds.bottom <= innerHeight) return
  const inset = Math.max(0, (innerHeight - header - bounds.height) / 2)
  window.scrollBy({ top: bounds.top - header - inset, behavior: "instant" })
}

export function replay() {
  showPreview()
  seekTo(0)
  if (!quiet) start()
}

function preference(reduce: boolean) {
  quiet = reduce
  if (poster && quiet) show(0)
  document.querySelector<HTMLElement>("#speed")!.hidden = quiet
  reset.setAttribute("aria-label", quiet ? "Reset to first frame (R)" : "Replay animation (R)")
  const instruction = quiet ? "Press R to reset. Step advances one still." : "Press R to replay."
  document.querySelector("#keys")!.textContent =
    "Use 1–4 for Film, Ink, Craft and Light. " + instruction + " Use the timeline arrows to move one frame."
  label()
}

export function project(fps: number, draw: (t: number) => void) {
  paint = draw
  shot = exposure(seconds(), fps)
  seek.max = String(shot.end)
  last = -1
  show(position)
}

export function bindTransport(onDuration: () => void) {
  play.onclick = () => quiet ? seekTo(shot.nextStill(position)) : stop ? pause() : start()
  reset.onclick = replay
  seek.oninput = () => seekTo(Number(seek.value) / shot.end)
  duration.oninput = () => {
    document.querySelector<HTMLOutputElement>("#length")!.value = seconds() + "s"
    duration.setAttribute("aria-valuetext", seconds() + " seconds")
    onDuration()
    if (stop) start()
  }
  rate.onchange = () => { if (stop) start() }
  watchStudy(preview, pause, preference)
}
