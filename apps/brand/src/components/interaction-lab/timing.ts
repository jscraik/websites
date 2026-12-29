import { spring } from "motion"

// The two covers travel the same distance in the same time. Only the curve changes.
export const duration = 320
const travel = spring({ keyframes: [0, 1], duration, bounce: 0 })

export function positions(ms: number) {
  const elapsed = Math.max(0, Math.min(duration, ms))
  const ease = .5 - .5 * Math.cos(Math.PI * elapsed / duration)
  return { ease, spring: travel.next(elapsed).value }
}
