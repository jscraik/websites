// Keep values typed in JSON. The readout and Markdown use the same ordered rows.
export type Values = Record<string, string | number | boolean>
type Change = { from: Values[string] | null; to: Values[string] | null }
export type Changes = Record<string, Change>
export type StudyRecord = Record<string, Values[string] | Changes>

export function differences(before: Values, after: Values) {
  const changes: Changes = {}
  for (const key of new Set([...Object.keys(before), ...Object.keys(after)])) {
    if (before[key] !== after[key]) changes[key] = { from: before[key] ?? null, to: after[key] ?? null }
  }
  return changes
}

export function rows(record: StudyRecord): [string, string][] {
  const result: [string, string][] = []
  for (const [label, value] of Object.entries(record)) {
    if (typeof value !== "object") result.push([label, String(value)])
    else for (const [key, { from, to }] of Object.entries(value)) {
      result.push([label + " · " + key, (from ?? "—") + " → " + (to ?? "—")])
    }
  }
  return result
}

export function markdown(record: StudyRecord) {
  return rows(record).map(([key, value]) => `- **${key}** \`${value}\``).join("\n")
}
