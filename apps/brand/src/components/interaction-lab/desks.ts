import { clamp, disc, ground, line, tint } from "./paper.ts"
import type { Draw, Inks, Pen } from "./paper.ts"
import { label, proof } from "./proof.ts"

function note(c: Pen, k: Inks, x: number, y: number, scale = 1) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  c.fillStyle = k.orange
  c.fillRect(0, 0, 250, 144)
  disc(c, 32, 32, 12, k.ink)
  label(c, "Keep the sun", 120, 83, k.ink, 24)
  label(c, "in frame.", 99, 113, k.ink, 24)
  c.restore()
}

function slot(c: Pen, k: Inks, y: number, text: string) {
  c.save()
  c.setLineDash([6, 6])
  c.strokeStyle = k.ink
  c.strokeRect(275, y, 250, 144)
  label(c, "No " + text, 400, y + 80, k.ink)
  c.restore()
}

function chips(c: Pen, k: Inks) {
  c.fillStyle = k.ink
  c.fillRect(275, 206, 250, 144)
  for (const [i, colour] of [k.paper, k.blue, k.navy, k.orange].entries()) {
    c.fillStyle = colour
    c.fillRect(291 + i * 56, 224, 50, 81)
  }
  label(c, "01  02  03  04", 400, 334, k.paper, 20)
}

export const pack: Draw = (c, p, k) => {
  ground(c, tint(k.paper, k.ink, .09))
  proof(c, k, 81, 50, 1)
  if (p & 1) note(c, k, 275, 50)
  else slot(c, k, 50, "note")
  if (p & 2) chips(c, k)
  else slot(c, k, 206, "inks")
}

function desk(c: Pen, k: Inks, x: number, text: string) {
  c.fillStyle = k.deep
  c.fillRect(x - 107, 36, 214, 275)
  c.strokeStyle = tint(k.ink, k.paper, .32)
  c.strokeRect(x - 107, 36, 214, 275)
  label(c, text, x, 357, k.paper)
}

export const handover: Draw = (c, p, k) => {
  ground(c, k.ink)
  desk(c, k, 158, "Design")
  desk(c, k, 442, "Review")
  const cover = clamp(p), annotation = clamp(p - 1)
  proof(c, k, 86 + 284 * cover, 53 - 20 * Math.sin(cover * Math.PI), .8)
  note(c, k, 95 + 284 * annotation, 206 - 48 * Math.sin(annotation * Math.PI), .61)
  c.strokeStyle = k.paper
  c.lineWidth = 2
  line(c, 281, 170, 319, 170)
  line(c, 308, 158, 320, 170)
  line(c, 308, 182, 320, 170)
}

function stamp(c: Pen, k: Inks, choice: number) {
  const ink = [k.ink, k.orange, k.navy][choice]
  c.translate(399, 196)
  c.rotate([0, -.14, .1][choice])
  c.strokeStyle = ink
  c.lineWidth = 4
  c.strokeRect(-119, -41, 238, 82)
  c.lineWidth = 1
  c.strokeRect(-113, -35, 226, 70)
  label(c, ["PENDING", "REVISE", "ACCEPTED"][choice], 0, 12, ink, 36)
}

export const verdict: Draw = (c, p, k) => {
  ground(c, tint(k.paper, k.ink, .11))
  c.fillStyle = k.paper
  c.fillRect(41, 34, 518, 332)
  proof(c, k, 57, 50, 1)
  label(c, "TIDE  /  02", 399, 108, k.ink, 25)
  label(c, "PHONE CROP", 399, 298, k.ink)
  stamp(c, k, p)
}
