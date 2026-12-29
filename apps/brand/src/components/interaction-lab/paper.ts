import { brainSurface } from "../brain.ts"

export type Pen = CanvasRenderingContext2D
export type Inks = { ink: string; paper: string; deep: string; blue: string; orange: string; navy: string }
export type Draw = (c: Pen, p: number, inks: Inks) => void
export type Point = [number, number]
export const TAU = 2 * Math.PI
export const clamp = (n: number) => Math.max(0, Math.min(n, 1))
export const bell = (n: number) => Math.exp(-n * n)
export const lerp = (a: number, b: number, t: number) => a + t * (b - a)

// Stable grain keeps the paper still as the ink moves.
export function noise(seed: number) {
  let h = Math.imul(seed ^ 0x56ab3, 0x45d9f3b)
  h = Math.imul(h ^ h >>> 16, 0x45d9f3b)
  return ((h ^ h >>> 16) >>> 0) / 4294967296
}

export function ground(c: Pen, fill: string | CanvasGradient) {
  c.fillStyle = fill
  c.fillRect(0, 0, 600, 400)
}

export function tint(a: string, b: string, t: number) {
  const at = (ink: string, i: number) => Number.parseInt(ink.slice(i, i + 2), 16)
  const channel = (i: number) => Math.round(lerp(at(a, i), at(b, i), clamp(t)))
  return "rgb(" + [1, 3, 5].map(channel).join(" ") + ")"
}

export function disc(c: Pen, x: number, y: number, r: number, fill: string | CanvasGradient) {
  c.fillStyle = fill
  c.beginPath()
  c.arc(x, y, r, 0, TAU)
  c.fill()
}

export function line(c: Pen, x: number, y: number, u: number, v: number) {
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(u, v)
  c.stroke()
}

export function path(c: Pen, count: number, at: (i: number) => Point) {
  c.beginPath()
  for (let i = 0; i <= count; i++) c.lineTo(...at(i))
  c.stroke()
}

export function dust(c: Pen, colour: string, amount = .18) {
  c.fillStyle = colour
  c.globalAlpha = amount
  for (let i = 0; i < 7500; i++) c.fillRect(600 * noise(i), 400 * noise(-i), 1.4, .85)
  c.globalAlpha = 1
}

export function halo(c: Pen, x: number, y: number, radius: number, ink: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, radius)
  g.addColorStop(0, ink)
  g.addColorStop(1, ink + "00")
  disc(c, x, y, radius, g)
}

export function crosses(c: Pen, ink: string) {
  c.strokeStyle = ink
  c.lineWidth = .75
  for (const x of [24, 576]) for (const y of [24, 376]) {
    line(c, x - 7, y, x + 7, y)
    line(c, x, y - 7, x, y + 7)
  }
}

// Share a single projection of the guide’s 3D model between the two print processes.
let surface: Float32Array | undefined
export function tone(x: number, y: number) {
  surface ??= brainSurface(16, 512).tones
  const column = Math.round(x) - 44
  if (column < 0 || column >= 512) return 0
  return Math.min(1, surface[(Math.round(y) - 8) * 512 + column] || 0)
}

export function field() {
  const sheet = document.createElement("canvas")
  sheet.width = 600
  sheet.height = 400
  return sheet.getContext("2d")!
}

export function letters(c: Pen, word: string, ink: string) {
  c.font = "600 240px Newsreader, Georgia, serif"
  c.textAlign = "center"
  c.textBaseline = "alphabetic"
  const m = c.measureText(word)
  c.fillStyle = ink
  const baseline = 200 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2
  c.fillText(word, 300, baseline, 515)
  return baseline
}
