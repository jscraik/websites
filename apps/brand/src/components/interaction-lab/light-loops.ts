import { disc, ground, halo, line, noise, tint, TAU } from "./paper.ts"
import type { Draw, Inks, Pen } from "./paper.ts"

const { cos, sin } = Math

function flare(c: Pen, x: number, y: number, width: number, colour: string) {
  c.save()
  c.translate(x, y)
  c.scale(width, 1)
  halo(c, 0, 0, 1, colour)
  c.restore()
}

// Each light fans out from the ceiling. Nested translucent cones soften the edge.
function beamColour(c: Pen, ink: string) {
  const g = c.createLinearGradient(0, -285, 0, 0)
  g.addColorStop(0, ink + "25")
  g.addColorStop(.78, ink + "05")
  g.addColorStop(1, ink + "0a")
  return g
}

function shaft(c: Pen, x: number, tilt: number, ink: string) {
  c.translate(x, 281)
  c.transform(1, 0, tilt, 1, 0, 0)
  c.fillStyle = beamColour(c, ink)
  for (let i = 1; i <= 28; i++) {
    const w = i * i * .18
    c.beginPath()
    c.moveTo(-w / 6, -285); c.lineTo(-w, 0); c.lineTo(w, 0); c.lineTo(w / 6, -285)
    c.fill()
  }
}

function pool(c: Pen, x: number, t: number, ink: string) {
  for (let i = 0; i < 64; i++) {
    const d = i * 1.9
    const drift = 13 * sin(t + d / 8) + (noise(i) - .5) * (16 + d * .86)
    const width = noise(-i) * 44 + 8
    c.globalAlpha = .58 * (1 - i / 64) ** 2
    c.strokeStyle = ink
    line(c, x + drift - width, 282 + d, x + drift + width, 282 + d)
  }
}

function beacon(c: Pen, x: number, t: number, ink: string, paper: string) {
  c.save()
  c.globalAlpha = .7 + .25 * cos(t)
  shaft(c, x, .38 * sin(t) + .2, ink)
  c.restore()
  c.save()
  halo(c, x, 281, 45, ink)
  flare(c, x, 281, 145, ink)
  flare(c, x, 281, 65, paper)
  pool(c, x, t, ink)
  c.restore()
}

export const beams: Draw = (c, p, k) => {
  ground(c, k.deep)
  c.globalCompositeOperation = "lighter"
  for (let i = 0; i < 3; i++) {
    const t = p * TAU + i * 2
    beacon(c, 130 + i * 170 + 40 * sin(t), t, i === 1 ? k.orange : k.blue, k.paper)
  }
}

function rim(c: Pen, k: Inks, t: number) {
  c.translate(300, 200)
  c.rotate(t)
  const light = c.createRadialGradient(0, 0, 115, 0, 0, 226)
  light.addColorStop(0, k.paper)
  light.addColorStop(.035, k.blue)
  light.addColorStop(.2, k.navy)
  light.addColorStop(1, k.deep + "00")
  disc(c, 0, 0, 226, light)
  c.globalCompositeOperation = "lighter"
  halo(c, 125, 0, 149, k.orange)
  halo(c, 120, 0, 45, k.orange)
  halo(c, -115, 0, 80, k.blue)
}

function corona(c: Pen, k: Inks, t: number) {
  for (let i = 0; i < 540; i++) {
    const angle = TAU * i / 540
    const reach = 118 + (20 + 47 * noise(i)) * (.66 + .33 * cos(angle * 6 + t))
    c.strokeStyle = cos(angle) > .65 ? k.orange : k.blue
    c.globalAlpha = noise(-i) * .24
    line(c, 116 * cos(angle), 116 * sin(angle), reach * cos(angle), reach * sin(angle))
  }
  c.globalAlpha = 1
}

export const eclipse: Draw = (c, p, k) => {
  ground(c, k.deep)
  rim(c, k, p * TAU)
  corona(c, k, p * TAU)
  c.globalCompositeOperation = "source-over"
  disc(c, -4, 0, 118, k.deep)
  halo(c, 118, 0, 22, k.orange)
  disc(c, 118, 0, 5, k.paper)
  disc(c, -120, 0, 2.5, tint(k.paper, k.blue, .4))
}
