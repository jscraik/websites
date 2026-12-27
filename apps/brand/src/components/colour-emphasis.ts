import { release } from "./release-evidence.ts"
import { differences, type StudyRecord } from "./study-record.ts"

export const placements = ["Artwork", "Action", "All three"] as const
export type Placement = typeof placements[number]

export function inks(placement: Placement) {
  const art = placement !== "Action", action = placement !== "Artwork"
  return {
    Artwork: art ? "--bw-action" : "--bw-surface-2",
    Lines: art ? "--bw-on-action" : "--bw-fg",
    Heading: placement === "All three" ? "--bw-accent-text" : "--bw-fg",
    Button: action ? "default" : "secondary",
    Fill: action ? "--bw-action" : "--bw-surface-2",
    Label: action ? "--bw-on-action" : "--bw-fg",
  } as const
}

export const message = {
  title: release.name, local: release.local + " on " + release.version + ".",
  installed: release.installed + ". Version unknown.", action: release.action,
}

export function emphasisRecord(placement: Placement, grey: boolean): StudyRecord {
  const comparison = placement === "Artwork" ? "Artwork" : "All three"
  return {
    Why: "The reader needs to compare versions. Give that action the strongest colour and say which copy passed in words.",
    "Anti-pattern": "Repeating orange on the title, picture and button gives three things equal emphasis.",
    Preferred: "Action", "Harder to scan": "All three",
    Study: "Orange placement", Selected: placement, Filter: grey ? "grayscale(1)" : "none",
    Heading: message.title, Local: message.local, Installed: message.installed, Action: message.action,
    ...Object.fromEntries(Object.entries(inks(placement)).map(([key, value]) => [key + " setting", value])),
    ["Action → " + comparison]: differences(inks("Action"), inks(comparison)),
  }
}
