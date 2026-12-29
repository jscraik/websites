import { examples, type ExampleId } from "./examples.ts"

export const sets = ["Signal", "Print", "Material", "Light", "Glass", "Diagrams", "Loops", "Agents"] as const
export type SetName = typeof sets[number]
export type View = SetName | "Kept"

function study(set: SetName, family: string, title: string, dial: string, start: number, action: string, source: string) {
  return { set, family, title, dial, start, action, source }
}

function diagram(family: string, title: string, dial: string, start: number, action: string) {
  return study("Diagrams", family, title, dial, start, action, "/foundations/#taste-direction--104--rive-diagrams")
}

function loop(family: string, title: string, dial: string, start: number, action: string, path: string) {
  return study("Loops", family, title, dial, start, action, "https://scrollshaders.com/" + path)
}

// The first 30 families credit HorizonX. All titles and controls describe our drawings.
export const studies = {
  folds: study("Signal", "Line Screen", "Brain waves", "Scan position", 58,
    "Sweep a line of light across the folds of the coded brain.", "wave-lines"),
  register: study("Signal", "Riso Glow", "Two passes", "Ink offset", 38,
    "Pull the blue and orange prints apart. Watch a third shape appear.", "riso-offset"),
  tide: study("Signal", "ASCII", "Letter tide", "Wave height", 62,
    "Raise the crest until you can read the letters that make it.", "zero-bloom"),
  orbit: study("Signal", "Trace Motion", "Afterimage", "Trail length", 72,
    "Stretch a point of light into a ribbon of dots.", "trace-motion-default-look"),
  scope: study("Signal", "CRT Screen", "In tune", "Phase", 35,
    "Shift one wave against another on a phosphor screen.", "crt-filter"),
  current: study("Signal", "Drift Lines", "Slipstream", "Pull", 68,
    "Part the flow of ink around an orange disc.", "drift-lines-default-look"),

  moth: study("Print", "Dither Text", "Night wings", "Dot size", 32,
    "Coarsen the dots until the veins disappear from the wings.", "cyanotype-grain"),
  press: study("Print", "Press Print", "Paper trail", "Spread", 56,
    "Fan out three printed sheets to find the circle on each one.", "letterpress"),
  sketch: study("Print", "Ink Sketch", "Exploded view", "Separation", 66,
    "Lift the layers of a dial to see how they fit.", "blueprint"),
  type: study("Print", "Contour Type", "Inside wav", "Line spacing", 34,
    "Space the outlines around the last three letters of the name.", "contour-type-default-look"),
  bulbs: study("Print", "Retro Matrix", "On air", "Lit columns", 75,
    "Switch on the columns of a dot display from left to right.", "jumbotron"),
  mosaic: study("Print", "Pixel Poster", "Headland", "Pixel size", 36,
    "Reduce a coast at dusk to a handful of square blocks.", "pixel-art-converter"),

  relief: study("Material", "Relief", "Blind impression", "Light angle", 32,
    "Turn the light around a ring pressed into paper.", "emboss"),
  stitch: study("Material", "Stitch", "Loose thread", "Rows sewn", 78,
    "Sew the wave into a scrap of cloth, one row at a time.", "knit"),
  panes: study("Material", "Cells", "Wing lights", "Sun position", 36,
    "Move the sun behind a pair of stained glass wings.", "stained-glass"),
  chart: study("Material", "Contour Map", "Soundings", "Water level", 43,
    "Flood the valleys and watch the contours turn into islands.", "contour-map-default-look"),
  foil: study("Material", "Holo", "Foil seal", "Tilt", 46,
    "Tilt the foil to catch a different band of colour.", "prism-strands"),
  brushes: study("Material", "Oil Paint", "Wet edges", "Brush width", 44,
    "Broaden the strokes along a painted shoreline.", "amber-oil"),

  window: study("Light", "Vignette Bloom", "Last window", "Glow", 53,
    "Let one warm window light the hill at blue hour.", "vignette-bloom"),
  rain: study("Light", "Rain Reveal", "Rain on the pane", "Clear patch", 38,
    "Wipe a gap in the rain to find the lights across the water.", "rain-reveal-default-look"),
  gradient: study("Light", "Gradient Map", "First light", "Daybreak", 40,
    "Shift the shadows and highlights while the ridges stay still.", "thermal"),
  lens: study("Light", "Lens FX", "Light leak", "Exposure", 54,
    "Let the first warm streak cross the edge of the frame.", "light-leak"),
  negative: study("Light", "Darkroom FX", "Negative space", "Exposure", 46,
    "Reverse the tones of the brain one shade at a time.", "solarize"),
  pool: study("Light", "Pool Light", "In the shallows", "Ripple", 44,
    "Bend a net of reflected light over a submerged disc.", "pool-light-default-look"),

  flute: study("Glass", "Glass Block", "Reeded glass", "Rib width", 42,
    "Widen the ribs to split the setting sun into strips.", "fluted-dusk"),
  slices: study("Glass", "Glass Drift", "Broken circle", "Drift", 49,
    "Slide glass strips sideways to pull the circle out of line.", "glass-drift-default-look"),
  scales: study("Glass", "Chrome Scales", "Mirror ball", "Reflection", 30,
    "Roll a highlight across rows of tiny mirrors.", "chrome-scales-default-look"),
  prism: study("Glass", "Spectral Split", "Through a prism", "Refraction", 60,
    "Open a narrow beam into a fan of colours.", "spectral-split-default-look"),
  smear: study("Glass", "Wave Smear", "Soft type", "Distortion", 39,
    "Send a ripple through the middle of the word wav.", "ivory-melt"),
  glitch: study("Glass", "Signal Glitch", "Lost rows", "Interference", 37,
    "Displace the scan lines, then bring the letters back together.", "vhs-tracking"),

  layers: diagram("Separation", "Three plates", "Lift", 84,
    "Lift the orange centre off the blue ring to see how the inks line up."),
  layout: diagram("Construction", "Behind the page", "Spacing", 86,
    "Slide the chart forward to uncover its frame and column grid."),
  route: diagram("Path", "Follow the check", "Distance", 60,
    "Trace one check through the junctions. The unused branches stay hollow."),
  fold: diagram("Paper", "Over the fold", "Crest", 46,
    "Carry the orange dot along the ridge as the sheet bends under it."),
  sections: diagram("Section", "Through the sphere", "Depth", 64,
    "Cut a circle through the sphere. Where is it widest?"),
  tiles: diagram("Assembly", "Nine pieces", "Spread", 68,
    "Open the gaps between the blocks, then bring the blue ring back together."),

  beams: loop("Light beams", "Sound check", "Sweep", 18,
    "Sweep three lights over water. Follow the orange reflection.", "stills/light-beams/cobalt-cathedral"),
  eclipse: loop("Light ring", "At the rim", "Orbit", 91,
    "Carry a spark around the blue edge of an eclipse.", "shaders/light-rays/eclipse"),
  afterglow: loop("Film grain", "Afterglow", "Sun path", 41,
    "Lower the sun behind the hills. Look for the grain in the shadows.", "shaders/grain-gradients/grain-bloom"),
  paperSky: loop("Paper grain", "Paper sky", "Colour drift", 59,
    "Move two washes beneath the word wav. Which gives the letters more contrast?", "components/cards-borders/grain-card"),
  echoes: loop("Dot ripple", "Echo field", "Wave phase", 29,
    "Send a pulse out from the orange centre. The dots spread and settle.", "components/interactive/dot-ripple"),
  water: loop("Water ripple", "Under the arch", "Swell", 24,
    "Break the reflection into strips while the arch stays still.", "components/image-effects/ripple-image"),

  ...examples,
}
export type StudyId = keyof typeof studies
export type Study = typeof studies[StudyId]
export const ids = Object.keys(studies) as StudyId[]
export const numberOf = (id: StudyId) => String(ids.indexOf(id) + 1).padStart(2, "0")
export const isDiagram = (id: StudyId) => studies[id].set === "Diagrams"
export const isLoop = (id: StudyId) => studies[id].set === "Loops"
export const isAgent = (id: StudyId): id is ExampleId => studies[id].set === "Agents"
export const limit = (id: StudyId) => isAgent(id) ? examples[id].steps.length - 1 : 100
export const settingName = (id: StudyId, n: number) => isAgent(id) ? examples[id].steps[n][0] : n + "%"

export function provider(id: StudyId) {
  if (isAgent(id)) return "affectUI"
  if (isDiagram(id)) return "Rive"
  return isLoop(id) ? "Scroll Shaders" : "HorizonX"
}

export function linkTo(id: StudyId) {
  const { source } = studies[id]
  return provider(id) === "HorizonX" ? "https://horizonx.so/textures/" + source : source
}
