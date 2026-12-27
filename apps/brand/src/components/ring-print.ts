// Orthographic projection. Sweep a sphere around a bent circle and keep the
// surface nearest the viewer at each pixel. The orange core shares its depth buffer.
export const model = { radius: .65, tube: .245, wave: .045, core: .19, sections: 32, tilt: 29 }
type Sphere = { x: number; y: number; z: number; r: number; core: boolean }
type Frame = { width: number; height: number; depth: Float32Array; back: Float32Array; tones: Float32Array; reverse: Float32Array }
const rad = Math.PI / 180

function section(i: number, rotation: number, scale: number): Sphere {
  const angle = i * 2 * Math.PI / model.sections
  const x = model.radius * Math.cos(angle), y = model.radius * Math.sin(angle)
  const wave = model.wave * Math.sin(3 * angle)
  const across = x * Math.cos(rotation) - wave * Math.sin(rotation)
  const tilt = rad * model.tilt
  return {
    x: (across * Math.cos(tilt) - y * Math.sin(tilt)) * scale,
    y: (across * Math.sin(tilt) + y * Math.cos(tilt)) * scale,
    z: (x * Math.sin(rotation) + wave * Math.cos(rotation)) * scale,
    r: model.tube * scale, core: false,
  }
}

function light(x: number, y: number, z: number) {
  const diffuse = Math.max(0, .66 * z - .38 * x - .65 * y)
  const shine = Math.max(0, .89 * z - .21 * x - .4 * y) ** 24
  const rim = (1 - z) ** 3
  return Math.min(1.99, .065 + .87 * diffuse + 1.02 * shine + 1.08 * rim)
}

function sample(frame: Frame, index: number, near: number, far: number, value: number) {
  if (near > frame.depth[index]) {
    frame.depth[index] = near
    frame.tones[index] = value
  }
  if (far < frame.back[index]) {
    frame.back[index] = far
    frame.reverse[index] = value
  }
}

function scanline(frame: Frame, s: Sphere, row: number, y: number) {
  const span = Math.sqrt(s.r * s.r - y * y)
  const centre = frame.width / 2 + s.x - .5
  for (let col = Math.ceil(centre - span); col <= centre + span; col++) {
    const x = col - centre, z = Math.sqrt(span * span - x * x)
    const index = row * frame.width + col
    if (s.z + z <= frame.depth[index] && s.z - z >= frame.back[index]) continue
    const value = (s.core ? -1.18 : 1) * light(x / s.r, y / s.r, z / s.r)
    sample(frame, index, s.z + z, s.z - z, value)
  }
}

function project(frame: Frame, s: Sphere) {
  const centre = frame.height / 2 + s.y - .5
  for (let row = Math.ceil(centre - s.r); row <= centre + s.r; row++) {
    scanline(frame, s, row, row - centre)
  }
}

export function ringSurface(angle: number, width: number) {
  const height = width * .75, scale = height / 2
  const layer = () => new Float32Array(width * height)
  const frame = { width, height, depth: layer().fill(-Infinity), back: layer().fill(Infinity), tones: layer(), reverse: layer() }
  for (let i = 0; i < model.sections; i++) project(frame, section(i, rad * (angle % 360), scale))
  project(frame, { x: 0, y: 0, z: 0, r: model.core * scale, core: true })
  return { tones: frame.tones, reverse: frame.reverse, depth: frame.depth }
}
