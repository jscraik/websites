import { bell, disc, ground, line, noise, TAU, tint } from "./paper.ts"
import type { Draw, Inks, Pen } from "./paper.ts"

const { sin, cos, exp, hypot } = Math

// Sample the same travelling wave for displacement and for the size of each dot.
function row(c: Pen, y: number, t: number) {
  c.beginPath()
  for (let x = -300; x <= 300; x += 8) {
    const d = hypot(x, y)
    if (d < 18) continue
    const phase = d / 17 - t
    const u = 300 + x * (1 + 6 * sin(phase) / d)
    const v = 200 + y * (1 + 6 * sin(phase) / d)
    const r = (.64 + 3.2 * bell(2.75 * sin(phase / 2))) * bell(d / 310)
    c.moveTo(u + r, v)
    c.arc(u, v, r, 0, TAU)
  }
  c.fill()
}

export const echoes: Draw = (c, p, k) => {
  ground(c, k.ink)
  for (let y = -200; y <= 200; y += 8) {
    c.fillStyle = tint(k.paper, k.blue, .55 + .45 * sin(y / 78))
    row(c, y, p * TAU)
  }
  disc(c, 300, 200, 9 + 2 * cos(p * TAU), k.orange)
}

function arch(c: Pen, k: Inks) {
  c.fillStyle = k.navy
  c.beginPath()
  c.arc(300, 164, 126, Math.PI, TAU)
  c.lineTo(426, 199)
  c.lineTo(174, 199)
  c.fill()
  disc(c, 300, 144, 40, k.orange)
}

function reflection(c: Pen, y: number, t: number, k: Inks) {
  const swell = sin(y * .19 - 2 * t + sin(y / 13 + t)) + .42 * sin(y * .63 - t)
  const x = 300 + (5 + y / 4) * swell + (noise(y) - .5) * y * .27
  const w = Math.sqrt(Math.max(0, 126 ** 2 - Math.max(0, .88 * y - 35 + 8 * swell) ** 2))
  c.lineWidth = 2.4 + .9 * cos(y * .14 - t)
  c.strokeStyle = k.navy
  line(c, x - w, y + 201, x + w, y + 201)
  const sun = 40 ** 2 - (y - 56 + 8 * swell) ** 2
  if (sun <= 0) return
  c.strokeStyle = k.orange
  line(c, x - Math.sqrt(sun), y + 201, x + Math.sqrt(sun), y + 201)
}

export const water: Draw = (c, p, k) => {
  ground(c, k.paper)
  arch(c, k)
  for (let y = 2; y < 195; y += 4) {
    c.globalAlpha = exp(-((y / 166) ** 3))
    reflection(c, y, p * TAU, k)
  }
}
