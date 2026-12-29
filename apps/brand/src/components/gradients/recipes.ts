export const palettes = ["Blue", "Sunset", "Blue and orange", "Orange glow"] as const
export const shapes = ["Linear", "Radial", "Mesh", "Ribbon"] as const
export const surfaces = ["Clean", "Grain", "Dither", "Pixel", "Halftone", "Ribbed glass", "Thread", "Smoke", "Liquid metal", "Silk"] as const

export type Recipe = {
  palette: typeof palettes[number]
  shape: typeof shapes[number]
  surface: typeof surfaces[number]
}

export const examples: (Recipe & { name: string, detail: string })[] = [
  { name: "Blue silk", palette: "Blue", shape: "Ribbon", surface: "Silk", detail: "A soft fold of blue light" },
  { name: "Ember glow", palette: "Orange glow", shape: "Radial", surface: "Grain", detail: "Warm light through fine grain" },
  { name: "Prism", palette: "Blue and orange", shape: "Linear", surface: "Ribbed glass", detail: "Light through ribbed glass" },
  { name: "Print tide", palette: "Sunset", shape: "Mesh", surface: "Halftone", detail: "A sunset in printed dots" },
]

export const stops = {
  Blue: ["deep", "blue-400", "blue-700", "blue", "blue-1100", "deep"],
  Sunset: ["deep", "red-700", "red-900", "ai-orange", "yellow-1100", "deep"],
  "Blue and orange": ["deep", "blue-700", "blue", "paper", "ai-orange", "deep"],
  "Orange glow": ["deep", "orange-300", "orange-700", "ai-orange", "orange-1100", "deep"],
} as const

export const tips: Record<Recipe["surface"], string> = {
  Clean: "Leave the surface quiet behind small text.",
  Grain: "The colour scatters like ink on rough paper. The grain stays still.",
  Dither: "Look for small squares of unmixed ink at the edge of each colour.",
  Pixel: "Large blocks keep the silhouette legible at a distance.",
  Halftone: "As the light moves, the dots grow in place like a two-colour print.",
  "Ribbed glass": "Each rib bends a strip of light. Keep narrow letters clear of the ridges.",
  Thread: "Fine strands follow the shape and thicken through the bright middle.",
  Smoke: "Light catches the upper edges of one drifting cloud.",
  "Liquid metal": "Narrow highlights follow the edges of the darker pools.",
  Silk: "The illuminated side of each fold faces up. Look for the shine in the shadows.",
}

export type Inks = Record<typeof stops[keyof typeof stops][number], string>
export const period = 16000
export const phase = (ms: number) => ms % period / period * 2 * Math.PI

export function linear(hex: string) {
  const value = Number.parseInt(hex, 16) / 255
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
}

// Convert once per stop. The fragment shader only has to interpolate in OKLab.
export function lab(hex: string) {
  const [r, g, b] = [1, 3, 5].map(index => linear(hex.slice(index, index + 2)))
  const l = Math.cbrt(0.41222147 * r + 0.53633254 * g + 0.05144599 * b)
  const m = Math.cbrt(0.2119035 * r + 0.68069955 * g + 0.10739696 * b)
  const s = Math.cbrt(0.08830246 * r + 0.28171884 * g + 0.6299787 * b)
  return [0.21045426 * l + 0.79361778 * m - 0.00407205 * s,
    1.9779985 * l - 2.4285922 * m + 0.4505937 * s,
    0.02590404 * l + 0.78277177 * m - 0.80867577 * s]
}

export function record(recipe: Recipe, inks: Inks | null, format: string) {
  return {
    Study: "Web and app gradients", Format: format, Palette: recipe.palette,
    Shape: recipe.shape, Surface: recipe.surface, Stops: stops[recipe.palette].map((k: keyof Inks) => inks?.[k] ?? k).join(" → "),
    Blend: "OKLab", "Loop in seconds": period / 1000, "Reduced motion": "Still frame",
    Preferred: "Paper type on the dark upper left", "Harder to scan": "Paper type across the bright centre",
    Why: tips[recipe.surface], "Anti-pattern": "Letting the light pass behind the words makes them disappear.",
    "Placement change": { Headline: { from: "Bright centre", to: "Dark upper left" } },
  }
}
