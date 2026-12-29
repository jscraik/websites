import { clamp, disc, ground, line, path, tint } from "./paper.ts"
import type { Draw, Inks, Pen } from "./paper.ts"

export function label(c: Pen, text: string, x: number, y: number, ink: string, size = 22) {
  c.font = "500 " + size + 'px "Geist Mono", monospace'
  c.textAlign = "center"
  c.fillStyle = ink
  c.fillText(text, x, y)
}

function sea(c: Pen, k: Inks) {
  c.fillStyle = k.deep
  c.fillRect(0, 163, 480, 137)
  for (let i = 0; i < 39; i++) {
    c.lineWidth = 1.65
    c.strokeStyle = tint(k.blue, k.deep, i / 42)
    path(c, 160, j => [j * 3, 165 + i * 4 + 7 * Math.sin(j / 14 + i / 5) + 3 * Math.sin(j / 5)])
  }
}

function tide(c: Pen, k: Inks) {
  const g = c.createLinearGradient(0, 0, 0, 170)
  g.addColorStop(0, k.navy)
  g.addColorStop(.72, k.blue)
  g.addColorStop(1, tint(k.blue, k.paper, .8))
  c.fillStyle = g
  c.fillRect(0, 0, 480, 300)
  disc(c, 300, 96, 54, k.orange)
  sea(c, k)
  c.font = "600 80px Newsreader, Georgia, serif"
  c.fillStyle = k.paper
  c.textAlign = "center"
  c.fillText("Tide", 300, 264)
}

// Work at the same scale as the fictional tool so the measured edges are real.
export function proof(c: Pen, k: Inks, x: number, y: number, scale: number, width = 180, start = 210) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  c.beginPath()
  c.rect(0, 0, width, 300)
  c.clip()
  c.translate(-start, 0)
  tide(c, k)
  c.restore()
}

function thumbnail(c: Pen, k: Inks, index: number, selection: number) {
  const w = [480, 180, 212][index]
  const z = [.35, .88, .74][index]
  const x = 300 + (index - 1) * 187, focus = clamp(1 - Math.abs(selection - index))
  const y = 198 - 150 * z - 12 * focus
  proof(c, k, x - w * z / 2, y, z, w, [0, 150, 194][index])
  c.strokeStyle = tint(k.ink, k.orange, focus)
  c.lineWidth = 1 + focus * 2
  c.strokeRect(x - w * z / 2 - 6, y - 6, w * z + 12, 300 * z + 12)
  label(c, ["01", "02", "03"][index], x, 371, tint(k.paper, k.orange, focus))
}

export const inbox: Draw = (c, p, k) => {
  ground(c, k.ink)
  for (let i = 0; i < 3; i++) thumbnail(c, k, i, p)
}

function brackets(c: Pen, k: Inks, x: number) {
  c.lineWidth = 2
  c.strokeStyle = k.paper
  c.strokeRect(x, 50, 180, 300)
  for (const side of [x, x + 180]) {
    line(c, side, 25, side, 44)
    line(c, side, 356, side, 375)
  }
}

export const crop: Draw = (c, p, k) => {
  ground(c, k.deep)
  proof(c, k, 60, 50, 1, 480, 0)
  const x = 210 + 60 * clamp(p - 1)
  c.globalAlpha = .16 + .69 * clamp(p)
  c.fillStyle = k.ink
  c.fillRect(60, 50, x - 60, 300)
  c.fillRect(x + 180, 50, 360 - x, 300)
  c.globalAlpha = 1
  brackets(c, k, x)
}

function bar(c: Pen, k: Inks, time: number, i: number) {
  const start = [0, 2, 7][i], duration = [2, 5, 1][i]
  const x = 141 + start * 50, y = 100 + 80 * i
  const ink = i === 1 ? k.orange : k.blue
  label(c, ["Read", "Crop", "Save"][i], 73, y + 27, k.paper)
  c.fillStyle = tint(k.deep, ink, .23)
  c.fillRect(x, y, duration * 50, 38)
  c.fillStyle = ink
  c.fillRect(x, y, clamp((time - start) / duration) * duration * 50, 38)
  if (time >= start + duration) label(c, duration + "s", x + duration * 25, y + 26, k.ink, 20)
}

export const trace: Draw = (c, p, k) => {
  ground(c, k.deep)
  for (let i = 0; i <= 8; i++) {
    c.strokeStyle = tint(k.ink, k.paper, .18)
    line(c, 141 + i * 50, 82, 141 + i * 50, 327)
    label(c, String(i), 141 + i * 50, 61, k.paper, 19)
  }
  for (let i = 0; i < 3; i++) bar(c, k, p, i)
  c.lineWidth = 2
  c.strokeStyle = k.paper
  line(c, 141 + p * 50, 78, 141 + p * 50, 329)
  disc(c, 141 + p * 50, 329, 6, k.paper)
}
