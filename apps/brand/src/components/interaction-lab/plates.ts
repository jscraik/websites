import { drafting, face, frame, guides, phase, plane, project, ring, trace } from "./draft.ts"
import type { Site } from "./draft.ts"
import { disc, line, path, TAU } from "./paper.ts"
import type { Draw, Inks, Pen } from "./paper.ts"

function rays(c: Pen, inks: Inks) {
  c.strokeStyle = inks.paper
  for (let k = 0; k < 72; k++) {
    const outer = 76 + 15 * Math.cos(k * TAU / 18)
    c.lineWidth = k % 3 === 0 ? 3.5 : 1
    line(c, 55, 0, outer, 0)
    c.rotate(TAU / 72)
  }
}

function impression(c: Pen, i: number, inks: Inks) {
  const ink = [inks.paper, inks.blue, inks.orange][i]
  c.fillStyle = inks.deep + (i ? "63" : "ec")
  c.fillRect(-111, -111, 222, 222)
  frame(c, -111, -111, 222, 222, ink)
  if (i === 0) rays(c, inks)
  if (i === 1) ring(c, 44, 15, ink)
  if (i === 2) disc(c, 0, 0, 26, ink)
}

export const layers: Draw = (c, p, inks) => {
  drafting(c, inks)
  const base = -66 * phase(p, 0, .84)
  const corners: Site[] = [[-111, -111, base], [111, -111, base], [-111, 111, base], [111, 111, base]]
  const rise = 72 * phase(p, .14, .86)
  guides(c, corners, rise - base, inks.paper + "ac")
  const heights = [base, 0, rise]
  heights.forEach((z, i) => plane(c, 0, 0, z, () => impression(c, i, inks)))
}

function columns(c: Pen, inks: Inks) {
  c.fillStyle = inks.blue + "2b"
  for (let j = -100; j < 100; j += 35) c.fillRect(j, -68, 25, 136)
  c.strokeStyle = inks.blue
  c.lineWidth = 1
  for (let j = -68; j <= 68; j += 17) line(c, -100, j, 100, j)
}

function graph(c: Pen, inks: Inks) {
  c.fillStyle = inks.paper
  c.fillRect(-98, -64, 82, 9)
  c.fillStyle = inks.paper + "88"
  c.fillRect(-98, -42, 130, 4)
  c.fillRect(-98, -30, 116, 4)
  c.fillStyle = inks.blue
  for (let k = 0; k < 19; k++) c.fillRect(k * 10 - 97, 64, 6, -12 - 54 * Math.sin(.32 * k) ** 2)
  disc(c, 85, -52, 13, inks.orange)
}

function upright(c: Pen, depth: number, i: number, inks: Inks) {
  c.save()
  c.transform(.9, .44, 0, 1, ...project(0, depth, 0))
  c.fillStyle = inks.deep + "cb"
  c.fillRect(-115, -88, 230, 176)
  frame(c, -115, -88, 230, 176, [inks.blue, inks.paper + "99", inks.paper][i])
  if (i === 0) columns(c, inks)
  if (i === 1) {
    c.strokeRect(-98, -68, 196, 50)
    c.strokeRect(-98, -6, 196, 70)
    line(c, -98, -6, 98, 64)
  }
  if (i === 2) graph(c, inks)
  c.restore()
}

export const layout: Draw = (c, p, inks) => {
  drafting(c, inks)
  const distance = 100 * phase(p, 0, 1)
  c.setLineDash([2, 5])
  c.strokeStyle = inks.paper + "99"
  for (const x of [-115, 115]) for (const z of [-88, 88]) line(c, ...project(x, -145, z), ...project(x, 145, z))
  c.setLineDash([])
  upright(c, -distance, 0, inks)
  upright(c, 0, 1, inks)
  upright(c, distance, 2, inks)
}

function ridge(t: number, lane: number, p: number): Site {
  const wave = Math.cos((t - p) * TAU)
  const z = Math.pow((wave + 1) / 2, 3) * 103 - 44
  return [lane, 181 - 362 * t, z + .16 * lane * Math.sin(t * TAU)]
}

export const fold: Draw = (c, p, inks) => {
  drafting(c, inks)
  for (let k = 55; k >= 0; k--) {
    const a = k / 56, b = (k + 1) / 56
    const at = (t: number, x: number) => ridge(t, x, p)
    face(c, [at(a, -88), at(b, -88), at(b, 88), at(a, 88)], inks.deep, inks.paper + "4d")
  }
  c.strokeStyle = inks.paper
  for (const x of [-88, -66, 66, 88]) path(c, 112, i => project(...ridge(i / 112, x, p)))
  trace(c, t => ridge(t, 0, p), p, inks)
}
