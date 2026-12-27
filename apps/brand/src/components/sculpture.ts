import { ascii, grid } from "./ascii-screen.ts"
import { channels } from "../../../../packages/brand-kit/lib/contrast.ts"
import { brainSurface } from "./brain.ts"
import { ringSurface } from "./ring-print.ts"
import { ditherInPlace } from "./dither.ts"

export const plate = { width: 384, height: 288 }
export const experiments = {
  Ink: { ground: "paper", dark: "ink", light: "paper", method: "Error diffusion",
    note: "Floyd–Steinberg dots soften the shadow under the model." },
  Mist: { ground: "paper", dark: "ink", light: "paper", method: "Bayer",
    note: "The dots fade with distance. Turn the model to see the far edge." },
  Duotone: { ground: "magenta", dark: "plum", light: "cyan", method: "Error diffusion",
    note: "Cyan and plum dots mix in shadow. Try them against pink." },
  ASCII: { ground: "deep", dark: "deep", light: "phosphor", method: "Characters",
    note: "Look for # and @ in the light and dots in the shadows." },
} as const
export type Print = keyof typeof experiments
type Ink = (typeof experiments)[Print]["ground" | "dark" | "light"]
export type Inks = Record<Ink, string>
export const subjects = { Brain: brainSurface, Ring: ringSurface }
export type Subject = keyof typeof subjects
export type View = { subject: Subject; print: Print; angle: number; split: boolean; transparency: number; clear: boolean; dark: boolean }
export const initial: View = { subject: "Brain", print: "Ink", angle: 0, split: false, transparency: 35, clear: true, dark: false }

const { width, height } = plate
const clamp = (v: number) => Math.min(1, Math.max(0, v))
const grey = (tone: number) => clamp(Math.abs(tone) * .51)

function shadow(i: number) {
  const x = ((i % width) / width - .53) / .208
  const y = (i / (height * width) - .935) / .019
  return 1 - .31 * Math.exp(-x * x - y * y)
}

// The contact shadow stays fixed on the paper as the model turns.
const paperTone = new Float32Array(width * height)
for (let i = 0; i < paperTone.length; i++) paperTone[i] = shadow(i)

function value(view: View, tone: number, z: number, i: number) {
  if (!tone) return view.print === "Ink" ? paperTone[i] : 1
  const light = view.dark && view.clear && view.print !== "Duotone" ? 1 - grey(tone) : grey(tone)
  if (view.print === "Mist") {
    const closeness = clamp(.02 + 2.05 * z / height + .65 * (i / (width * height) - .32))
    return 1 - closeness * (1 - light * .94)
  }
  return view.print === "Ink" ? .055 + .875 * light : light
}

export function palette(view: View, colours: Inks) {
  const { ground, light, dark } = experiments[view.print]
  const paper = view.clear ? null : colours[ground]
  if (!view.clear || view.print === "Duotone") return { paper, shadow: colours[dark], highlight: colours[light] }
  if (view.print === "ASCII") return { paper, shadow: null, highlight: view.dark ? colours[light] : colours.ink }
  return { paper, shadow: colours[view.dark ? light : dark], highlight: null }
}

// Pack the four bytes once per ink. The two views share the same byte order.
function pigment(colour: string | null, alpha: number) {
  if (!colour) return 0
  return new Uint32Array(new Uint8ClampedArray([...channels(colour), alpha]).buffer)[0]
}

function finish(tones: Float32Array, depth: Float32Array, view: View, colours: Inks) {
  const { method } = experiments[view.print]
  const { highlight, shadow } = palette(view, colours)
  const alpha = Math.round(255 * (1 - view.transparency / 100))
  if (method === "Characters") return ascii(tones, width, channels(highlight!), alpha)
  const inks = [pigment(shadow, alpha), pigment(highlight, alpha)]
  const mask = new Float32Array(tones.length)
  for (let i = 0; i < tones.length; i++) mask[i] = value(view, tones[i], depth[i], i)
  ditherInPlace(mask, width, method)
  const pixels = new Uint32Array(tones.length)
  for (let i = 0; i < tones.length; i++) {
    if (tones[i] || (view.print === "Ink" && !mask[i])) pixels[i] = inks[mask[i]]
  }
  return new Uint8ClampedArray(pixels.buffer)
}

function shadeModel(pixels: Uint8ClampedArray, tones: Float32Array, scale: number) {
  const stride = width * scale
  for (let i = 0; i < pixels.length / 4; i++) {
    const x = i % stride
    if (x > stride / 2) continue
    const y = Math.floor(i / stride)
    const tone = tones[Math.floor(y / scale) * width + Math.floor(x / scale)]
    const level = tone ? Math.round(240 * grey(tone)) : 39
    pixels.fill(x === stride / 2 ? 255 : level, 4 * i, 4 * i + 3)
    pixels[4 * i + 3] = 255
  }
}

export function render(view: View, colours: Inks) {
  const { tones, depth, reverse } = subjects[view.subject](view.angle, width)
  const fraction = view.transparency / 200
  // The back is no longer needed after mixing. Keep the front intact for split view.
  const mixed = reverse
  for (let i = 0; i < tones.length; i++) mixed[i] = Math.abs(tones[i]) * (1 - fraction) + Math.abs(reverse[i]) * fraction
  const pixels = finish(mixed, depth, view, colours)
  const scale = view.print === "ASCII" ? grid.scale : 1
  if (view.split) shadeModel(pixels, tones, scale)
  return { pixels, width: width * scale, height: height * scale }
}
