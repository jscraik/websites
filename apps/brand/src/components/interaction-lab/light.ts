import { bell, clamp, disc, dust, ground, halo, line, noise, path, TAU, tint, tone } from "./paper.ts"
import type { Draw, Inks, Pen } from "./paper.ts"

const { sin, cos, abs, hypot, min, max } = Math

export function sky(c: Pen, k: Inks, dawn: number) {
  const g = c.createLinearGradient(0, 0, 0, 325)
  g.addColorStop(0, tint(k.deep, k.blue, .08 + dawn * .66))
  g.addColorStop(.46, tint(k.navy, k.paper, dawn * .7))
  g.addColorStop(.76, tint(k.blue, k.orange, dawn))
  g.addColorStop(1, k.ink)
  ground(c, g)
}

function ridge(c: Pen, k: Inks, i: number, dawn: number) {
  c.fillStyle = tint(k.ink, k.blue, (6 - i) * (.054 + dawn * .075))
  c.beginPath()
  c.moveTo(-4, 402)
  for (let x = -4; x <= 604; x += 3) {
    const y = 207 + i * 29 + 40 * sin(x / 130 + i) + 17 * cos(x / 37 - i)
    c.lineTo(x, y - noise(x + i) * 5)
  }
  c.lineTo(604, 402)
  c.fill()
}

function hut(c: Pen, k: Inks, p: number) {
  c.fillStyle = k.deep
  c.fillRect(357, 246, 41, 28)
  c.beginPath()
  c.moveTo(351, 247)
  c.lineTo(377, 231)
  c.lineTo(404, 247)
  c.fill()
  c.globalAlpha = .85 * p
  halo(c, 383, 255, 14 + 132 * p, k.orange)
  c.globalAlpha = 1
  c.fillStyle = k.orange
  c.fillRect(377, 250, 12, 10)
}

export const windowLight: Draw = (c, p, k) => {
  sky(c, k, .06)
  for (let i = 0; i < 130; i++) disc(c, noise(i) * 600, noise(i - 428) * 158, noise(-i), k.paper)
  for (let i = 0; i < 3; i++) ridge(c, k, i, 0)
  c.fillStyle = k.deep
  c.beginPath()
  c.moveTo(0, 345)
  c.bezierCurveTo(176, 322, 388, 210, 608, 303)
  c.lineTo(608, 404)
  c.lineTo(0, 404)
  c.fill()
  hut(c, k, p)
  dust(c, k.paper, .11)
}

export const gradient: Draw = (c, p, k) => {
  sky(c, k, p)
  disc(c, 233, 176, 44, k.paper)
  for (let i = 0; i < 7; i++) ridge(c, k, i, p)
  dust(c, k.paper, .21)
}

export const lens: Draw = (c, p, k) => {
  sky(c, k, .32)
  for (let i = 0; i < 6; i++) ridge(c, k, i, .28)
  c.globalCompositeOperation = "screen"
  c.globalAlpha = .38 + .62 * p
  halo(c, 47, 251, 100 + 280 * p, k.orange)
  c.fillStyle = k.orange
  c.fillRect(43 + p * 69, 0, p * 9 + 1, 400)
  for (let i = 0; i < 8; i++) halo(c, 89 + p * i * 13, 406 - 50 * i, 12 + p * 44, k.orange)
  c.globalCompositeOperation = "source-over"
  dust(c, k.paper)
}

function lights(c: Pen, k: Inks) {
  sky(c, k, .15)
  for (let i = 0; i < 50; i++) {
    const x = i * 13, h = 13 + noise(i) * 90
    c.fillStyle = k.deep
    c.fillRect(x, 235 - h, 14, h)
    const ink = i % 3 ? k.paper : k.orange
    disc(c, x + 6, 226 - h * noise(140 - i), 1 + 2 * noise(-i), ink)
    c.globalAlpha = .45
    c.strokeStyle = ink
    for (let j = 0; j < 13; j++) line(c, x + j % 5, 250 + 6 * j, x + 9 - j % 3, 250 + 6 * j)
    c.globalAlpha = 1
  }
}

export const rain: Draw = (c, p, k) => {
  lights(c, k)
  c.strokeStyle = k.paper
  c.lineCap = "round"
  for (let i = 0; i < 3900; i++) {
    const x = noise(i) * 620, y = noise(-i) * 410 - 8
    const edge = hypot(x - 300, y - 198)
    if (edge < 310 * p) continue
    c.globalAlpha = .05 + .6 * noise(7131 + i) * clamp((edge - 310 * p) / 29)
    c.lineWidth = 1.5 * noise(34 - i) + .4
    line(c, x, y, x - 2, y + 3 + noise(i + 94) * 18)
  }
}

export const negative: Draw = (c, p, k) => {
  ground(c, k.paper)
  c.fillStyle = k.ink
  for (let y = 20; y < 380; y += 3) for (let x = 54; x < 546; x += 3) {
    const t = tone(x, y)
    if (!t) continue
    const distance = abs(t - p), size = .45 + 2.65 * clamp(distance * 2)
    c.fillRect(x, y, size, size)
  }
  dust(c, k.ink, .08)
}

function ripple(x: number, y: number, p: number) {
  const a = x / 36 + .75 * cos(y / 26 + p * TAU) + .55 * sin(x / 19 - y / 42)
  const b = y / 29 + .91 * sin(x / 42 - p * 4) + .55 * cos(y / 15 - x / 43)
  return min(abs(sin(a + b)), abs(cos(a - b)))
}

export const pool: Draw = (c, p, k) => {
  ground(c, k.navy)
  disc(c, 300, 200, 123, k.orange)
  c.globalCompositeOperation = "screen"
  c.strokeStyle = k.paper
  for (let j = 0; j < 120; j++) {
    c.globalAlpha = .12 + .27 * bell((j - 60) / 41)
    c.lineWidth = .55
    path(c, 180, i => {
      const x = i * 3.34, y = j * 4 - 40
      return [x, y + max(0, 1 - ripple(x, y, p)) * 36]
    })
  }
}
