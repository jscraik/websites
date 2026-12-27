// Jamie's portrait as a puzzle cube, drawn with WebGL, in a different style on each side.
// An 81 × 81 pixel picture holds the colour of every small tile on the front. A second picture holds the other five sides, one above the other.
export type Move = [axis: 0 | 1 | 2, layer: -1 | 0 | 1, turn: number];
export type View = { yaw: number; pitch: number };
type Cubie = { at: number[]; spin: number[] };

export const home: View = { yaw: -0.4, pitch: 0.29 };
const quarter = Math.PI / 2, aspect = 1480 / 1400, lens = 5.378, away = 12.26, near = 7, far = 18;

const vertex = `#version 300 es
in vec3 place, normal, along, down, paint; in vec2 uv, start;
uniform mat3 spin, view; uniform vec3 at; uniform vec4 camera; uniform vec2 depth;
out vec3 n, t, b, tint; out vec2 p; flat out vec2 from;
void main() {
  vec3 seen = view * (spin * place + at);
  n = view * spin * normal; t = view * spin * along; b = view * spin * down; tint = paint; p = uv; from = start;
  float w = camera.z - seen.z;
  gl_Position = vec4(seen.x * camera.x + 0.01 * w, seen.y * camera.y + camera.w * w, depth.x * w + depth.y, w);
}`;
const fragment = `#version 300 es
precision highp float;
in vec3 n, t, b, tint; in vec2 p; flat in vec2 from;
uniform sampler2D tiles, glass; uniform highp sampler2DArray styles; uniform vec3 core; uniform float ground; uniform vec2 frame;
out vec4 colour;
float box(vec2 q, float half_, float r) { vec2 d = abs(q) - half_ + r; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r; }
vec3 lit(vec3 base, vec2 q, float half_, float r, float bevel, float blur) {
  float d = box(q, half_, r);
  vec2 e = vec2(0.01, 0.0), slope = vec2(box(q + e.xy, half_, r) - box(q - e.xy, half_, r), box(q + e.yx, half_, r) - box(q - e.yx, half_, r)) / 0.02;
  float edge = smoothstep(-bevel, 0.0, d);
  vec3 face = normalize(n + (t * slope.x + b * slope.y) * edge * 0.9);
  vec3 light = normalize(vec3(-0.35, 0.75, 0.72));
  // Flat, facing you, a tile shows its own brand colour. Light only moves it from there.
  float shade = 0.66 + 0.42 * max(dot(face, light), 0.0) + 0.06 * face.z;
  float gloss = pow(max(dot(reflect(-light, face), vec3(0.0, 0.0, 1.0)), 0.0), 28.0);
  vec3 made = base * shade + gloss * 0.2 + edge * max(face.y, 0.0) * 0.1;
  return mix(made, core, smoothstep(-blur, blur, d));
}
void main() {
  if (ground >= 0.0) { float a = 1.0 - smoothstep(0.2, 1.0, length(p)); // It fades before the edge of the picture, so it never ends in a straight line.
    vec2 rim = min(gl_FragCoord.xy, frame - gl_FragCoord.xy) / frame; a *= 0.7 * ground * smoothstep(0.0, 0.14, min(rim.x, rim.y)); colour = vec4(core * a, a); return; }
  vec2 q = p - 0.5;
  if (tint.r < 0.0) { colour = vec4(core * 0.8, 1.0); return; }
  float soft = fwidth(p.x) + 0.001;
  vec3 base;
  if (tint.r > 0.5) {
    float side = tint.r - 1.0;
    vec2 spot = (from + p) / 3.0;
    if (side == 3.0) {
      // The glass is bent by Paper Shaders, in PortraitCube.tsx. This adds the light that slides over it as the side turns.
      base = texture(glass, spot).rgb + smoothstep(0.09, 0.0, abs(q.x + q.y * 0.6 + 0.1 - n.x * 0.8)) * 0.1;
    } else base = texture(styles, vec3(spot, side)).rgb;
  } else {
    vec2 cell = p * 27.0, id = clamp(floor(cell), 0.0, 26.0);
    base = texelFetch(tiles, ivec2(from * 27.0 + id), 0).rgb;
    // Tiles only a few pixels wide lose their edges first, so they never shimmer.
    float wide = max(fwidth(p.x), fwidth(p.y)) * 27.0;
    base = mix(lit(base, cell - id - 0.5, 0.45, 0.16, 0.16, wide * 0.6 + 0.01), base * 0.86, smoothstep(0.35, 0.8, wide));
    base /= 0.66 + 0.42 * max(dot(n, normalize(vec3(-0.35, 0.75, 0.72))), 0.0) + 0.06 * n.z;
  }
  // Every side is cut into the same nine rounded squares, so it always reads as a cube.
  colour = vec4(lit(base, q, 0.476, 0.09, 0.035, soft), 1.0);
}`;

const turnX = (a: number) => [1, 0, 0, 0, Math.cos(a), Math.sin(a), 0, -Math.sin(a), Math.cos(a)];
const turnY = (a: number) => [Math.cos(a), 0, -Math.sin(a), 0, 1, 0, Math.sin(a), 0, Math.cos(a)];
const turnZ = (a: number) => [Math.cos(a), Math.sin(a), 0, -Math.sin(a), Math.cos(a), 0, 0, 0, 1];
const turns = [turnX, turnY, turnZ];
// Three by three, stored a column at a time, as WebGL reads it.
const times = (a: number[], b: number[]) => [0, 1, 2].flatMap((c) => [0, 1, 2].map((r) => a[r] * b[c * 3] + a[r + 3] * b[c * 3 + 1] + a[r + 6] * b[c * 3 + 2]));
const move3 = (m: number[], v: number[]) => [0, 1, 2].map((r) => m[r] * v[0] + m[r + 3] * v[1] + m[r + 6] * v[2]);

export function makeCube(canvas: HTMLCanvasElement, tiles: TexImageSource, styles: HTMLImageElement, hex: string) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return null;
  const ink = [1, 3, 5].map((i) => parseInt(hex.trim().slice(i, i + 2), 16) / 255);

  const program = gl.createProgram()!;
  for (const [kind, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  // Each side: which way it faces, which way its u and v run, and its style. Style 0 is the small tiles.
  const sides: [number[], number[], number[], number][] = [
    [[0, 0, 1], [1, 0, 0], [0, -1, 0], 0],
    [[1, 0, 0], [0, 0, -1], [0, -1, 0], 1],
    [[0, 1, 0], [1, 0, 0], [0, 0, 1], 2],
    [[-1, 0, 0], [0, 0, 1], [0, -1, 0], 3],
    [[0, 0, -1], [-1, 0, 0], [0, -1, 0], 4],
    [[0, -1, 0], [1, 0, 0], [0, 0, -1], 5],
  ];
  const data: number[] = [], solved: Cubie[] = [];
  const quad = (n: number[], u: number[], v: number[], paint: number[], start: number[], half = 0.5) => {
    for (const [a, b] of [[0, 0], [0, 1], [1, 0], [1, 0], [0, 1], [1, 1]]) data.push(...[0, 1, 2].map((i) => (n[i] + u[i] * (a * 2 - 1) + v[i] * (b * 2 - 1)) * half), ...n, ...u, ...v, ...paint, a, b, ...start);
  };
  for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const z of [-1, 0, 1]) {
    const at = [x, y, z], dot = (v: number[]) => v[0] * x + v[1] * y + v[2] * z;
    solved.push({ at, spin: turnY(0) });
    for (const [n, u, v, style] of sides) {
      const col = dot(u) + 1, row = dot(v) + 1;
      if (dot(n) !== 1) quad(n, u, v, [-1, 0, 0], [-1, -1]);
      else quad(n, u, v, [style, 0, 0], [col, row]);
    }
  }
  const floor = data.length / 19;
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [-1, 1], [1, -1], [1, 1]]) data.push(a * 3, -1.62, b * 3, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, a, b, -1, -1);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
  let offset = 0;
  for (const [name, size] of [["place", 3], ["normal", 3], ["along", 3], ["down", 3], ["paint", 3], ["uv", 2], ["start", 2]] as const) {
    const where = gl.getAttribLocation(program, name);
    if (where >= 0) { gl.enableVertexAttribArray(where); gl.vertexAttribPointer(where, size, gl.FLOAT, false, 76, offset); }
    offset += size * 4;
  }
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tiles);
  for (const kind of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, kind, gl.NEAREST);
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, gl.createTexture());
  const size = styles.naturalWidth;
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(size)), gl.RGBA8, size, size, 5);
  const cut = document.createElement("canvas"), pen = cut.getContext("2d", { willReadFrequently: true })!;
  cut.width = cut.height = size;
  for (let i = 0; i < 5; i++) { pen.drawImage(styles, 0, -i * size); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, size, size, 1, gl.RGBA, gl.UNSIGNED_BYTE, cut); }
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  for (const kind of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, kind, gl.CLAMP_TO_EDGE);
  // Keeps the sides that lean away sharp, where the device can.
  const sharp = gl.getExtension("EXT_texture_filter_anisotropic");
  if (sharp) gl.texParameterf(gl.TEXTURE_2D_ARRAY, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  gl.activeTexture(gl.TEXTURE2);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  // Until the bent glass arrives, that side shows the plain picture.
  pen.drawImage(styles, 0, -3 * size); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cut); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  for (const kind of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, kind, gl.CLAMP_TO_EDGE);
  if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const spot = { spin: uniform("spin"), view: uniform("view"), at: uniform("at"), ground: uniform("ground"), camera: uniform("camera"), frame: uniform("frame") };
  gl.uniform2f(uniform("depth"), (far + near) / (far - near), (-2 * far * near) / (far - near));
  gl.uniform3fv(uniform("core"), ink);
  gl.uniform1i(uniform("tiles"), 0); gl.uniform1i(uniform("styles"), 1); gl.uniform1i(uniform("glass"), 2);
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  // How far the furthest corner reaches, where 1 is the edge of the picture. A corner that would be cut off moves the lens back.
  const reach = (seen: number[], part: number[], [axis, layer, turn]: Move) => {
    let most = 0;
    for (const x of [-1.5, 1.5]) for (const y of [-1.5, 1.5]) for (const z of [-1.5, 1.5]) for (const turned of turn ? [false, true] : [false]) {
      const corner = [x, y, z];
      if (turned) corner[axis] = layer + corner[axis] / 3;
      const p = move3(seen, turned ? move3(part, corner) : corner), w = away - p[2];
      most = Math.max(most, Math.abs((p[0] * lens) / w + 0.01), Math.abs((p[1] * lens * aspect) / w + 0.1));
    }
    return most;
  };
  let cubies = solved.map((cubie) => ({ ...cubie }));
  return {
    // Draws one frame. A move can be part-way: its layer is turned, but the cubies only change place in finish().
    draw(view: View, [axis, layer, turn]: Move = [1, 0, 0]) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(spot.frame, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const seen = times(turnX(view.pitch), turnY(view.yaw)), part = turns[axis](turn), fit = Math.min(1, 0.97 / reach(seen, part, [axis, layer, turn]));
      gl.uniform4f(spot.camera, lens * fit, lens * aspect * fit, away, 0.1 * fit);
      gl.uniformMatrix3fv(spot.view, false, seen);
      gl.uniformMatrix3fv(spot.spin, false, turnY(0)); gl.uniform3f(spot.at, 0, 0, 0); gl.uniform1f(spot.ground, Math.min(Math.max(view.pitch / 0.25, 0), 1));
      gl.disable(gl.CULL_FACE); gl.depthMask(false); gl.drawArrays(gl.TRIANGLES, floor, 6); gl.depthMask(true); gl.enable(gl.CULL_FACE);
      gl.uniform1f(spot.ground, -1);
      cubies.forEach(({ at, spin }, i) => {
        const moving = turn !== 0 && Math.round(at[axis]) === layer;
        gl.uniformMatrix3fv(spot.spin, false, moving ? times(part, spin) : spin);
        gl.uniform3fv(spot.at, moving ? move3(part, at) : at);
        gl.drawArrays(gl.TRIANGLES, i * 36, 36);
      });
      return fit;
    },
    glass(from: HTMLCanvasElement) {
      gl.activeTexture(gl.TEXTURE2);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, from); gl.generateMipmap(gl.TEXTURE_2D);
    },
    finish([axis, layer, turn]: Move) {
      const whole = turns[axis](Math.round(turn / quarter) * quarter).map(Math.round);
      cubies = cubies.map((cubie) => (Math.round(cubie.at[axis]) === layer ? { at: move3(whole, cubie.at), spin: times(whole, cubie.spin).map(Math.round) } : cubie));
    },
    solve() { cubies = solved.map((cubie) => ({ ...cubie })); },
    get solved() { return cubies.every(({ at, spin }, i) => at.every((v, k) => v === solved[i].at[k]) && spin.every((v, k) => Math.abs(v - (k % 4 ? 0 : 1)) < 0.01)); },
  };
}
