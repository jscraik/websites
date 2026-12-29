import { disc, noise, shape, tau, type Brush, type Medium, type Palette } from "./drawing"
import type { crossing } from "./timeline"

type Pose = ReturnType<typeof crossing>

function tower(c: Brush, x: number, ink: string, paper: string) {
  c.save()
  c.translate(x, 197)
  c.strokeStyle = ink
  c.lineWidth = 3
  for (let n = 0; n < 6; n++) {
    const w = 4 + n * 2, y = n * 22
    shape(c, [[-w, y], [w + 2, y + 22], [-w - 2, y + 22], [w, y]])
  }
  shape(c, [[-17, 135], [-3, 0], [3, 0], [17, 135]])
  for (const h of [21, 44]) shape(c, [[-19, h], [19, h]])
  disc(c, 0, 0, 10, ink)
  disc(c, 0, 0, 6, paper)
  c.restore()
}

function pines(c: Brush, ink: string) {
  for (let i = 0; i < 38; i++) {
    const x = i * 5, y = 292 + x * .3
    const h = (.8 + noise(i) * .6) * Math.max(6, 70 - x * .6)
    c.fillStyle = ink
    c.fillRect(x - 1, y - h, 2, h + 6)
    for (let j = 0; j < 5; j++) {
      const w = (.07 + j * .019) * h
      const base = y - h * (.65 - j * .16)
      shape(c, [[x - w, base], [x, base - .36 * h], [x + w, base], [x, base - .04 * h]], ink)
    }
  }
}

export function foreground(c: Brush, { ink, paper }: Palette) {
  tower(c, 134, ink, paper)
  tower(c, 666, ink, paper)
  for (const side of [0, 800]) {
    c.save()
    c.translate(side, 0)
    if (side) c.scale(-1, 1)
    shape(c, [[0, 288], [81, 307], [148, 316], [174, 334], [218, 351], [320, 450], [0, 450]], ink)
    pines(c, ink)
    c.restore()
  }
}

function trace(c: Brush, { t, x, y }: Pose, medium: Medium, orange: string) {
  c.strokeStyle = orange
  c.lineWidth = medium === "print" || medium === "cutout" ? 4 : 2
  if (medium === "cutout") c.setLineDash([8, 7])
  c.beginPath()
  c.moveTo(134, 197)
  c.quadraticCurveTo(134 + 266 * t, 197 - 224 * t, x, y)
  c.stroke()
  c.setLineDash([])
}

function streak(c: Brush, t: number) {
  if (t === 0 || t === 1) return
  c.rotate(Math.atan((896 * t - 448) / 532))
  const stretch = Math.min(1, t * 10, (1 - t) * 10)
  for (const y of [-9, 0, 9]) shape(c, [[-18 - (47 + Math.abs(y)) * stretch, y], [-18, y]])
  c.scale(1 + .6 * stretch, 1 - .2 * stretch)
}

function rim(c: Brush, medium: Medium, { paper, ink, orange }: Palette) {
  if (medium === "dusk") {
    c.shadowColor = orange
    c.shadowBlur = 32
  }
  if (medium === "print") disc(c, 0, 0, 22, paper)
  if (medium !== "cutout") return
  c.save()
  c.shadowColor = ink + "66"
  c.shadowBlur = 7
  c.shadowOffsetY = 6
  disc(c, 0, 0, 20, paper)
  c.restore()
}

function pulse(c: Brush, arrival: number) {
  if (arrival <= 0 || arrival >= 1) return
  c.globalAlpha = 1 - arrival ** 2
  c.beginPath()
  c.arc(0, 0, 18 + 31 * arrival, 0, tau)
  c.stroke()
}

export function signal(c: Brush, pose: Pose, medium: Medium, colours: Palette) {
  c.save()
  trace(c, pose, medium, colours.orange)
  c.translate(pose.x, pose.y)
  if (medium === "cel") streak(c, pose.t)
  rim(c, medium, colours)
  disc(c, 0, 0, 17, colours.orange)
  if (medium === "dusk") disc(c, 0, 0, 6, colours.paper)
  if (medium === "facets") disc(c, -5, -6, 4, colours.paper)
  pulse(c, pose.arrival)
  c.restore()
}
