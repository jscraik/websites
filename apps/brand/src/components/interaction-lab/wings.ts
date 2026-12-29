import { bell, clamp, disc, ground, noise, TAU, tint } from "./paper.ts"
import type { Draw, Inks, Pen } from "./paper.ts"

const { sin, cos, atan2, abs, hypot, floor } = Math

// Two related prints share the same wing outlines, eyespots and branching veins.
function wing(x: number, y: number) {
  const a = atan2(y, x), r = hypot(x, y)
  const upper = 217 * bell((a + .54) / .52), lower = 141 * bell((a - .55) / .54)
  const edge = 20 + upper + lower + 5 * cos(29 * a)
  if (r >= edge || a < -1.22 || a > 1.31) return 0
  const rim = edge - r
  if (rim < 7) return .97
  const eye = Math.min(hypot(x - 133, y + 62), hypot(x - 79, y - 55) * 1.3)
  if (eye < 25) return eye < 12 ? .91 : .24
  const vein = abs(sin(17 * a + .008 * r - .6 * sin(r / 42)))
  if (rim < 26) return vein < .7 ? .18 : .73
  return clamp(.29 + .43 * vein + .18 * sin(r / 24) + .23 * (vein < .15 ? 1 : 0))
}

function feelers(c: Pen, colour: string) {
  c.strokeStyle = c.fillStyle = colour
  c.lineWidth = 1.7
  c.beginPath()
  c.ellipse(300, 206, 7, 56, 0, 0, TAU)
  c.fill()
  for (const d of [-1, 1]) {
    c.beginPath()
    c.moveTo(300, 157)
    c.quadraticCurveTo(300 + d * 4, 124, 300 + d * 25, 105)
    c.stroke()
    disc(c, 300 + d * 25, 105, 2.5, colour)
  }
}

function dots(c: Pen, gap: number) {
  c.beginPath()
  for (let y = -155; y < 155; y += gap) for (let x = gap / 2; x < 247; x += gap) {
    const shade = wing(x, y)
    if (!shade) continue
    const r = gap * (.1 + .59 * shade)
    c.moveTo(x + r, y)
    c.arc(x, y, r, 0, TAU)
  }
  c.fill()
}

export const moth: Draw = (c, p, k) => {
  ground(c, tint(k.deep, k.navy, .52))
  c.fillStyle = k.paper
  for (const d of [-1, 1]) {
    c.save()
    c.translate(300, 207)
    c.scale(d, 1)
    dots(c, 2 + p * 8)
    c.restore()
  }
  feelers(c, k.paper)
  for (let i = 0; i < 360; i++) disc(c, 600 * noise(i), 400 * noise(-i), .2 + noise(i + 39), k.paper)
}

function cell(c: Pen, p: number, x: number, y: number, k: Inks) {
  const shade = wing(abs(x), y)
  if (!shade) return
  const light = bell((x + 220 - 440 * p) / 122), polygon = 8 + noise(floor(abs(x) + y * 87)) * 2
  c.fillStyle = tint(shade < .56 ? k.navy : k.orange, k.paper, light * shade)
  c.beginPath()
  for (let j = 0; j < 6; j++) c.lineTo(x + polygon * cos(j * TAU / 6), y + polygon * sin(j * TAU / 6))
  c.fill()
  c.stroke()
}

export const panes: Draw = (c, p, k) => {
  ground(c, k.ink)
  c.translate(300, 207)
  c.strokeStyle = k.ink
  c.lineWidth = 1.8
  for (let col = -16; col <= 16; col++) {
    for (let j = -10; j <= 10; j++) cell(c, p, col * 14, j * 16 + abs(col % 2) * 8, k)
  }
  c.translate(-300, -207)
  feelers(c, k.orange)
}
