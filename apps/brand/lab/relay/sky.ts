import { disc, mist, noise, shape, tau, type Brush, type Medium, type Palette } from "./drawing"

function gradient(c: Brush, colours: string[]) {
  const sky = c.createLinearGradient(0, 0, 0, 320)
  colours.forEach((colour, i) => sky.addColorStop(i / (colours.length - 1), colour))
  c.fillStyle = sky
  c.fillRect(0, 0, 800, 450)
}

function night(c: Brush, pixel: boolean, { ink, paper, blue }: Palette) {
  gradient(c, [ink, blue, blue, paper])
  const dusk = c.createLinearGradient(0, 0, 0, 240)
  dusk.addColorStop(0, ink + "de")
  dusk.addColorStop(.48, ink + "80")
  dusk.addColorStop(1, ink + "00")
  c.fillStyle = dusk
  c.fillRect(0, 0, 800, 240)
  stars(c, pixel, paper)
  if (pixel) return
  mist(c, paper, 196, .58)
  disc(c, 534, 110, 25, paper)
  c.globalAlpha = .12
  for (let i = 0; i < 28000; i++) c.fillRect((i * 243.7) % 800, (noise(i) + 1) * 225, 1, 1)
}

function stars(c: Brush, pixel: boolean, paper: string) {
  c.fillStyle = paper
  for (let i = 0; i < 220; i++) {
    const x = (i * 137.41) % 800, y = 82 + noise(i) * 82
    if (!pixel) disc(c, x, y, .35 + i % 4 * .18, paper)
    else if (i % 3 === 0) c.fillRect(Math.round(x * .3) / .3, Math.round(y * .3) / .3, 10 / 3, 10 / 3)
  }
}

export function screen(c: Brush, colour: string, size: number) {
  c.fillStyle = colour
  c.beginPath()
  for (let y = 0; y < 460; y += 7) {
    const r = size * (1 - .76 * y / 450)
    for (let x = (y % 2) * 7; x < 815; x += 14) {
      c.moveTo(x + r, y)
      c.arc(x, y, r, 0, tau)
    }
  }
  c.fill()
}

function poster(c: Brush, { paper, blue }: Palette) {
  c.fillStyle = paper
  c.fillRect(0, 0, 800, 450)
  screen(c, blue, 4.4)
  disc(c, 552, 154, 89, paper)
  c.fillStyle = blue
  for (let i = 0; i < 8; i++) c.fillRect(485, 123 + i * 9, 134, 1 + i * .55)
}

function cloud(c: Brush, x: number, y: number, scale: number, paper: string) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  c.beginPath()
  c.moveTo(-79, 0)
  c.bezierCurveTo(-75, -19, -52, -24, -38, -19)
  c.bezierCurveTo(-22, -60, 22, -56, 31, -23)
  c.bezierCurveTo(58, -31, 73, -11, 79, 0)
  c.closePath()
  c.fillStyle = paper
  c.fill()
  c.restore()
}

function paperSky(c: Brush, { blue, paper, ink }: Palette) {
  c.fillStyle = paper
  c.fillRect(0, 0, 800, 450)
  c.fillStyle = blue + "27"
  c.fillRect(0, 0, 800, 450)
  c.shadowColor = ink + "48"
  c.shadowOffsetY = 5
  c.shadowBlur = 7
  cloud(c, 90, 96, .92, paper)
  cloud(c, 612, 62, .72, paper)
  cloud(c, 331, 167, 1.15, paper)
}

function daylight(c: Brush, cel: boolean, { blue, paper }: Palette) {
  gradient(c, [blue, paper, blue])
  if (cel) {
    cloud(c, 45, 131, 1.65, paper)
    cloud(c, 701, 128, 2.2, paper)
    cloud(c, 576, 78, .65, paper)
  }
  for (let i = 0; i < 10; i++) {
    const x = (i * 391) % 820, y = 42 + i * 12
    shape(c, [[x - 58, y], [x + 32, y - 5], [x + 124, y]], paper)
  }
}

export function drawSky(c: Brush, medium: Medium, colours: Palette) {
  if (medium === "dusk" || medium === "pixel") return night(c, medium === "pixel", colours)
  if (medium === "print") return poster(c, colours)
  if (medium === "cutout") return paperSky(c, colours)
  daylight(c, medium === "cel", colours)
}
