import type { Method } from "./portrait-study.ts"

// Centre each threshold in its step so blank paper and solid ink stay exact.
const matrix = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

export function bayerThreshold(x: number, y: number) {
  return (matrix[(y % 4) * 4 + x % 4] + .5) / 16
}

export function dither(tones: Float32Array, width: number, method: Method) {
  return ditherInPlace(tones.slice(), width, method)
}

// Overwrite the caller's buffer with the print mask and return that same buffer.
export function ditherInPlace(work: Float32Array, width: number, method: Method) {
  for (let i = 0; i < work.length; i++) {
    const x = i % width, y = Math.floor(i / width)
    const limit = method === "Bayer" ? bayerThreshold(x, y) : .5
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
