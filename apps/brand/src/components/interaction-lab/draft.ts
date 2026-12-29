import { clamp, crosses, disc, ground, line, path, TAU } from "./paper.ts"
import type { Inks, Pen, Point } from "./paper.ts"

export type Site = [number, number, number]
export const project = (x: number, y: number, z: number): Point => [300 + .9 * (x - y), 200 + .44 * (x + y) - z]
export const phase = (p: number, start: number, length: number) => {
  const t = clamp((p - start) / length)
  return t * t * (3 - 2 * t)
}

export function drafting(c: Pen, inks: Inks) {
  ground(c, inks.deep)
  c.lineJoin = "round"
  c.lineCap = "round"
  const grid = c.createRadialGradient(300, 200, 18, 300, 200, 342)
  grid.addColorStop(0, inks.paper + "39")
  grid.addColorStop(1, inks.paper + "00")
  c.strokeStyle = grid
  c.lineWidth = .8
  for (let k = -11; k <= 11; k++) {
    line(c, ...project(-420, k * 36, -66), ...project(420, k * 36, -66))
    line(c, ...project(k * 36, -420, -66), ...project(k * 36, 420, -66))
  }
  crosses(c, inks.paper + "72")
}

export function face(c: Pen, points: Site[], fill: string, edge: string) {
  c.fillStyle = fill
  c.strokeStyle = edge
  c.lineWidth = 1.25
  c.beginPath()
  for (const point of points) c.lineTo(...project(...point))
  c.closePath()
  c.fill()
  c.stroke()
}

export function plane(c: Pen, x: number, y: number, z: number, paint: () => void) {
  c.save()
  c.transform(.9, .44, -.9, .44, ...project(x, y, z))
  paint()
  c.restore()
}

export function frame(c: Pen, x: number, y: number, w: number, h: number, ink: string) {
  c.lineWidth = 1.4
  c.strokeStyle = ink
  c.strokeRect(x, y, w, h)
  c.fillStyle = ink
  for (const i of [x, x + w]) for (const j of [y, y + h]) c.fillRect(i - 3, j - 3, 6, 6)
}

export function ring(c: Pen, radius: number, weight: number, ink: string) {
  c.strokeStyle = ink
  c.lineWidth = weight
  c.beginPath()
  c.arc(0, 0, radius, 0, TAU)
  c.stroke()
}

export function trace(c: Pen, route: (t: number) => Site, p: number, inks: Inks) {
  c.lineWidth = 1.5
  c.strokeStyle = inks.paper + "70"
  path(c, 130, i => project(...route(i / 130)))
  c.strokeStyle = inks.blue
  c.lineWidth = 3.5
  path(c, 130, i => project(...route(i / 130 * p)))
  const xy = project(...route(p))
  disc(c, ...xy, 9, inks.deep)
  disc(c, ...xy, 6, inks.orange)
}

export function guides(c: Pen, corners: Site[], height: number, ink: string) {
  c.setLineDash([2, 5])
  c.lineWidth = 1.2
  c.strokeStyle = ink
  for (const [x, y, z] of corners) line(c, ...project(x, y, z), ...project(x, y, z + height))
  c.setLineDash([])
}
