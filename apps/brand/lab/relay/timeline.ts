// Keep elapsed time independent of a treatment's drawing rate. When both are
// visible, expose the same pose on both sides of the cut, even at 8 vs 30 fps.
export function exposure(seconds: number, fps: number, referenceFps = fps) {
  const rate = Math.min(fps, referenceFps)
  const end = Math.round(rate * seconds)
  const frameAt = (position: number) => Math.round(position * end)
  const nextStill = (position: number) => {
    if (position >= 1) return 0
    return Math.min(1, (frameAt(position) + Math.max(1, Math.round(end / 8))) / end)
  }
  return { rate, end, frameAt, nextStill }
}

// A resting poster shows the crossing. An intentional seek, including a seek
// to that same frame, is a request to begin there.
export function playbackStart(position: number, poster: boolean) {
  return poster || position === 1 ? 0 : position
}

export function readTreatment(query: URLSearchParams) {
  if (!query.has("v") && !query.has("finish")) return 6
  const family = Number(query.get("v"))
  if (family === 4) return 6
  const variant = [1, 2, 3].includes(family) ? family - 1 : 0
  return variant * 2 + Number(query.get("finish") === "2")
}

export function selectTreatment(right: number, left: number | null, chosen: number) {
  return { right: chosen, left: chosen === left ? right : left }
}

// All seven treatments show the same handover. Leave time to read the
// sending light before launch and the receiving light after the landing.
export function crossing(progress: number) {
  const t = Math.min(1, Math.max(0, (progress - .1) / .76))
  const arrival = Math.min(1, Math.max(0, (progress - .86) / .09))
  const travel = t * t * (3 - 2 * t)
  return { t, travel, arrival, x: 134 + 532 * t, y: 197 - 448 * t * (1 - t) }
}
