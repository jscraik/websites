import { film } from "./film"
import { ink } from "./ink"
import { craft } from "./craft"
import { field } from "./light"

// Preserve the original family and finish link order, even when the contact
// sheet leads with the new study and Jamie's three storytelling choices.
export const looks = [...film, ...ink, ...craft, field]
export const contactSheet = [6, 0, 3, 4, 1, 2, 5]

export function promptFor(index: number, seconds: number) {
  const shot = looks[index]
  const subject = shot.medium === "field"
    ? "Carry a point of light in a shallow arc from left to right."
    : "Carry one orange signal from the left mast to the right across four blue ridges. Keep both masts fixed. No text."
  return [`Wide 16:9 shot, ${seconds} seconds at ${shot.fps} fps.`, subject,
    "Start the crossing at 10% and land at 86%. Hold the final position.", shot.prompt].join(" ")
}
