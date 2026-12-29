export const field = {
  name: "Colour field", medium: "field" as const, fps: 24,
  use: "Follow the small light from left to right. A wash of orange moves with it, then settles into blue.",
  cost: "Try this behind an opening line. Keep the words on a clear surface if the light competes with them.",
  prompt: "A soft orange light travels between two pools of colour. Fixed lens, deep defocus. Fold warm orange and paper into a narrow wash of blue. Use fine, stationary print grain. Let the colour drift after the light lands. No scenery or type.",
}

type Brush = CanvasRenderingContext2D

function falloff(c: Brush, colour: string) {
  const wash = c.createRadialGradient(0, 0, 0, 0, 0, 1)
  wash.addColorStop(0, colour)
  // Keep the hue as alpha falls. Transparent black makes muddy rims where
  // the orange and paper overlap in a canvas gradient.
  wash.addColorStop(.14, colour)
  wash.addColorStop(.55, colour + "80")
  wash.addColorStop(1, colour + "00")
  return wash
}

// Change the centres and angles of the light. The grain stays on the glass.
function pool(c: Brush, colour: string, alpha: number, x: number, y: number, w: number, h: number, tilt = 0) {
  c.save()
  c.translate(x, y)
  c.rotate(tilt)
  c.scale(w, h)
  c.fillStyle = falloff(c, colour)
  c.globalAlpha = alpha
  c.fillRect(-1, -1, 2, 2)
  c.restore()
}

function dust(c: Brush) {
  const texture = document.createElement("canvas")
  texture.width = texture.height = 251
  const brush = texture.getContext("2d")!
  const pixels = brush.createImageData(251, 251)
  let seed = 241
  for (let i = 0; i < pixels.data.length; i += 4) {
    seed = seed * 16807 % 2147483647
    pixels.data.fill(seed % 256, i, i + 3)
    pixels.data[i + 3] = 10
  }
  brush.putImageData(pixels, 0, 0)
  return c.createPattern(texture, "repeat")!
}

function atmosphere(c: Brush, t: number, orange: string, blue: string, paper: string) {
  const swell = Math.sin(Math.PI * t)
  c.fillStyle = paper
  c.fillRect(0, 0, 800, 450)
  pool(c, orange, .77, 200 + t * 170, 206, 1050, 740)
  pool(c, orange, 1, 727 - swell * 147, -48 + t * 168, 470, 260, -.56)
  pool(c, blue, .33, 360 - t * 102, 52 + t * 160, 225, 445, .66)
  pool(c, paper, .62, 99 + t * 350, 322 - swell * 129, 395, 114, -.67 + t * .72)
  pool(c, orange, 1, 303 + 280 * t, 463 - 45 * swell, 468, 275, -.44)
  pool(c, blue, .3 + .39 * t ** 4, 755 - 80 * t, 379 - 135 * t, 210 + 100 * t, 305, .7)
  pool(c, paper, .48, 524 + 100 * t, 256 + 100 * t, 367, 114, -.63)
}

export function colourField(c: Brush, orange: string, blue: string, paper: string) {
  const grain = dust(c)
  return (time: number, x: number, y: number) => {
    const drift = .5 - .5 * Math.cos(Math.PI * time)
    atmosphere(c, drift, orange, blue, paper)
    pool(c, orange, .9 - .74 * drift ** 5, x - 35, y + 32, 244, 131, -.45)
    pool(c, paper, .73, x, y, 88, 88)
    pool(c, paper, 1, x, y, 29, 29)
    c.fillStyle = grain
    c.fillRect(0, 0, 800, 450)
  }
}
