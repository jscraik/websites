import { layer, type Brush, type Medium, type Palette } from "./drawing"
import { colourField } from "./light"
import { ridges } from "./ridges"
import { foreground, signal } from "./signal"
import { drawSky } from "./sky"
import { crossing } from "./timeline"
import { looks } from "./treatments"

function palette(canvas: HTMLCanvasElement): Palette {
  const style = getComputedStyle(canvas)
  const colour = (name: string) => style.getPropertyValue("--bw-" + name).trim()
  return { ink: colour("ink"), paper: colour("paper"), blue: colour("blue"), orange: colour("ai-orange") }
}

function brush(canvas: HTMLCanvasElement, pixel: boolean, thumbnail: boolean) {
  canvas.width = pixel ? 240 : thumbnail ? 320 : 1200
  canvas.height = canvas.width * 9 / 16
  canvas.style.imageRendering = pixel ? "pixelated" : "auto"
  const ctx = canvas.getContext("2d")!
  ctx.scale(canvas.width / 800, canvas.width / 800)
  return ctx
}

// Make the fibres once so they stay still on held frames.
function drawFibres(c: Brush, next: () => number, colour: string) {
  c.strokeStyle = colour
  c.beginPath()
  for (let i = 0; i < 14500; i++) {
    const x = next() * 800, y = next() * 450
    c.moveTo(x, y)
    c.lineTo(x + next() * 4, y + next() * 2 - 1)
  }
  c.stroke()
}

function fibres(c: Brush, { ink, paper }: Palette) {
  let seed = 421
  const next = () => (seed = seed * 16807 % 2147483647) / 2147483647
  c.globalAlpha = .16
  c.lineWidth = .65
  for (const colour of [ink, paper]) drawFibres(c, next, colour)
}

function landscape(c: Brush, medium: Medium, colours: Palette) {
  const sky = layer(c, ctx => drawSky(ctx, medium, colours))
  const hills = ridges(c, medium, colours)
  const masts = layer(c, ctx => foreground(ctx, colours))
  const grain = medium === "cutout" && layer(c, ctx => fibres(ctx, colours))
  return (time: number) => {
    const pose = crossing(time)
    c.drawImage(sky, 0, 0, 800, 450)
    hills(pose.travel)
    c.drawImage(masts, 0, 0, 800, 450)
    signal(c, pose, medium, colours)
    if (grain) c.drawImage(grain, 0, 0, 800, 450)
  }
}

export function scene(canvas: HTMLCanvasElement, index: number, thumbnail = false) {
  const { medium } = looks[index]
  const c = brush(canvas, medium === "pixel", thumbnail)
  const colours = palette(canvas)
  if (medium !== "field") return landscape(c, medium, colours)
  const paint = colourField(c, colours.orange, colours.blue, colours.paper)
  return (time: number) => {
    const { x, y } = crossing(time)
    paint(time, x, y)
  }
}
