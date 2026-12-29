import { crosses, disc, dust, field, ground, letters, line, noise, TAU, tint } from "./paper.ts"
import type { Draw, Inks, Pen } from "./paper.ts"

function sheet(c: Pen, angle: number, ink: string, k: Inks) {
  c.save()
  c.translate(300, 306)
  c.rotate(angle)
  c.fillStyle = ink
  c.fillRect(-86, -230, 172, 268)
  c.strokeStyle = k.ink
  c.lineWidth = .7
  c.strokeRect(-86, -230, 172, 268)
  disc(c, 0, -144, 60, k.paper)
  disc(c, 0, -144, 40, ink)
  for (let y = -55; y < -10; y += 7) line(c, -58, y, 58 * noise(y), y)
  c.restore()
}

export const press: Draw = (c, p, k) => {
  ground(c, k.paper)
  crosses(c, k.ink)
  sheet(c, -p * 1.17, k.navy, k)
  sheet(c, p * 1.17, k.blue, k)
  sheet(c, 0, k.orange, k)
  dust(c, k.ink, .18)
  dust(c, k.paper, .55)
  disc(c, 300, 306, 7, k.ink)
  disc(c, 299, 305, 3, k.paper)
}

function dial(c: Pen, y: number, r: number, depth: number) {
  c.fillStyle = c.strokeStyle
  for (const level of [y + depth, y]) {
    c.beginPath()
    c.ellipse(300, level, r, r * .32, 0, 0, TAU)
    c.stroke()
  }
  for (let i = 0; i <= 64; i++) {
    const a = i * Math.PI / 64, x = 300 + r * Math.cos(a), v = y + r * .32 * Math.sin(a)
    line(c, x, v, x, v + depth)
  }
}

export const sketch: Draw = (c, p, k) => {
  ground(c, k.navy)
  c.strokeStyle = k.paper
  c.lineWidth = .75
  c.setLineDash([4, 6])
  for (const x of [173, 300, 427]) line(c, x, 28, x, 372)
  c.setLineDash([])
  dial(c, 215 + p * 102, 131, 9)
  dial(c, 172, 149, 27)
  dial(c, 157 - p * 120, 122, 15)
  c.strokeStyle = k.orange
  c.lineWidth = 5
  line(c, 300, 157 - p * 120, 354, 124 - p * 120)
}

// Leave a solid letter at the heart of each set of contour lines.
export const type: Draw = (c, p, k) => {
  ground(c, k.paper)
  const baseline = letters(c, "wav", k.ink)
  c.lineJoin = "round"
  const gap = 3.8 + p * 11
  for (let w = 73; w > 4; w -= gap) {
    c.lineWidth = w
    c.strokeStyle = k.navy
    c.strokeText("wav", 300, baseline, 515)
    c.lineWidth = Math.max(3, w - gap * .35)
    c.strokeStyle = k.paper
    c.strokeText("wav", 300, baseline, 515)
  }
  letters(c, "wav", k.ink)
}

function bulbGrid(c: Pen, p: number, k: Inks) {
  const stamp = field()
  letters(stamp, "wav", k.paper)
  const mask = stamp.getImageData(0, 0, 600, 400).data
  for (let x = 0; x < 600; x += 7) for (let y = 0; y < 400; y += 7) {
    const lit = mask[4 * (x + 600 * y) + 3] > 125
    const colour = x <= p * 545 + 38 ? k.orange : k.navy
    disc(c, x, y, lit ? 2.9 : 1.7, lit ? colour : k.ink)
  }
}

export const bulbs: Draw = (c, p, k) => {
  ground(c, k.deep)
  bulbGrid(c, p, k)
}

function coastline(x: number, y: number, k: Inks) {
  if (y > 285 + 28 * Math.sin(x / 84) - x / 6) return k.ink
  if (y > 240 + 18 * Math.sin(x / 50) - x / 8) return k.navy
  if (Math.hypot(x - 208, y - 155) < 65) return k.orange
  if (y > 189 + 20 * Math.sin(x / 66)) return k.blue
  return tint(k.paper, k.blue, .16 + .18 * Math.floor((180 - y) / 64))
}

export const mosaic: Draw = (c, p, k) => {
  const size = 4 + Math.round(p * 32)
  for (let x = 0; x < 600; x += size) for (let y = 0; y < 400; y += size) {
    c.fillStyle = coastline(x, y, k)
    c.fillRect(x, y, size + .5, size + .5)
  }
}
