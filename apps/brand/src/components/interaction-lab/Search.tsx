import { useEffect, useState } from "react"
import { ArrowUpRight } from "lucide-react"
import { Button } from "@brainwav/brand-kit/ui/button"
import { Input } from "@brainwav/brand-kit/ui/input"
import { Label } from "@brainwav/brand-kit/ui/label"
import { matching, total, type Catalogue } from "./references"
import { provider, sets, type StudyId } from "./studies"

const views = ["kept", ...sets.map(name => name.toLowerCase())]

function changesSet({ oldURL, newURL }: HashChangeEvent) {
  const from = new URL(oldURL).hash.slice(1)
  return [...views, "textures", "top", ""].includes(from) && views.includes(new URL(newURL).hash.slice(1))
}

export function useSearch(catalogue: Catalogue) {
  const [query, change] = useState("")
  const active = Boolean(query.trim())
  const { rows, found } = active ? matching(catalogue, query) : { rows: catalogue, found: [] }
  const clear = () => { change(""); document.getElementById("print-search")?.focus() }
  useEffect(() => {
    const reset = (event: HashChangeEvent) => { if (changesSet(event)) change("") }
    window.addEventListener("hashchange", reset)
    return () => window.removeEventListener("hashchange", reset)
  }, [])
  return { query, change, clear, active, rows, count: total(catalogue), results: found }
}

export type Search = ReturnType<typeof useSearch>

export function Find({ search }: { search: Search }) {
  return <div className="il-search" role="search">
    <Label htmlFor="print-search" className="sr-only">Search all prints and references</Label>
    <Input type="search" id="print-search" value={search.query} autoComplete="off"
      placeholder={"Search " + search.count + " references"} onChange={e => search.change(e.target.value)}
      onKeyDown={e => { if (e.key === "Escape") search.clear() }} />
  </div>
}

export function Matches({ search }: { search: Search }) {
  const count = search.results.length
  const summary = count === 1 ? "1 print" : count + " prints"
  return <div className="il-results">
    <span role="status">{count ? summary + " across all sets" : "No matches. Try a print, family or preset name."}</span>
    <Button variant="outline" onClick={search.clear}>Clear search</Button>
  </div>
}

export function Sources({ id, items, active }: { id: StudyId; items: Catalogue[StudyId]; active: boolean }) {
  if (!items.length) return null
  const references = items.map(({ label, url }) =>
    <a key={url} href={url} target="_blank" rel="noreferrer">{label}<ArrowUpRight size={15} aria-hidden /></a>)
  if (active) return <div className="il-sources">{references}</div>
  if (items.length === 1) return <div className="il-sources">
    <a href={items[0].url} target="_blank" rel="noreferrer">
      {items[0].label} on {provider(id)}<ArrowUpRight size={15} aria-hidden />
    </a>
  </div>
  return <details className="il-index">
    <summary>{items.length} references on {provider(id)}</summary>
    <div className="il-sources">{references}</div>
  </details>
}
