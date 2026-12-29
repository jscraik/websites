import { drafting, face, phase, plane, project, ring, trace } from "./draft.ts"
import type { Site } from "./draft.ts"
import { disc, lerp, line, TAU } from "./paper.ts"
import type { Draw, Inks, Pen } from "./paper.ts"

function block(c: Pen, x: number, y: number, z: number, size: number, inks: Inks, hot: boolean) {
  const a = x - size / 2, b = x + size / 2
  const u = y - size / 2, v = y + size / 2
  const floor = z - size * .68
  const rim = hot ? inks.orange : inks.paper + "bc"
  face(c, [[a, v, z], [b, v, z], [b, v, floor], [a, v, floor]], inks.ink, rim)
  face(c, [[b, u, z], [b, v, z], [b, v, floor], [b, u, floor]], hot ? inks.orange : inks.navy, rim)
  face(c, [[a, u, z], [b, u, z], [b, v, z], [a, v, z]], hot ? inks.orange : inks.deep, rim)
}

function tile(c: Pen, i: number, j: number, p: number, inks: Inks) {
  const distance = phase(p, (i + j + 2) * .1, .6)
  const x = i * (70 + 32 * distance), y = j * (70 + 32 * distance)
  const z = 15 + 72 * distance * Math.cos((i - j + 2) * Math.PI / 2)
  block(c, x, y, z, 65, inks, i === 0 && j === 0)
  plane(c, x, y, z, () => {
    c.beginPath()
    c.rect(-32, -32, 64, 64)
    c.clip()
    c.translate(-70 * i, -70 * j)
    ring(c, 66, 15, inks.blue)
    ring(c, 86, 1.5, inks.paper)
    if (i === 0 && j === 0) disc(c, 0, 0, 15, inks.deep)
  })
}

export const tiles: Draw = (c, p, inks) => {
  drafting(c, inks)
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) tile(c, i, j, p, inks)
}

const steps: Site[] = [[-162, 55, 0], [-92, 55, 0], [-92, -28, 0], [59, -28, 0], [59, -110, 0], [132, -110, 0]]

function along(t: number): Site {
  const position = (steps.length - 1) * t
  const index = Math.min(steps.length - 2, Math.floor(position))
  const a = steps[index], b = steps[index + 1]
  return [lerp(a[0], b[0], position - index), lerp(a[1], b[1], position - index), 0]
}

function terminal(c: Pen, point: Site, done: boolean, inks: Inks) {
  const [x, y, z] = point
  block(c, x, y, z - 1, 38, inks, false)
  plane(c, x, y, z, () => {
    ring(c, 11, done ? 4 : 1.75, done ? inks.blue : inks.paper)
    if (done) disc(c, 0, 0, 5, inks.blue)
  })
}

export const route: Draw = (c, p, inks) => {
  drafting(c, inks)
  c.setLineDash([3, 5])
  c.strokeStyle = inks.paper + "a0"
  line(c, ...project(-92, -28, 0), ...project(-92, -116, 0))
  line(c, ...project(59, -28, 0), ...project(59, 94, 0))
  c.setLineDash([])
  terminal(c, [-92, -116, 0], false, inks)
  terminal(c, [59, 94, 0], false, inks)
  for (const [i, point] of steps.entries()) terminal(c, point, p >= i / 5, inks)
  trace(c, along, p, inks)
}

function section(c: Pen, n: number, depth: number, inks: Inks) {
  const radius = 115 * Math.sqrt(1 - (n / 13) ** 2)
  const near = Math.abs(depth - n)
  c.save()
  c.transform(.9, .44, 0, 1, ...project(0, -n * 12, 0))
  c.beginPath()
  c.arc(0, 0, radius, 0, TAU)
  c.fillStyle = near < .55 ? inks.blue + "77" : inks.deep + "23"
  c.fill()
  ring(c, radius, near < .55 ? 3 : 1.4, near < .55 ? inks.paper : inks.blue + "bd")
  disc(c, 0, -radius, 2, inks.paper)
  c.restore()
}

export const slicesOfLight: Draw = (c, p, inks) => {
  drafting(c, inks)
  const depth = 24 * p - 12
  for (let n = 12; n >= -12; n--) section(c, n, depth, inks)
  trace(c, t => [0, (1 - 2 * t) * 234, 0], (depth + 19.5) / 39, inks)
  planeOfLight(c, depth, inks)
}

function planeOfLight(c: Pen, depth: number, inks: Inks) {
  const [x, y] = project(0, -depth * 12, 0)
  c.save()
  c.transform(.9, .44, 0, 1, x, y)
  c.setLineDash([3, 6])
  c.strokeStyle = inks.paper
  c.lineWidth = 1.25
  const size = 121 - Math.abs(depth) * 3.2
  c.strokeRect(-size, -size, size * 2, size * 2)
  c.setLineDash([])
  ring(c, 115 * Math.sqrt(1 - (depth / 13) ** 2), 2.5, inks.paper)
  c.restore()
}
