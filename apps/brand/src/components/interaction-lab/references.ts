import { ids, provider, studies, type StudyId } from "./studies.ts"

type Reference = { label: string; url: string }
export type Catalogue = Record<StudyId, Reference[]>

function links(line: string) {
  const link = /\[([^\]]+)\]\((https:\/\/(?:horizonx\.so\/textures|www\.affectui\.com\/components|scrollshaders\.com\/(?:components|shaders|stills)\/[a-z0-9-]+)\/[a-z0-9-]+)\)/g
  return Array.from(line.matchAll(link), ([, label, url]) => ({ label, url }))
}

// Only pass the credited links to the island. The taste notes stay in Foundations.
export function catalogue(direction: string): Catalogue {
  const lines = direction.split("\n")
  const rows = {} as Catalogue
  for (const id of ids) {
    const prefix = "- **" + studies[id].family + ".**"
    rows[id] = links(lines.find(line => line.startsWith(prefix) && links(line).length) ?? "")
  }
  return rows
}

export const total = (rows: Catalogue) => ids.reduce((sum, id) => sum + rows[id].length, 0)

export function matching(rows: Catalogue, query: string) {
  const needle = query.trim().toLowerCase()
  const matches = (label: string) => label.toLowerCase().includes(needle)
  const results = {} as Catalogue
  const found: StudyId[] = []
  for (const id of ids) {
    const { title, family, set } = studies[id]
    const all = [title, family, set, provider(id)].some(matches)
    results[id] = all ? rows[id] : rows[id].filter(ref => matches(ref.label))
    if (all || results[id].length) found.push(id)
  }
  return { rows: results, found }
}
