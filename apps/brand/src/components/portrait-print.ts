import { crop, glasses, letters, ramp, sampleStep, silhouette, stock, tone, type Method, type Print, type Treatment } from "./portrait-study.ts"

type Pen = CanvasRenderingContext2D
export const previewScale = 640 / crop.side

// Thresholds are centred within each of the 16 steps, including at the endpoints.
const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

export function dither(tones: Float32Array, width: number, method: Method) {
  const work = tones.slice()
  for (let i = 0; i < work.length; i++) {
    const x = i % width, y = Math.floor(i / width)
    const limit = method === "Bayer" ? (bayer[(y % 4) * 4 + x % 4] + .5) / 16 : .5
    const mark = work[i] >= limit ? 1 : 0
    if (method === "Error diffusion") diffuse(work, i, x, width, work[i] - mark)
    work[i] = mark
  }
  return work
}

// Floyd–Steinberg. A neighbour off the edge never wraps into the next row.
function diffuse(work: Float32Array, i: number, x: number, width: number, error: number) {
  if (x + 1 < width) work[i + 1] += error * 7 / 16
  if (i + width >= work.length) return
  if (x > 0) work[i + width - 1] += error * 3 / 16
  work[i + width] += error * 5 / 16
  if (x + 1 < width) work[i + width + 1] += error / 16
}

function context(surface: HTMLCanvasElement, willReadFrequently = false) {
  const pen = surface.getContext("2d", { willReadFrequently })
  if (!pen) throw new Error("Canvas unavailable")
  return pen
}

function readPhoto(photo: HTMLImageElement, width: number) {
  const surface = document.createElement("canvas")
  surface.width = surface.height = width
  const pen = context(surface, true)
  pen.imageSmoothingQuality = "high"
  pen.drawImage(photo, crop.left, crop.top, crop.side, crop.side, 0, 0, width, width)
  const rgba = pen.getImageData(0, 0, width, width).data
  return Float32Array.from({ length: width * width }, (_, i) => {
    const start = i * 4
    // A red filter separates the amber lenses from their black frames.
    return (tone.red * rgba[start] + tone.green * rgba[start + 1] + tone.blue * rgba[start + 2]) / 255
  })
}

// Bring out local detail before reducing the palette. The soft reference
// covers the same area of the cheek at every grid density.
function surround(light: Float32Array, i: number, width: number) {
  const step = sampleStep(width)
  const x = i % width, y = Math.floor(i / width)
  let sum = 0, count = 0
  for (let dy = -step * 2; dy <= step * 2; dy += step) {
    for (let dx = -step * 2; dx <= step * 2; dx += step) {
      if (x + dx < 0 || x + dx >= width || y + dy < 0 || y + dy >= width) continue
      sum += light[i + dy * width + dx]
      count++
    }
  }
  return sum / count
}

function sample(photo: HTMLImageElement, width: number) {
  const light = readPhoto(photo, width)
  return light.map((value, i) => value + (value - surround(light, i, width)) * tone.detail)
}

function register(pen: Pen) {
  const scale = pen.canvas.width / crop.side
  pen.setTransform(scale, 0, 0, scale, -crop.left * scale, -crop.top * scale)
}

// Give the two shaders the same filtered light as the print, before either
// one decides how to draw a mark.
function makeMask(pen: Pen, photo: HTMLImageElement) {
  const rgba = pen.createImageData(crop.side, crop.side)
  sample(photo, crop.side).forEach((value, i) => {
    rgba.data.fill((value + tone.lift) * 255, i * 4, i * 4 + 3)
    rgba.data[i * 4 + 3] = 255
  })
  pen.putImageData(rgba, 0, 0)
  pen.globalCompositeOperation = "destination-in"
  register(pen)
  pen.fill(new Path2D(silhouette))
}

export async function cutPortrait(photo: HTMLImageElement) {
  const surface = document.createElement("canvas")
  surface.width = surface.height = crop.side
  makeMask(context(surface), photo)
  const image = new Image()
  image.src = surface.toDataURL()
  await image.decode()
  return image
}

function drawDots(pen: Pen, tones: Float32Array, width: number) {
  pen.beginPath()
  tones.forEach((tone, i) => {
    const y = Math.floor(i / width)
    const x = i % width + (y % 2 ? .75 : .25)
    // Let adjacent dots meet in deep shadow while the highlights stay open.
    const radius = Math.sqrt(tone / Math.PI) + Math.max(0, tone - .75) * .44
    pen.moveTo(x + radius, y + .5)
    pen.arc(x, y + .5, radius, 0, Math.PI * 2)
  })
  pen.fill()
}

function drawPixels(pen: Pen, tones: Float32Array, method: Method, width: number) {
  const step = pen.canvas.width / width
  pen.resetTransform()
  dither(tones, width, method).forEach((mark, i) => {
    if (!mark) return
    const x = i % width, y = Math.floor(i / width)
    const left = Math.round(x * step), top = Math.round(y * step)
    pen.fillRect(left, top, Math.round((x + 1) * step) - left, Math.round((y + 1) * step) - top)
  })
}

function drawGlyph(pen: Pen, step: number, x: number, y: number, tone: number, words: boolean) {
  const strength = words ? 1 - tone : tone
  const letter = words ? letters[(x + y * 5) % letters.length] : ramp[Math.round(tone * (ramp.length - 1))]
  // Fill the gaps between letters just enough to keep the lenses separate
  // from the cheek when the type is too small to read.
  pen.globalAlpha = words ? .86 * strength ** 1.55 : .72 * strength ** 1.7
  pen.fillRect(x * step, y * step, step, step)
  if (letter === " ") return
  pen.globalAlpha = words ? Math.min(1, 1.65 * strength ** .86) : 1
  pen.fillText(letter, (x + .5) * step, (y + .5) * step)
}

function drawType(pen: Pen, tones: Float32Array, width: number, words: boolean, paper: string) {
  const mono = getComputedStyle(document.documentElement).getPropertyValue("--bw-mono")
  const step = pen.canvas.width / width
  pen.resetTransform()
  if (words) {
    pen.fillRect(0, 0, pen.canvas.width, pen.canvas.height)
    pen.fillStyle = paper
  }
  pen.textAlign = "center"
  pen.textBaseline = "middle"
  pen.font = `700 ${step * 1.25}px ${mono}`
  tones.forEach((tone, i) => drawGlyph(pen, step, i % width, Math.floor(i / width), tone, words))
}

function preparePlate(pen: Pen, cut: Path2D, density: number, paper: string) {
  const size = pen.canvas.width
  const ink = getComputedStyle(document.documentElement).getPropertyValue("--bw-ink")
  pen.fillStyle = paper
  pen.fillRect(0, 0, size, size)
  register(pen)
  pen.strokeStyle = ink
  pen.lineWidth = 1.25
  pen.stroke(cut)
  pen.clip(cut)
  pen.setTransform(size / density, 0, 0, size / density, 0, 0)
  pen.fillStyle = ink
}

function drawMarks(pen: Pen, tones: Float32Array, treatment: Treatment, print: Print, paper: string) {
  const { density, method } = print
  if (treatment === "Dither") return drawPixels(pen, tones, method, density)
  if (treatment === "ASCII" || treatment === "Glyphs") {
    return drawType(pen, tones, density, treatment === "Glyphs", paper)
  }
  drawDots(pen, tones, density)
}

function exposeGlasses(pen: Pen, photo: HTMLImageElement) {
  register(pen)
  pen.clip(new Path2D(glasses))
  pen.drawImage(photo, 0, 0, 640, 640)
}

// Only a density change needs a new sample of the photograph.
export function createPrinter(photo: HTMLImageElement) {
  let samples: Float32Array
  const cut = new Path2D(silhouette)
  return (canvas: HTMLCanvasElement, treatment: Treatment, print: Print) => {
    const pen = context(canvas)
    if (treatment === "Original") {
      pen.drawImage(photo, crop.left, crop.top, crop.side, crop.side, 0, 0, canvas.width, canvas.height)
      return
    }
    if (samples?.length !== print.density ** 2) samples = sample(photo, print.density)
    printPlate(pen, treatment, print, cut, samples, photo)
  }
}

function printPlate(pen: Pen, treatment: Treatment, print: Print, cut: Path2D, samples: Float32Array, photo: HTMLImageElement) {
  const paper = getComputedStyle(document.documentElement).getPropertyValue(stock[print.paper])
  const tones = samples.map(light => Math.min(1, Math.max(0, .5 + (tone.centre - light) * print.contrast / 100)))
  pen.save()
  preparePlate(pen, cut, print.density, paper)
  drawMarks(pen, tones, treatment, print, paper)
  if (treatment === "Mixed media") exposeGlasses(pen, photo)
  pen.restore()
}

// The thumbnail is a reduced copy of the registered plates, including the comparison.
export function printProof(proof: HTMLCanvasElement, cover: HTMLCanvasElement, other: HTMLCanvasElement, seam: number | null) {
  const pen = context(proof)
  const size = proof.width
  pen.imageSmoothingQuality = "high"
  pen.drawImage(cover, 0, 0, size, size)
  if (seam === null || seam === 100) return
  const fraction = seam / 100
  const width = other.width
  pen.drawImage(other, width * fraction, 0, width * (1 - fraction), width,
    size * fraction, 0, size * (1 - fraction), size)
}
