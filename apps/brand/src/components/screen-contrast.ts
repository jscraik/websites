import { luminance, contrastRatio, ratioLabel } from "../../../../packages/brand-kit/lib/contrast"
export { ratioLabel }

// Resolve computed rgb(), oklch() or other CSS values to the same sRGB channels.
let pixel: CanvasRenderingContext2D | null
function light(colour: string) {
  pixel ??= document.createElement("canvas").getContext("2d", { willReadFrequently: true })
  if (!pixel) return
  pixel.fillStyle = colour
  pixel.fillRect(0, 0, 1, 1)
  return luminance(Array.from(pixel.getImageData(0, 0, 1, 1).data))
}

export function measuredRatio(text: string, background: string) {
  const ink = light(text), paper = light(background)
  if (ink === undefined || paper === undefined) return null
  return contrastRatio(ink, paper)
}
