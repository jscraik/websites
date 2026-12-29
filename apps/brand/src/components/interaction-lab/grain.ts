import { disc, field, ground, halo, letters, noise, TAU, tint } from "./paper.ts"
import type { Draw, Inks, Pen } from "./paper.ts"

const { sin, cos } = Math
let stock: HTMLCanvasElement | undefined

// Expose the same grain on every pass, including the first and last stills.
function paper() {
  const c = field()
  const pixels = c.createImageData(600, 400)
  for (let i = 0; i < pixels.data.length; i += 4) {
    const shade = noise(i) < .5 ? 255 : 0
    pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = shade
    pixels.data[i + 3] = noise(i + 1) * 255
  }
  c.putImageData(pixels, 0, 0)
  return c.canvas
}

function grain(c: Pen, opacity: number) {
  stock ??= paper()
  c.globalAlpha = opacity
  c.drawImage(stock, 0, 0)
  c.globalAlpha = 1
}

function hill(c: Pen, i: number, ink: string) {
  c.fillStyle = ink
  c.beginPath()
  c.moveTo(0, 400)
  for (let x = 0; x <= 600; x++) {
    const y = 240 + 41 * i + sin(x / 104 + i * 3) * 31 + cos(x / 52 + .6) * 14
    c.lineTo(x, y + 3 * noise(x + i))
  }
  c.lineTo(600, 400)
  c.fill()
}

function sunset(c: Pen, k: Inks, t: number) {
  const x = 305 + 130 * sin(t), y = 252 + 79 * cos(t)
  const g = c.createRadialGradient(x, y, 0, x, y, 315)
  g.addColorStop(0, k.paper)
  g.addColorStop(.26, k.orange)
  g.addColorStop(.55, tint(k.orange, k.ink, .49))
  g.addColorStop(1, k.deep)
  ground(c, g)
  disc(c, x, y, 62, tint(k.orange, k.paper, .75))
}

export const afterglow: Draw = (c, p, k) => {
  sunset(c, k, p * TAU)
  for (let i = 0; i < 3; i++) hill(c, i, tint(k.deep, k.orange, (2 - i) * .082))
  grain(c, .19)
}

function wash(c: Pen, x: number, y: number, colour: string) {
  c.save()
  c.translate(x, y)
  c.rotate(-.52)
  c.scale(2.3, 1)
  halo(c, 0, 0, 218, colour)
  c.restore()
}

export const paperSky: Draw = (c, p, k) => {
  const angle = p * TAU
  ground(c, k.paper)
  wash(c, 144 + 166 * sin(angle), 240 + 80 * cos(angle), k.blue)
  wash(c, 460 + 136 * cos(angle), 184 + 105 * sin(angle), k.orange)
  grain(c, .21)
  letters(c, "wav", k.ink)
}
