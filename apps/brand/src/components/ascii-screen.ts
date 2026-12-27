// A six-by-eight cell leaves one column and one line of space between marks.
// One bit per pixel, with the brightest marks at the end of the ramp.
const marks = {
  ".": [0, 0, 0, 0, 0, 0, 4],
  ":": [0, 0, 4, 0, 0, 4, 0],
  "x": [0, 0, 17, 10, 4, 10, 17],
  "+": [0, 4, 4, 31, 4, 4, 0],
  "o": [0, 0, 14, 17, 17, 17, 14],
  "*": [4, 21, 14, 31, 14, 21, 4],
  "#": [10, 10, 31, 10, 31, 10, 10],
  "@": [14, 17, 23, 21, 23, 16, 15],
}
export const grid = { glyphs: Object.keys(marks).join(""), cellWidth: 6, cellHeight: 8, scale: 1.5 }
const rows = Object.values(marks)

function stamp(pixels: Uint8ClampedArray, offset: number, stride: number, light: number, pigment: number[], opacity: number) {
  const glyph = rows[Math.floor(light * (rows.length - 1))]
  for (let y = 0; y < grid.cellHeight; y++) {
    const glow = light * light * (y % 2 ? .25 : .5)
    for (let x = 0; x < grid.cellWidth; x++) {
      const on = glyph[y] & (32 >> x)
      const i = offset + (y * stride + x) * 4
      pixels[i] = pigment[0]
      pixels[i + 1] = pigment[1]
      pixels[i + 2] = pigment[2]
      pixels[i + 3] = opacity * (on ? .52 + .48 * light : glow)
    }
  }
}

// Round both boundaries so adjoining cells cover the surface once, without gaps.
function brightness(tones: Float32Array, x: number, y: number, width: number) {
  const left = Math.round(x / grid.scale), right = Math.round((x + grid.cellWidth) / grid.scale)
  const top = Math.round(y / grid.scale), bottom = Math.round((y + grid.cellHeight) / grid.scale)
  let sum = 0
  for (let row = top; row < bottom; row++) {
    for (let col = left; col < right; col++) sum += tones[row * width + col]
  }
  return Math.min(1, sum / ((right - left) * (bottom - top) * 1.38)) ** .95
}

export function ascii(tones: Float32Array, width: number, pigment: number[], opacity: number) {
  const stride = width * grid.scale
  const pixels = new Uint8ClampedArray(tones.length * grid.scale ** 2 * 4)
  for (let y = 0; y < tones.length / width * grid.scale; y += grid.cellHeight) {
    for (let x = 0; x < stride; x += grid.cellWidth) {
      const light = brightness(tones, x, y, width)
      if (light) stamp(pixels, (y * stride + x) * 4, stride, light, pigment, opacity)
    }
  }
  return pixels
}
