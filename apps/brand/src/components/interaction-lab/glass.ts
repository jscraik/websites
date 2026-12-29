import { bell, clamp, disc, field, ground, letters, line, noise, TAU, tint } from "./paper.ts"
import { sky } from "./light.ts"
import type { Draw, Inks, Pen } from "./paper.ts"

const { abs, sin, floor, PI, sqrt } = Math

function sunset(k: Inks) {
  const back = field()
  sky(back, k, .32)
  disc(back, 308, 188, 128, k.orange)
  back.fillStyle = k.deep
  back.fillRect(0, 274, 600, 126)
  back.fillStyle = k.orange
  for (let i = 0; i < 32; i++) {
    const r = 92 * noise(i) * (1 - i / 32)
    back.fillRect(308 - r, 278 + 4 * i, 2 * r, 1.6)
  }
  return back.canvas
}

export const flute: Draw = (c, p, k) => {
  const src = sunset(k), w = 5 + Math.round(43 * p)
  c.drawImage(src, 0, 0)
  for (let x = 0; x < 600; x++) {
    const d = x % w / w
    const offset = w * (d - .5)
    c.drawImage(src, Math.round(x + offset), 0, 1, 400, x, 0, 1, 400)
    c.globalAlpha = .32 * bell((d - .15) / .12) + .17 * d
    c.fillStyle = d < .48 ? k.paper : k.deep
    c.fillRect(x, 0, 1, 400)
    c.globalAlpha = 1
  }
}

export const slices: Draw = (c, p, k) => {
  const back = field()
  ground(back, k.paper)
  for (let i = 0; i < 7; i++) disc(back, 300, 200, 163 - i * 24, [k.navy, k.paper, k.ink, k.orange][i % 4])
  ground(c, k.paper)
  for (let i = 0; i < 50; i++) {
    const offset = (noise(i) - .5) * 224 * p
    c.drawImage(back.canvas, 0, i * 8, 600, 8, offset, i * 8, 600, 8.5)
  }
}

function mirror(c: Pen, k: Inks, p: number, x: number, y: number) {
  const r = sqrt(x * x + y * y)
  if (r > 1) return
  const z = sqrt(1 - r * r), shine = sin(x * 5 - y * 2 + z * 7 + p * TAU)
  const l = clamp(shine * .44 + .45 + z * .12)
  c.fillStyle = tint(y + z * .18 > .5 ? k.orange : k.blue, k.paper, l ** 4)
  c.globalAlpha = .18 + l * .8
  c.beginPath()
  c.ellipse(300 + x * 168, 200 + y * 168, 4.4, 4.5 * z + .4, Math.atan2(y, x) + PI / 2, 0, TAU)
  c.fill()
}

export const scales: Draw = (c, p, k) => {
  ground(c, k.deep)
  for (let j = -21; j <= 21; j++) for (let i = -18; i <= 18; i++) {
    mirror(c, k, p, (i + .5 * (j % 2)) / 18, j / 21)
  }
}

export const prism: Draw = (c, p, k) => {
  ground(c, k.deep)
  c.beginPath()
  c.moveTo(310, 55)
  c.lineTo(463, 319)
  c.lineTo(157, 319)
  c.closePath()
  c.fillStyle = k.ink
  c.fill()
  c.strokeStyle = k.paper
  c.stroke()
  line(c, 0, 97, 310, 222)
  split(c, p, k)
}

function split(c: Pen, p: number, k: Inks) {
  c.globalAlpha = .72
  for (let i = 0; i < 143; i++) {
    const n = (i - 71) / 71
    c.strokeStyle = tint(k.paper, n < 0 ? k.orange : k.blue, abs(n))
    line(c, 310, 222, 600, 221 + n * (24 + 137 * p))
  }
}

function word(fill: string, ink: string) {
  const back = field()
  ground(back, fill)
  letters(back, "wav", ink)
  return back.canvas
}

export const smear: Draw = (c, p, k) => {
  const src = word(k.paper, k.navy)
  ground(c, k.paper)
  for (let y = 0; y < 400; y++) {
    const shift = 67 * p * bell((y - 200) / 45) * sin(y / 8)
    c.drawImage(src, 0, y, 600, 1, shift, y, 600, 1.5)
  }
}

export const glitch: Draw = (c, p, k) => {
  const src = word(k.deep, k.orange)
  ground(c, k.deep)
  for (let y = 0; y < 400; y += 2) {
    const seed = floor(y / 13)
    const shift = 155 * (noise(seed) - .5) * p + sin(y / 28) * p * 17
    c.drawImage(src, 0, y, 600, 2, shift, y, 600, 1.75)
    if (noise(y - 454) < p * .18) {
      c.fillStyle = k.blue
      c.fillRect(300 + shift, y, 233 * (noise(y) - .5), 2)
    }
  }
}
