import { release } from "./release-evidence.ts"
import { differences, type StudyRecord } from "./study-record.ts"

export const slips = [release.local, release.installed, release.action]
const handover = "Sample · " + release.name + " " + release.version

// These are shot settings, never timings for the surrounding controls.
export const shots = {
  Identity: {
    title: "Screen print", fps: 8, seconds: 3,
    caption: "Studio cover",
    alt: ["Blue and black dots form a ring around an orange centre.", "The blue dots sit too far to the right to line up with the black dots."],
    link: "/artwork/", action: "See the original artwork",
    preferred: "In register", alternative: "Offset", field: "Blue plate offset (drawing units)", values: [0, 64],
    why: "The two inks meet to form one ring. The orange centre stays clear even on a small cover.",
    risk: "The blue and black dots are out of alignment. The ring looks broken.",
    prompt: "Frame a pale sheet from above in even light. Keep the black halftone and orange centre still. Slide the blue plate left over two seconds.",
    finish: ["Align the dots to form one ring. Hold for one second.", "Stop 64 units short of alignment. Hold for one second."],
  },
  Process: {
    title: "Paper cutout", fps: 8, seconds: 6,
    caption: handover,
    alt: ["Three slips arrive in order.", "Three slips arrive together."].map(order => [handover, order, slips.join(". ") + "."].join(" ")),
    link: "/handover/", action: "Read the handover",
    preferred: "In order", alternative: "Together", field: "Gap between slips (ms)", values: [1500, 0],
    why: "First show what passed, then what still needs checking. Leave the next action in view.",
    risk: "After one second all three slips are on the desk. It’s easy to miss which copy passed.",
    prompt: "Lock the camera above a blue desk. Light from the upper left. Slide off-white, black and orange paper slips in from the left. Take 750 ms per slip. Keep all three lines legible to the end.",
    finish: ["Start a new slip every 1.5 seconds.", "Start all three at once."],
  },
  Personal: {
    title: "Blue hour", fps: 24, seconds: 6,
    caption: "Jamie Scott Craik · Illustration",
    alt: ["A single window lights up across the water at dusk.", "Nine windows light up along the shore at dusk."],
    link: "/purpose/#why-i-called-it-brainwav", action: "Read Jamie’s story",
    preferred: "One light", alternative: "Nine lights", field: "Lit windows", values: [1, 9],
    why: "One window lights up across the water. The quiet shot leaves space for Jamie’s words.",
    risk: "Nine reflections draw the eye along the shore. It’s harder to concentrate on the words.",
    prompt: "Illustrate a wide view across still water at dusk. Hold the horizon steady. Let mist drift between blue hills in cool moonlight.",
    finish: ["Light one warm window and its reflection on the far shore.", "Light nine windows and their reflections along the shore."],
  },
} as const

export type Story = keyof typeof shots
export type Exposure = { ms: number; setting: number }
export const roles = Object.keys(shots) as Story[]

function videoPrompt(role: Story, weaker: boolean) {
  const { seconds, fps, prompt, finish } = shots[role]
  const copy = role === "Process" ? " Print in order — " + slips.join(". ") + "." : ""
  return `16:9, ${seconds} seconds at ${fps} fps. ${prompt} ${finish[Number(weaker)]}${copy}`
}

export function storyRecord(role: Story, weaker: boolean): StudyRecord {
  const shot = shots[role]
  const [a, b] = shot.values.map((value: number) => ({ [shot.field]: value }))
  return {
    Story: role, Treatment: shot.title, Example: shot.caption, "Drawing units": "960 × 540",
    "Frames per second": shot.fps, "Duration (ms)": shot.seconds * 1000,
    Preferred: shot.preferred, Why: shot.why, Alternative: shot.alternative, "Anti-pattern": shot.risk,
    Selected: weaker ? shot.alternative : shot.preferred, ...(weaker ? b : a),
    "Preferred → alternative": differences(a, b), "Video prompt": videoPrompt(role, weaker),
    ...(role === "Process" ? { "Sample text": slips.join(". ") + "." } : {}),
  }
}

// Use a still that shows the difference. Both handovers end on the same stack.
export function comparisonFrame(role: Story) {
  const { seconds, fps } = shots[role]
  return (role === "Process" ? 1 : seconds) * fps
}

export const progress = (value: number) => Math.max(0, Math.min(1, value))
export const slipPosition = (ms: number, gap: number, index: number) =>
  1 - (1 - progress((ms - gap * index) / 750)) ** 3
export const plateOffset = (ms: number, final: number) =>
  final + (148 - final) * (1 - progress(ms / 2000)) ** 2
