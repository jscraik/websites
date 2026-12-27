// An original illustration. Left and right folds wrap around separate solids.
// Positive x points towards the back of the head. The viewer looks down z.
const { sin, cos, exp, abs, max, min, PI } = Math
type Point = [number, number, number]
type Shape = (u: number, v: number) => Point
type Mesh = { points: Float32Array; projected: Float32Array; stride: number }
type ImagePlane = { depth: Float32Array; back: Float32Array; width: number }
export const brain = { meridians: 256, parallels: 96, foldDepth: .062 }
const bump = (t: number) => exp(-t * t)

function fold(x: number, y: number, z: number) {
  const a = 14 * x + 1.48 * sin(7 * y + 2 * z) + .35 * sin(17 * z - 8 * y)
  const b = 17 * y + 1.67 * sin(6 * x - 2 * z) + .4 * cos(16 * x + 6 * z)
  const c = 16 * z + 1.29 * sin(6 * y - 4 * x) + .42 * cos(11 * x + 6 * y)
  const wave = sin(a) * cos(b) + sin(b) * cos(c) + sin(c) * cos(a)
  const temple = (y + .30 * x - .06 + .025 * sin(10 * x)) / .046
  return max(bump(wave * 1.85), bump(temple) * bump(x / .74))
}

function hemisphere(side: number): Shape {
  return (u, v) => {
    const a = cos(u) * cos(v), b = sin(u) * cos(v), c = sin(v)
    const bottom = max(0, b)
    const x = 1.07 * a + .03 * b
    const y = -.157 + .643 * b + .105 * a + .035 * a * a - .19 * bump((a + .54) / .27) * bottom
    const z = side * (.003 + .388 * (c < 0 ? (1 + c) ** 2.45 : 1 + c))
    const gap = brain.foldDepth * fold(x, y, z)
    return [x - a * gap, y - b * gap, z - side * max(0, c) * gap + .016 * sin(9 * x + 5 * y)]
  }
}

function cerebellum(u: number, v: number): Point {
  const a = cos(u) * cos(v), b = sin(u) * cos(v), c = sin(v)
  const crease = bump(c / .18)
  const rib = .976 + .023 * cos(36 * b - 2 * a - 5 * c * c + 1.4 * sin(3 * a + 2 * b) + 1.8 * crease)
  return [.47 + .362 * a * rib, .438 + .221 * b * rib - .029 * a - .05 * crease, .51 * c * rib]
}

function stem(u: number, v: number): Point {
  const t = .5 + v / PI
  const r = .152 - .095 * t + .04 * bump((t - .52) / .12)
  return [-.13 + .32 * t + r * cos(u), .17 + .688 * t - r * .28 * cos(u), r * sin(u)]
}

function mesh(shape: Shape, around: number, rows: number): Mesh {
  const stride = (around + 1) * 3
  const points = new Float32Array(stride * (rows + 1))
  for (let j = 0; j <= rows; j++) {
    const v = PI * (j / rows - .5)
    for (let i = 0; i <= around; i++) {
      points.set(shape(i * PI * 2 / around, v), j * stride + 3 * i)
    }
  }
  return { points, stride, projected: new Float32Array(points.length) }
}

let solids: Mesh[] | undefined
function sculpture() {
  return solids ??= [
    mesh(hemisphere(1), brain.meridians, brain.parallels),
    mesh(hemisphere(-1), brain.meridians, brain.parallels),
    mesh(cerebellum, 192, 60), mesh(stem, 32, 24),
  ]
}

// Scan from top to bottom. Keep both surfaces so the near folds can reveal
// the far side without rotating or duplicating a flat image.
function triangle(plane: ImagePlane, p: Float32Array, a: number, b: number, c: number) {
  if (p[a + 1] > p[b + 1]) { const t = a; a = b; b = t }
  if (p[b + 1] > p[c + 1]) { const t = b; b = c; c = t }
  if (p[a + 1] > p[b + 1]) { const t = a; a = b; b = t }
  for (let y = Math.ceil(p[a + 1]); y < p[c + 1]; y++) {
    const i = y < p[b + 1] ? a : b, j = i === a ? b : c
    const t = (y - p[a + 1]) / (p[c + 1] - p[a + 1]), s = (y - p[i + 1]) / (p[j + 1] - p[i + 1])
    const x = p[a] + t * (p[c] - p[a]), x2 = p[i] + s * (p[j] - p[i])
    const z = p[a + 2] + t * (p[c + 2] - p[a + 2]), z2 = p[i + 2] + s * (p[j + 2] - p[i + 2])
    span(plane, y * plane.width, x, x2, z, z2)
  }
}

function span({ depth, back }: ImagePlane, offset: number, x: number, end: number, z: number, far: number) {
  const slope = (far - z) / (end - x)
  for (let col = Math.ceil(min(x, end)); col < max(x, end); col++) {
    const distance = z + (col - x) * slope
    if (depth[offset + col] < distance) depth[offset + col] = distance
    if (back[offset + col] < -distance) back[offset + col] = -distance
  }
}

function draw(plane: ImagePlane, mesh: Mesh, rotation: number, scale: number) {
  const { points, stride, projected: p } = mesh
  const c = cos(rotation), s = sin(rotation)
  for (let i = 0; i < points.length; i += 3) {
    p[i] = plane.width / 2 + scale * (points[i] * c - points[i + 2] * s)
    p[i + 1] = scale * (1 + points[i + 1])
    p[i + 2] = scale * (points[i] * s + points[i + 2] * c)
    if (i < stride || i % stride === 0) continue
    triangle(plane, p, i, i - 3, i - stride)
    triangle(plane, p, i - stride, i - 3, i - stride - 3)
  }
}

function slope(depth: Float32Array, i: number, step: number) {
  const left = depth[i] - depth[i - step], right = depth[i + step] - depth[i]
  if (!Number.isFinite(left) && !Number.isFinite(right)) return 0
  if (abs(left) > 4 || abs(right) > 4) return abs(left) < abs(right) ? left : right
  return (left + right) * .5
}

function shade(depth: Float32Array, i: number, width: number, scale: number) {
  const dx = slope(depth, i, 1), dy = slope(depth, i, width)
  const length = Math.sqrt(1 + dx * dx + dy * dy)
  const light = (.63 + .47 * dx + .66 * dy) / length
  // Reflected light keeps the underside legible where it meets the stem.
  const bounce = .32 * max(0, -dy) / length
  const r = Math.round(scale * .045)
  const over = max(0, depth[i - r] - depth[i], depth[i - width * r] - depth[i])
  const shadow = 1 / (1 + .64 * over / r)
  const fill = .145 + .165 * (depth[i] / scale)
  return .04 + bounce + 1.72 * (fill + .78 * max(0, light)) * shadow
}

function lightSurface(face: Float32Array, width: number, scale: number) {
  const tones = new Float32Array(face.length)
  for (let i = 0; i < face.length; i++) {
    if (Number.isFinite(face[i])) tones[i] = shade(face, i, width, scale)
  }
  return tones
}

export function brainSurface(angle: number, width: number) {
  const scale = width * 3 / 8
  const depth = new Float32Array(width * scale * 2).fill(-Infinity)
  const back = depth.slice()
  for (const part of sculpture()) draw({ depth, back, width }, part, (angle % 360) * PI / 180, scale)
  return { tones: lightSurface(depth, width, scale), reverse: lightSurface(back, width, scale), depth }
}
