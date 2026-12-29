import fragment from "./gradient.glsl?raw"
import { lab, phase, shapes, stops, surfaces } from "./recipes"
import type { Inks, Recipe } from "./recipes"

const vertex = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0, 1);
}`

type GL = WebGL2RenderingContext

function attach(gl: GL, program: WebGLProgram, type: number, source: string) {
  const shader = gl.createShader(type)
  if (!shader) throw new Error("Gradient shader unavailable")
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  gl.attachShader(program, shader)
  gl.deleteShader(shader)
}

function compile(gl: GL) {
  const program = gl.createProgram()
  if (!program) throw new Error("Gradient program unavailable")
  attach(gl, program, gl.VERTEX_SHADER, vertex)
  attach(gl, program, gl.FRAGMENT_SHADER, fragment)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(program)
    gl.deleteProgram(program)
    throw new Error(message ?? "Could not link gradient")
  }
  gl.useProgram(program)
  return program
}

function uniforms(gl: GL, program: WebGLProgram, inks: Inks) {
  const at = (key: string) => gl.getUniformLocation(program, key)
  const pixels = at("pixels"), size = at("size"), theta = at("theta")
  const ramp = at("stops[0]"), shape = at("shape"), surface = at("surface")
  const colours = Object.fromEntries(Object.entries(stops).map(([name, tokens]) =>
    [name, new Float32Array(tokens.flatMap((token: keyof Inks) => lab(inks[token])))]))
  return ({ width, height, dataset }: HTMLCanvasElement, time: number) => {
    gl.uniform2f(pixels, width, height)
    gl.uniform2f(size, width < height ? 390 : 1280, width < height ? 844 : 720)
    gl.uniform1f(theta, phase(time))
    gl.uniform3fv(ramp, colours[dataset.palette!])
    gl.uniform1i(shape, shapes.indexOf(dataset.shape as Recipe["shape"]))
    gl.uniform1i(surface, surfaces.indexOf(dataset.surface as Recipe["surface"]))
  }
}

// Each on-screen canvas receives a copy of its own viewport from one shared WebGL context.
function render(gl: GL, configure: ReturnType<typeof uniforms>, target: CanvasRenderingContext2D, time: number) {
  const { canvas } = target
  const { width, height } = canvas
  if (gl.canvas.width < width) gl.canvas.width = width
  if (gl.canvas.height < height) gl.canvas.height = height
  gl.viewport(0, 0, width, height)
  configure(canvas, time)
  gl.drawArrays(gl.TRIANGLES, 0, 3)
  target.drawImage(gl.canvas, 0, gl.canvas.height - height, width, height, 0, 0, width, height)
  canvas.dataset.ready = "true"
}

export function brush(inks: Inks) {
  const source = document.createElement("canvas")
  const gl = source.getContext("webgl2", { alpha: false, antialias: false, depth: false, powerPreference: "low-power" })
  if (!gl) throw new Error("WebGL 2 unavailable")
  const program = compile(gl)
  const configure = uniforms(gl, program, inks)
  return {
    source,
    draw: (target: CanvasRenderingContext2D, time: number) => render(gl, configure, target, time),
    dispose: () => gl.deleteProgram(program),
  }
}
