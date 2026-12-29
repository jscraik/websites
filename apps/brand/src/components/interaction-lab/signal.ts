import { bell, clamp, crosses, disc, dust, ground, halo, line, path, TAU, tint, tone } from "./paper.ts"
import type { Draw, Inks, Pen } from "./paper.ts"

const { sin, cos, abs, hypot, atan2, PI, max } = Math

function ridge(c: Pen, y: number, scan: number, side: number) {
  for (let i = 0; i <= 256; i++) {
    const x = 300 + (2 * i - 256) * side
    const t = tone(x, y)
    const lift = bell((x - scan) / 45)
    const wave = t * (2 + lift * 6) + lift * sin(y / 12 + x / 11) * 1.8
    const width = t ? .22 + 1.54 * t : 0
    c.lineTo(x, y - wave + width * side)
  }
}

export const folds: Draw = (c, p, { deep, blue, paper, orange }) => {
  ground(c, deep)
  const x = 80 + 440 * p, g = c.createLinearGradient(x - 83, 0, x + 83, 0)
  for (const [i, colour] of [blue, paper, orange, paper, blue].entries()) g.addColorStop([0, .4, .5, .6, 1][i], colour)
  c.fillStyle = g
  for (let y = 24; y < 380; y += 4) {
    c.beginPath()
    ridge(c, y, x, 1)
    ridge(c, y, x, -1)
    c.fill()
  }
  c.strokeStyle = orange
  line(c, x, 18, x, 30)
  line(c, x, 371, x, 383)
}

function screen(c: Pen, colour: string, offset: number, phase: number) {
  c.fillStyle = colour
  c.beginPath()
  for (let y = -176; y <= 176; y += 4) for (let x = -176; x <= 176; x += 4) {
    const a = atan2(y, x), r = hypot(y, x)
    const curve = r - 109 - 20 * sin(3 * a + phase + r / 40)
    const shade = clamp(1 - (curve / 47) ** 2) * (.62 + .38 * cos(2 * a - phase + r / 20))
    if (!shade) continue
    const size = .4 + 2.26 * shade, u = 300 + x + offset, v = 200 + y
    c.moveTo(u + size, v)
    c.arc(u, v, size, 0, TAU)
  }
  c.fill()
}

export const register: Draw = (c, p, { paper, ink, orange, blue }) => {
  ground(c, paper)
  crosses(c, ink)
  c.globalCompositeOperation = "multiply"
  screen(c, blue, -p * 68, 0)
  screen(c, orange, p * 68, p * PI)
  c.globalCompositeOperation = "source-over"
  disc(c, 300, 200, 12, ink)
  dust(c, paper, .42)
}

function typeRow(c: Pen, p: number, row: number, k: Inks) {
  const z = row / 29, side = (z - .5) * 165
  const word = "brAInwav  ·  "
  for (let i = 0; i < 81; i++) {
    const x = i * 7.6, u = x - 300
    const y = 205 + side + sin(u / 75 + z * 3 + p) * (30 + p * 99) * bell(u / 295)
    const char = word[(i + row) % word.length]
    c.fillStyle = char === "A" || char === "I" ? k.orange : k.paper
    c.fillText(char, x, y)
  }
}

export const tide: Draw = (c, p, k) => {
  ground(c, k.navy)
  c.font = '600 12px "Geist Mono", monospace'
  for (let j = 0; j < 30; j++) {
    c.globalAlpha = .23 + .77 * j / 29
    typeRow(c, p, j, k)
  }
}

function trail(c: Pen, p: number, row: number, k: Inks) {
  const a = TAU * row * (.04 + p * .47) / 110, f = 1 - row / 115
  c.globalAlpha = f ** 1.2
  for (let j = 0; j < 76; j++) {
    const b = TAU * j / 76, r = 131 + 52 * cos(b + a)
    const x = 300 + 1.15 * r * cos(3 * a + .8), y = 200 + r * .73 * sin(4 * a) + 44 * sin(b)
    disc(c, x, y, .46 + 1.56 * f, j < 12 ? k.orange : k.paper)
  }
}

export const orbit: Draw = (c, p, k) => {
  ground(c, k.deep)
  for (let j = 110; j >= 0; j--) trail(c, p, j, k)
}

function graticule(c: Pen, k: Inks) {
  ground(c, k.ink)
  c.globalAlpha = .32
  halo(c, 300, 200, 280, k.navy)
  c.strokeStyle = k.blue
  c.lineWidth = .55
  for (let x = 20; x <= 580; x += 40) line(c, x, 40, x, 360)
  for (let y = 40; y <= 360; y += 40) line(c, 20, y, 580, y)
  c.globalAlpha = 1
}

export const scope: Draw = (c, p, k) => {
  graticule(c, k)
  for (let i = 0; i < 3; i++) {
    c.lineWidth = [12, 5, 1.6][i]
    c.globalAlpha = [.16, .45, 1][i]
    c.strokeStyle = i === 2 ? k.paper : k.blue
    path(c, 960, j => [300 + 197 * sin(TAU * j / 320), 200 + 132 * cos(TAU * j / 240 + PI * p)])
  }
  c.fillStyle = k.ink
  for (let y = 0; y < 400; y += 3) c.fillRect(0, y, 600, 1)
  disc(c, 300, 200 + 132 * cos(PI * p), 5, k.orange)
}

export const current: Draw = (c, p, k) => {
  ground(c, k.paper)
  const x = 145 + p * 310
  for (let j = -58; j <= 58; j++) {
    const offset = 3.5 * j
    c.strokeStyle = tint(k.ink, k.navy, abs(j) / 45)
    c.lineWidth = max(.45, 1.65 - abs(j / 42))
    path(c, 200, i => {
      const u = 3 * i - x
      const bend = Math.sign(j || 1) * 88 * bell(u / 117) * bell(j / 28)
      return [3 * i, 200 + offset + bend + 7 * sin((u + j) / 28)]
    })
  }
  disc(c, x, 200, 66, k.orange)
}
