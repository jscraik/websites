import { layer, mist, noise, path, shape, type Brush, type Medium, type Palette, type Point } from "./drawing"
import { screen } from "./sky"

const peaks = [
  [222, 174, 213, 151, 183, 244, 220, 267, 192, 138, 198, 167, 212],
  [289, 248, 268, 239, 287, 314, 289, 319, 297, 251, 275, 224, 271],
  [324, 279, 322, 338, 373, 368, 383, 350, 351, 315, 301, 334, 286],
  [319, 350, 356, 407, 431, 445, 422, 444, 415, 401, 365, 358, 320],
]

function outline(row: number[], n: number, medium: Medium): Point[] {
  const steps = medium === "facets" ? 2 : medium === "cel" ? 10 : 50
  return Array.from({ length: 12 * steps + 1 }, (_, i) => {
    const k = Math.min(11, Math.floor(i / steps))
    const rough = noise(i + n) * 5 + Math.sin(i * .36) * 4 + Math.sin(i * .99) * 2
    const y = row[k] + (row[k + 1] - row[k]) * (i / steps - k) + rough
    return [i * 80 / steps - 80, y]
  })
}

function facets(c: Brush, edge: Point[], { ink, paper }: Palette) {
  let foot: Point = [-90, 450]
  for (let i = 1; i < edge.length; i++) {
    const [x, y] = edge[i]
    const lit = edge[i - 1][1] > y
    const next: Point = [x + noise(i) * 32, y + 125]
    c.globalAlpha = .12 + Math.abs(noise(i)) * .35
    shape(c, [edge[i - 1], edge[i], foot], lit ? paper : ink)
    c.globalAlpha = lit ? .09 : .22
    shape(c, [foot, next, edge[i]], lit ? ink : paper)
    foot = next
  }
}

function cel(c: Brush, edge: Point[], ink: string) {
  c.fillStyle = c.strokeStyle = ink
  c.globalAlpha = .26
  for (let i = 10; i < edge.length; i += 10) {
    if (edge[i][1] > edge[i - 10][1]) continue
    const [x, y] = edge[i]
    shape(c, [...edge.slice(i, i + 11), [x + 39, y + 99], [x + 24, y + 48], [x + 13, y + 62]], ink)
  }
  c.globalAlpha = 1
  c.lineWidth = 2.6
  shape(c, edge)
}

function cutEdge(c: Brush, hill: Path2D, { ink, paper }: Palette) {
  c.save()
  c.shadowColor = ink + "66"
  c.shadowBlur = 9
  c.shadowOffsetY = -6
  c.shadowOffsetX = 3
  c.fillStyle = paper
  c.fill(hill)
  c.restore()
  c.translate(0, 3)
}

function shade(c: Brush, hill: Path2D, n: number, { ink, blue, paper }: Palette) {
  c.fillStyle = blue
  c.fill(hill)
  c.globalAlpha = [.35, .14, .35, .68][n]
  c.fillStyle = n === 0 ? paper : ink
  c.fill(hill)
  c.globalAlpha = 1
}

function printDots(c: Brush, hill: Path2D, dots: HTMLCanvasElement, dx: number) {
  c.save()
  c.clip(hill)
  // Keep the screen fixed on the paper while the silhouette passes behind it.
  c.drawImage(dots, -dx, 0, 800, 450)
  c.restore()
}

function printed(c: Brush, colours: Palette) {
  const { ink, paper, blue } = colours
  const dots = layer(c, ctx => screen(ctx, ink, 4.6))
  return (hill: Path2D, edge: Point[], dx: number, n: number) => {
    c.fillStyle = [paper, blue, blue, ink][n]
    c.fill(hill)
    if (n % 2 === 0) printDots(c, hill, dots, dx)
    c.strokeStyle = ink
    c.lineWidth = 2
    shape(c, edge)
  }
}

function painter(c: Brush, medium: Medium, colours: Palette) {
  if (medium === "print") return printed(c, colours)
  return (hill: Path2D, edge: Point[], _dx: number, n: number) => {
    if (medium === "cutout") cutEdge(c, hill, colours)
    shade(c, hill, n, colours)
    if (medium === "dusk") mist(c, colours.paper, 242 + n * 63, .53 - n * .1)
    if (medium === "facets") facets(c, edge, colours)
    if (medium === "cel") cel(c, edge, colours.ink)
  }
}

export function ridges(c: Brush, medium: Medium, colours: Palette) {
  const paint = painter(c, medium, colours)
  const layers = peaks.map((row, n) => {
    const edge = outline(row, n, medium)
    return { edge, hill: path([...edge, [900, 480], [-100, 480]]) }
  })
  return (travel: number) => layers.forEach(({ hill, edge }, n) => {
    const dx = (.5 - travel) * (n + 1) * 22
    c.save()
    c.translate(dx, 0)
    paint(hill, edge, dx, n)
    c.restore()
  })
}
