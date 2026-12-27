import { ascii, grid } from "./ascii-screen.ts"
import { channels } from "../../../../packages/brand-kit/lib/contrast.ts"
import { brainSurface } from "./brain.ts"
import { ringSurface } from "./ring-print.ts"
import { ditherInPlace } from "./dither.ts"

export const plate = { width: 384, height: 288 }
export const experiments = {
  Ink: { ground: "paper", dark: "ink", light: "paper", method: "Error diffusion",
    note: "Floyd–Steinberg spreads ink between pixels. Look for the soft shadow below." },
  Mist: { ground: "paper", dark: "ink", light: "paper", method: "Bayer",
    note: "A grid of dots fades with distance. Turn the model to bring the far edge forward." },
  Duotone: { ground: "magenta", dark: "plum", light: "cyan", method: "Error diffusion",
    note: "Floyd–Steinberg mixes cyan and plum. Switch the background to see what pink changes." },
  ASCII: { ground: "deep", dark: "deep", light: "phosphor", method: "Characters",
    note: "Look for # and @ in the light. A dark background gives the letters a green glow." },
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

function value(view: View, tone: number, z: number, i: number) {
  if (!tone) return view.print === "Ink" ? shadow(i) : 1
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

function finish(tones: Float32Array, depth: Float32Array, view: View, colours: Inks) {
  const { print } = view
  const { method } = experiments[print]
  const { highlight, shadow } = palette(view, colours)
  const alpha = Math.round(255 * (1 - view.transparency / 100))
  if (method === "Characters") return ascii(tones, width, channels(highlight!), alpha)
  const pixels = new Uint8ClampedArray(tones.length * 4)
  const inks = [shadow, highlight].map(key => key ? [...channels(key), alpha] : [0, 0, 0, 0])
  const mask = ditherInPlace(tones.map((t, i) => value(view, t, depth[i], i)), width, method)
  for (let i = 0; i < tones.length; i++) {
    if (tones[i] || (print === "Ink" && !mask[i])) pixels.set(inks[mask[i]], 4 * i)
  }
  return pixels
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
  const mixed = tones.map((tone, i) => Math.abs(tone) * (1 - fraction) + Math.abs(reverse[i]) * fraction)
  const pixels = finish(mixed, depth, view, colours)
  const scale = view.print === "ASCII" ? grid.scale : 1
  if (view.split) shadeModel(pixels, tones, scale)
  return { pixels, width: width * scale, height: height * scale }
}
