// A six-by-eight cell leaves one column and one line of space between marks.
// One bit per pixel, with the brightest marks at the end of the ramp.
const marks = {
  ".": [0, 0, 0, 0, 0, 0, 4],
  ":": [0, 0, 4, 0, 0, 4, 0],
  "-": [0, 0, 0, 31, 0, 0, 0],
  "+": [0, 4, 4, 31, 4, 4, 0],
  "=": [0, 0, 31, 0, 31, 0, 0],
  "*": [4, 21, 14, 31, 14, 21, 4],
  "#": [10, 10, 31, 10, 31, 10, 10],
  "@": [14, 17, 23, 21, 23, 16, 15],
}
export const grid = { glyphs: Object.keys(marks).join(""), cellWidth: 6, cellHeight: 8, scale: 2 }
const rows = Object.values(marks)

function stamp(pixels: Uint8ClampedArray, offset: number, stride: number, light: number, pigment: number[], opacity: number) {
  const glyph = rows[Math.floor(light * (rows.length - 1))]
  for (let y = 0; y < grid.cellHeight; y++) {
    for (let x = 0; x < grid.cellWidth; x++) {
      const on = glyph[y] & (32 >> x)
      const i = offset + (y * stride + x) * 4
      const glow = light ** 1.52 * (y % 2 ? .35 : .88)
      pixels[i] = pigment[0]
      pixels[i + 1] = pigment[1]
      pixels[i + 2] = pigment[2]
      pixels[i + 3] = opacity * (on ? .65 + .35 * light : glow)
    }
  }
}

function brightness(tones: Float32Array, offset: number, width: number) {
  let sum = 0
  for (let i = 0; i < grid.cellHeight / grid.scale; i++) {
    const row = offset + i * width
    sum += tones[row] + tones[row + 1] + tones[row + 2]
  }
  return Math.min(1, sum / 20) ** .78
}

export function ascii(tones: Float32Array, width: number, pigment: number[], opacity: number) {
  const stride = width * grid.scale
  const pixels = new Uint8ClampedArray(tones.length * grid.scale ** 2 * 4)
  for (let y = 0; y < tones.length / width * grid.scale; y += grid.cellHeight) {
    for (let x = 0; x < stride; x += grid.cellWidth) {
      const light = brightness(tones, (y * width + x) / grid.scale, width)
      if (light) stamp(pixels, (y * stride + x) * 4, stride, light, pigment, opacity)
    }
  }
  return pixels
}
