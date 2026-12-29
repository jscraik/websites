export type Brush = CanvasRenderingContext2D
export type Point = [number, number]
export type Palette = { ink: string; paper: string; blue: string; orange: string }
export type Medium = "dusk" | "facets" | "cel" | "print" | "cutout" | "pixel" | "field"

export const tau = Math.PI * 2
export const noise = (i: number) => Math.sin(i * 421.47) * Math.cos(i * 13.818)

export function path(points: Point[]) {
  const outline = new Path2D()
  for (const [x, y] of points) outline.lineTo(x, y)
  return outline
}

export function shape(c: Brush, points: Point[], fill?: string) {
  if (!fill) return c.stroke(path(points))
  c.fillStyle = fill
  c.fill(path(points))
}

export function disc(c: Brush, x: number, y: number, radius: number, colour: string) {
  c.fillStyle = colour
  c.beginPath()
  c.arc(x, y, radius, 0, tau)
  c.fill()
}

export function mist(c: Brush, paper: string, y: number, strength: number) {
  c.save()
  c.translate(398, y)
  c.scale(1, .24)
  const glow = c.createRadialGradient(0, 0, 0, 0, 0, 435)
  glow.addColorStop(0, paper)
  glow.addColorStop(1, paper + "00")
  c.globalAlpha = strength
  c.fillStyle = glow
  c.fillRect(-435, -435, 870, 870)
  c.restore()
}

// Cache the scenery at the size used by the preview or its thumbnail.
export function layer(c: Brush, draw: (ctx: Brush) => void) {
  const canvas = document.createElement("canvas")
  canvas.width = c.canvas.width
  canvas.height = c.canvas.height
  const ctx = canvas.getContext("2d")!
  ctx.setTransform(c.getTransform())
  draw(ctx)
  return canvas
}
