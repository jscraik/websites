import { brain } from "./brain.ts"
import { model } from "./ring-print.ts"
import { grid } from "./ascii-screen.ts"
import { experiments, initial, palette, plate, render, type Inks, type View } from "./sculpture.ts"
import { differences, type Values } from "./study-record.ts"

export const turnMs = 12000

export function angleAt(start: number, elapsed: number) {
  if (elapsed >= turnMs) return start
  return (start + Math.floor(360 * elapsed / turnMs)) % 360
}

function recipe(view: View, colours: Inks): Values {
  const { paper, shadow, highlight } = palette(view, colours)
  const fields = { Print: view.print, Background: paper ?? "Transparent", Shadows: shadow ?? "Clear",
    Highlights: highlight ?? "Clear", "Transparency (%)": view.transparency, "Split view": view.split }
  if (view.print === "ASCII") return {
    ...fields, Screen: "Bitmap characters", Glyphs: grid.glyphs, Cell: grid.cellWidth + " × " + grid.cellHeight,
    Columns: plate.width * grid.scale / grid.cellWidth, Rows: plate.height * grid.scale / grid.cellHeight,
  }
  const screen = experiments[view.print].method === "Bayer" ? "Bayer 4 × 4 with depth" : "Floyd–Steinberg"
  return { ...fields, Screen: screen, Columns: plate.width, Rows: plate.height }
}

export function sculptureSettings(view: View, colours: Inks) {
  const frame = recipe(view, colours)
  const baseline = recipe({ ...initial, subject: view.subject, dark: view.dark }, colours)
  const shape: Values = view.subject === "Brain"
    ? { Meridians: brain.meridians, Parallels: brain.parallels, "Fold depth": brain.foldDepth }
    : { Sections: model.sections, Radius: model.radius, Tube: model.tube, Wave: model.wave, Core: model.core, "Tilt (degrees)": model.tilt }
  return {
    Study: "Illustration in 3D · experiment", Subject: view.subject, "Rotation (degrees)": view.angle,
    Projection: "Orthographic", ...shape,
    "Turn (ms)": turnMs, Easing: "linear", "Far surface (%)": view.transparency / 2,
    ...frame, "Changes from opening print": differences(baseline, frame),
  }
}

export function paint(canvas: HTMLCanvasElement, colours: Inks, view: View) {
  const pen = canvas.getContext("2d")
  if (!pen) return false
  const { pixels, width, height } = render(view, colours)
  if (canvas.width !== width) {
    canvas.width = width
    canvas.height = height
  }
  pen.putImageData(new ImageData(pixels, width, height), 0, 0)
  return true
}
