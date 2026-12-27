import { differences, type StudyRecord, type Values } from "./study-record.ts"
// These values describe a study. A print choice here does not approve a brand rule.
export const crop = { left: 64, top: 0, side: 512 }
export const sheet = 1280
export const stock = { Orange: "--bw-ai-orange", Blue: "--bw-blue", Paper: "--bw-paper" }
export const letters = "JAMIE SCOTT CRAIK "
export const ramp = " .:+*#%@"
export const patterns = { Bayer: "Bayer 4 × 4", "Error diffusion": "Floyd–Steinberg" }
export const shader = { fit: "cover", speed: 0, originalColors: false, minPixelRatio: 2, maxPixelCount: 1024 * 1024 } as const
export const dots = { type: "classic", grid: "hex", radius: 1.15, contrast: 0.38, grainMixer: 0, grainOverlay: 0 } as const
export const pixels = { type: "4x4", colorSteps: 1, inverted: true } as const
export const treatments = ["Original", "Halftone", "Dither", "ASCII", "Glyphs", "Mixed media"] as const
export const silhouette = `M0 428 L58 399 Q73 375 92 361 L141 353 Q146 324 186 310 Q165 297 160 223 Q159 204 177 207 L173 194 L186 152 Q192 85 220 64 Q263 38 305 37 Q361 39 399 72 Q430 106 428 180 Q445 211 429 205 L428 229 Q437 235 420 278 L399 323 Q393 347 377 376 Q442 387 435 442 Q489 472 529 567 L640 603 V640 H0 Z`
export const glasses = "M0 147 L640 171 V286 L0 262 Z"
export const tone = { red: .52, green: .4, blue: .08, radius: 32, detail: .75, lift: .05, centre: .45 }
export const paperVersion = "0.0.84"

export type Treatment = typeof treatments[number]
export type Method = keyof typeof patterns
export type Print = { paper: keyof typeof stock; density: number; contrast: number; method: Method }
type Screen = { screen: boolean; dotSize: number; pixelSize: number }
type Pair = { treatment: Treatment; reference: Treatment; size: number; seam: number | null }
export type Study = Print & Screen & Pair
export const initial: Study = {
  treatment: "Halftone", reference: "Original", paper: "Orange", density: 120, contrast: 135, method: "Bayer",
  size: 96, seam: null, screen: false, dotSize: 56, pixelSize: 2,
}

const notes: Record<Treatment, string> = {
  Original: "Find the edge of the cap and the shadow under the chin. Look for both in each print.",
  Halftone: "The dots grow in shadow. Look where they meet under the peak of the cap.",
  Dither: "Bayer repeats a grid of 4 × 4 squares. Look for the pattern in the shadows on the cheek.",
  ASCII: "Dots catch the light. Hash signs and heavier marks pick out the shadows in the beard.",
  Glyphs: "Try 72 columns to read Jamie’s name across the jacket. At 120, the letters form a texture.",
  "Mixed media": "A strip of the photograph keeps the eyes clear. The dots return below the glasses.",
}

export function supportsPaper(treatment: Treatment) {
  return treatment === "Halftone" || treatment === "Dither"
}

export function bothVisible(seam: Study["seam"]) {
  return seam !== null && seam > 0 && seam < 100
}

export function selected({ treatment, reference, seam }: Study) {
  return seam === null ? [treatment] : [treatment, reference]
}

export function visible(study: Study) {
  if (study.seam === 0) return [study.reference]
  if (study.seam === 100) return [study.treatment]
  return selected(study)
}

export function revise(previous: Study, update: Partial<Study>) {
  const next = { ...previous, ...update }
  if (next.treatment === next.reference) next.reference = next.treatment === "Original" ? "Halftone" : "Original"
  if (!selected(next).some(supportsPaper)) next.screen = false
  return next
}

export function printed(study: Study, treatment: Treatment) {
  return treatment !== "Original" && !(study.screen && supportsPaper(treatment))
}

export function sampleStep(width: number) {
  return Math.max(1, Math.round(width / tone.radius))
}

export function lookFor(study: Study) {
  const prints = visible(study)
  const shaders = study.screen ? prints.filter(supportsPaper) : []
  if (shaders.length) return screenTip(shaders[0], shaders.length === 2)
  const subject = prints.find(t => t !== "Original") ?? "Original"
  if (!prints.includes("Dither")) return notes[subject]
  if (study.method === "Bayer") return notes.Dither
  return "Each square passes the shade it can’t print to its neighbours. Follow the softer shadow on the cheek."
}

function screenTip(visible: Treatment, split: boolean) {
  if (split) return "Shrink the thumbnail. The dots shrink with the face. The squares keep their size. Which side keeps the glasses clear?"
  if (visible === "Dither") return "The squares keep their size on screen. At 48 px, can you still see the gap between the lenses?"
  return "The dots shrink with the portrait. Switch from 96 to 48 px and watch the rim of the glasses."
}

function screenFields(treatment: Treatment, study: Study) {
  const settings = treatment === "Halftone" ? {
    Dots: `HalftoneDots · ${dots.type} · ${dots.grid}`, "Dot size": study.dotSize / 100,
    Radius: dots.radius, Contrast: dots.contrast, "Grain mix": dots.grainMixer, "Grain overlay": dots.grainOverlay,
  } : {
    Dither: `ImageDithering · Bayer ${pixels.type}`, "Square (CSS px)": study.pixelSize, Steps: pixels.colorSteps,
    Inverted: pixels.inverted,
  }
  return {
    Renderer: "@paper-design/shaders-react " + paperVersion, Fit: shader.fit, Speed: shader.speed,
    "Minimum pixel ratio": shader.minPixelRatio, "Pixel limit": shader.maxPixelCount,
    "Original colours": shader.originalColors, "Mask lift": tone.lift, ...settings,
  }
}

function printFields(treatment: Treatment, study: Study) {
  return {
    Renderer: "Canvas 2D", "Cover (px)": sheet, Columns: study.density, "Contrast (%)": study.contrast,
    "Tone centre": tone.centre,
    ...(treatment === "Dither" && { Dither: patterns[study.method] }),
    ...(treatment === "Mixed media" && { "Photo strip": glasses }),
    ...(treatment === "Glyphs" && { Lettering: letters.trim(), Typeface: "Geist Mono 700" }),
    ...(treatment === "ASCII" && { Marks: ramp, Typeface: "Geist Mono 700" }),
  }
}

export function plateFields(treatment: Treatment, study: Study): Values {
  if (treatment === "Original") return { Treatment: treatment, Renderer: "Photograph" }
  const print = printed(study, treatment)
  const width = print ? study.density : crop.side
  return {
    Treatment: treatment, Ink: "--bw-ink", Stock: stock[study.paper],
    ...(print ? printFields(treatment, study) : screenFields(treatment, study)),
    "RGB weights": [tone.red, tone.green, tone.blue].join(" / "), "Detail gain": tone.detail,
    "Sample grid": width + " × " + width, "Sample step (px)": sampleStep(width), Silhouette: silhouette,
  }
}

function comparison(study: Study): StudyRecord {
  const [left, right] = visible(study).map(t => plateFields(t, study))
  if (study.seam === null) return left
  const split = { Left: study.treatment, Right: study.reference, "Left share (%)": study.seam }
  if (!right) return { ...split, ...left }
  const shared = Object.fromEntries(Object.entries(left).filter(([key, value]) => value === right[key]))
  return { ...split, ...shared, Changes: differences(left, right) }
}

export function settings(study: Study): StudyRecord {
  return {
    Study: "Portrait laboratory · experimental", Source: "jamie-profile-640.webp",
    "Crop (px)": `x ${crop.left}, y ${crop.top}, ${crop.side} × ${crop.side}`,
    "Thumbnail (px)": study.size, Check: lookFor(study),
    Why: "A fixed crop lets you see which marks keep the glasses legible.",
    "Anti-pattern": "Moving the eyes between prints or judging a thumbnail from the cover alone.",
    ...comparison(study),
  }
}
