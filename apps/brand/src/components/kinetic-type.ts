import { differences, type StudyRecord } from "./study-record.ts"

export const words = ["Know", "what", "worked."]
export const fps = 30
export const lastFrame = 108
export const treatments = {
  Path: {
    preferred: "Shallow curve", weaker: "Steep curve", setting: "Wave amplitude", pair: [64, 146],
    why: "A shallow curve keeps the letters together as the line rises and falls.",
    risk: "A steep bend crowds the letters on the inside of the curve.",
  },
  Mask: {
    preferred: "Wide rings", weaker: "Fine rings", setting: "Ring width", pair: [96, 32],
    why: "Wide rings of colour move inside the letters. You can still see each outline.",
    risk: "Fine rings compete with the thin strokes of the letters.",
  },
  Rhythm: {
    preferred: "Long finish", weaker: "Equal beats", setting: "Final word (ms)", pair: [1800, 1200],
    why: "Follow the silent beat. Holding “worked” for longer emphasises the result.",
    risk: "Equal beats give “what” the same weight as “worked”.",
  },
} as const
export type Treatment = keyof typeof treatments

export const milliseconds = (frame: number) => Math.round(frame * 1000 / fps)
export const seconds = (frame: number) => (frame / fps).toFixed(2)
export const frameAt = (start: number, ms: number) => Math.min(lastFrame, start + Math.round(ms * fps / 1000))

export function cues(holdMs: number) {
  const end = lastFrame - Math.round(holdMs * fps / 1000)
  return [0, end / 2, end, lastFrame]
}

function parameters(mode: Treatment, setting: number) {
  if (mode !== "Rhythm") return { [treatments[mode].setting]: setting }
  const marks = cues(setting)
  return Object.fromEntries(words.map((word, i) => [word + " (ms)", milliseconds(marks[i + 1] - marks[i])]))
}

export function typeRecord(mode: Treatment, weaker: boolean): StudyRecord {
  const { preferred, why, risk, pair, weaker: alternative } = treatments[mode]
  const good = parameters(mode, pair[0]), bad = parameters(mode, pair[1])
  return {
    Study: "Type in motion · " + mode, Words: words.join(" "), Typeface: "Newsreader",
    Weight: mode === "Mask" ? 650 : "Editorial 400 / Technology 650",
    "Drawing units": "960 × 480", "Frames per second": fps, "Duration (ms)": milliseconds(lastFrame),
    Preferred: preferred, Why: why, Alternative: alternative, "Anti-pattern": risk,
    Selected: weaker ? alternative : preferred, ...(weaker ? bad : good),
    "Preferred → alternative": differences(good, bad),
  }
}

// Cubic tangents keep each join smooth as a full wavelength travels across the print.
export function wave(frame: number, height: number) {
  const frequency = Math.PI / 480
  const phase = Math.PI * 2 * (frame % lastFrame) / lastFrame
  const level = (x: number, offset = 0) => {
    const angle = x * frequency - phase
    return (240 + height * (Math.sin(angle) + offset * frequency * Math.cos(angle))).toFixed(2)
  }
  let path = "M-240 " + level(-240)
  for (let x = -240; x < 1200; x += 120) {
    path += `C${x + 40} ${level(x, 40)} ${x + 80} ${level(x + 120, -40)} ${x + 120} ${level(x + 120)}`
  }
  return path
}
