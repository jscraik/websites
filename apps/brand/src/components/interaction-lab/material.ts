import { bell, clamp, disc, dust, ground, line, noise, path, TAU, tint } from "./paper.ts"
import type { Draw, Inks, Pen } from "./paper.ts"

const { sin, cos, PI, floor, abs } = Math

function impression(c: Pen, p: number, r: number, k: Inks) {
  const x = 3.5 * cos(p * TAU), y = 3.5 * sin(p * TAU)
  const colours = [tint(k.paper, k.ink, .32), k.paper, tint(k.paper, k.ink, .095)]
  for (const [i, offset] of [-1, 1, 0].entries()) {
    c.strokeStyle = colours[i]
    c.beginPath()
    c.arc(300 + x * offset, 200 + y * offset, r, 0, TAU)
    c.stroke()
  }
}

export const relief: Draw = (c, p, k) => {
  ground(c, tint(k.paper, k.ink, .095))
  c.lineWidth = 9
  for (let r = 37; r < 170; r += 16) impression(c, p, r, k)
  dust(c, k.paper, .8)
  dust(c, k.ink, .05)
}

function thread(c: Pen, x: number, y: number, ink: string) {
  c.strokeStyle = ink
  c.lineWidth = 3.8
  line(c, x - 3.5, y - 4, x, y + 3)
  line(c, x, y + 3, x + 3.5, y - 4)
}

function row(c: Pen, y: number, sewn: boolean, k: Inks) {
  for (let x = -30; x < 31; x++) {
    const v = 7 * sin(x * .22) * bell(x / 21)
    const blue = abs(y - v) < 5
    const threadColour = abs(y - v) < 1.1 ? k.orange : k.blue
    thread(c, 300 + 10 * x, 200 + y * 9, sewn && blue ? threadColour : k.deep)
  }
}

export const stitch: Draw = (c, p, k) => {
  ground(c, k.ink)
  c.lineCap = "round"
  const edge = floor(p * 24) - 12
  for (let y = -23; y <= 23; y++) row(c, y, y <= edge, k)
  c.strokeStyle = k.paper
  c.lineWidth = 1.6
  line(c, 405, 215 + edge * 9, 549, 215 + edge * 9)
  line(c, 534, 214 + edge * 9, 548, 214 + edge * 9)
}

function contour(c: Pen, r: number, x: number, y: number, seed: number) {
  path(c, 170, j => {
    const a = TAU * j / 170, b = seed + .01 * r
    const radius = r * (1 + .14 * cos(a * 3 + b) + .09 * sin(a * 7 - b) + .03 * cos(a * 19 + b))
    return [x + radius * cos(a) * 1.09, y + radius * sin(a)]
  })
}

export const chart: Draw = (c, p, k) => {
  ground(c, k.deep)
  for (const [x, y, size] of [[129, 154, 97], [386, 202, 160], [221, 314, 54]]) {
    const water = size * (1 - .81 * p)
    for (let r = 5; r <= size; r += 4) {
      c.strokeStyle = r <= water ? k.paper : k.navy
      c.lineWidth = r % 20 === 5 ? 1.75 : .8
      contour(c, r, x, y, x)
    }
    disc(c, x, y, 4, k.orange)
  }
}

export const foil: Draw = (c, p, k) => {
  ground(c, k.ink)
  c.translate(300, 200)
  c.lineWidth = 1.55
  for (let i = 0; i < 680; i++) {
    const a = TAU * i / 680, b = 1.3 * cos(6 * a + p)
    const t = .5 + .5 * sin(3 * a + p * TAU + b)
    c.strokeStyle = tint(t < .5 ? k.navy : k.orange, k.paper, sin(t * PI) ** 4)
    const inner = 83 + 27 * sin(5 * a + p)
    line(c, inner * cos(a - .4), inner * sin(a - .4), 167 * cos(a), 167 * sin(a))
  }
  disc(c, 0, 0, 25, k.orange)
}

function pigment(x: number, y: number, k: Inks) {
  const horizon = 223 + 9 * cos(x / 72)
  if (y < horizon - 70 * bell((x - 530) / 126) && Math.hypot(x - 231, y - 162) < 47) return k.orange
  if (y < horizon - 90 * bell((x - 530) / 126)) return tint(k.navy, k.paper, y / 228)
  if (y < horizon + 8) return k.deep
  if (abs(x - 224) < 23 * (1 + cos(y * .45))) return k.orange
  return tint(k.blue, k.deep, .4 + (y - horizon) / 320)
}

export const brushes: Draw = (c, p, k) => {
  ground(c, k.navy)
  c.lineCap = "round"
  for (let i = 0; i < 5400; i++) {
    const x = 630 * noise(i) - 16, y = 410 * noise(i - 8791) - 5
    const w = 4 + noise(i + 98) * (12 + 38 * p)
    c.strokeStyle = pigment(x, y, k)
    c.globalAlpha = clamp(.38 + .58 * noise(i + 915))
    c.lineWidth = w * .36
    line(c, x - w, y + 3 * cos(x / 57), x + w, y)
  }
  dust(c, k.paper, .12)
}
