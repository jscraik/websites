import { ids, isAgent, limit, linkTo, numberOf, sets, studies } from "./studies.ts"
import type { StudyId, View } from "./studies.ts"

export type Collection = Partial<Record<StudyId, number>>
export const storageKey = "brainwav.interaction-lab.v1"
export const keptIds = (kept: Collection) => ids.filter(id => kept[id] !== undefined)

export function visible(view: View, kept: Collection) {
  return view === "Kept" ? keptIds(kept) : ids.filter(id => studies[id].set === view)
}

export function selectView(key: string, fallback: View = "Signal"): View {
  return [...sets, "Kept" as const].find(view => view.toLowerCase() === key) ?? fallback
}

export function readCollection(raw: string | null): Collection {
  const parsed = JSON.parse(raw || "{}")
  if (typeof parsed !== "object" || !parsed || Array.isArray(parsed)) return {}
  const clean: Collection = {}
  for (const id of ids) {
    const n = parsed[id]
    if (Number.isInteger(n) && n >= 0 && n <= limit(id)) clean[id] = n
  }
  return clean
}

export function toggle(kept: Collection, id: StudyId, value: number) {
  const next = { ...kept }
  if (kept[id] === undefined) next[id] = value
  else delete next[id]
  return next
}

function recipe(id: StudyId, setting: number) {
  const { title, set, family, dial, action, start } = studies[id]
  const details = { number: numberOf(id), title, set, family, action, source: linkTo(id) }
  if (isAgent(id)) {
    const { steps } = studies[id]
    return { ...details, sample: true, initial: steps[start][0], choice: steps[setting][0], result: steps[setting][1] }
  }
  return { ...details, dial, initial: start, percent: setting }
}

function describe(item: ReturnType<typeof recipe>) {
  const setting = "sample" in item
    ? "Sample review · " + item.choice + ". " + item.result + " This records a UI example only."
    : item.dial + " " + item.percent + "%, starting at " + item.initial + "%. " + item.action
  return "- " + item.number + " · " + item.title + " (" + item.set + "). " + setting +
    " [" + item.family + "](" + item.source + ")"
}

export function brief(kept: Collection, notes: string) {
  const picks = keptIds(kept).map(id => recipe(id, kept[id]!))
  const task = "Make a fresh set of brAInwav studies around these choices. Keep the originals for comparison."
  const scope = "These are preferences for exploration. The other studies remain open."
  const lines = picks.map(describe)
  const markdown = ["# Interaction lab · Round 1", task, lines.join("\n"), notes.trim(), scope].filter(Boolean).join("\n\n")
  return { markdown, json: JSON.stringify({ round: 1, task, picks, notes: notes.trim(), scope }, null, 2) }
}
