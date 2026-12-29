import { useState } from "react"
import { ArrowRight, Bookmark } from "lucide-react"
import { Button } from "@brainwav/brand-kit/ui/button"
import { Label } from "@brainwav/brand-kit/ui/label"
import { Textarea } from "@brainwav/brand-kit/ui/textarea"
import { CopyButton } from "@brainwav/brand-kit/ui/copy-button"
import { ToggleGroup, ToggleGroupItem } from "@brainwav/brand-kit/ui/toggle-group"
import { brief, keptIds, visible, type Collection } from "./collection"
import { sets, studies, type View } from "./studies"
import { useLab, type Lab } from "./use-collection"
import type { Inks } from "./paper"
import { Print } from "./StudyPrint"
import { Comparison } from "./Compare"
import { Find, Matches, useSearch, type Search } from "./Search"
import type { Catalogue } from "./references"
import "./lab.css"

function Filter({ lab, search }: { lab: Lab; search: Search }) {
  const choose = (next: string) => { if (next) { search.change(""); lab.show(next as View) } }
  return <div className="il-filter" id="study-sets">
    <ToggleGroup type="single" variant="filled" spacing={1} value={search.active ? "" : lab.view} aria-label="Study set"
      onValueChange={choose} className="flex-wrap">
      {sets.map(name => <ToggleGroupItem value={name} key={name}>{name}</ToggleGroupItem>)}
      <ToggleGroupItem value="Kept"><Bookmark aria-hidden="true" />Kept {keptIds(lab.kept).length}</ToggleGroupItem>
    </ToggleGroup>
    <Find search={search} />
    <span role="status" className={lab.local ? "sr-only" : "il-warning"}>
      <span className="sr-only">{keptIds(lab.kept).length} kept. </span>{lab.local ? "Choices stay in this browser." : "Storage unavailable. Copy your choices before leaving."}
    </span>
  </div>
}

type Notes = { notes: string; edit: (text: string) => void }

function NoteField({ notes, edit }: Notes) {
  return <div>
    <Label htmlFor="next-round" className="mb-2">What should stay or change?</Label>
    <Textarea id="next-round" value={notes} onChange={event => edit(event.target.value)} aria-describedby="note-life" />
    <small id="note-life">Notes last until you leave this page.</small>
  </div>
}

function Brief({ kept, notes, edit }: Notes & { kept: Collection }) {
  const { markdown, json } = brief(kept, notes)
  return <section className="il-brief" aria-labelledby="kept-title">
    <div>
      <h2 id="kept-title">For the next round</h2>
      <p>Compare your prints below. Copy the settings and notes to start a new round.</p>
      <div className="il-copies"><CopyButton text={markdown} label="Copy brief" /><CopyButton text={json} label="Copy JSON" /></div>
      <details className="il-read"><summary>Read the brief</summary><p>{markdown}</p></details>
    </div>
    <NoteField notes={notes} edit={edit} />
  </section>
}

function Gallery({ lab, inks, search }: { lab: Lab; inks: Inks; search: Search }) {
  const ids = search.active ? search.results : visible(lab.view, lab.kept)
  if (search.active && !ids.length) return null
  if (!ids.length) return <div className="il-empty" role="status">
    <h2>Nothing kept yet</h2>
    <p>Choose a set and press Keep on any print you’d like to compare here.</p>
  </div>
  return <div className="il-grid">
    {ids.map(id => <Print key={id} id={id} inks={inks} references={search.rows[id]} searching={search.active}
      kept={lab.kept[id] !== undefined}
      value={lab.kept[id] ?? lab.settings[id] ?? studies[id].start} pick={lab.pick} adjust={lab.adjust} />)}
  </div>
}

function focusSet() {
  const filter = document.getElementById("study-sets")
  filter?.scrollIntoView()
  filter?.querySelector<HTMLElement>("[aria-checked=true]")?.focus({ preventScroll: true })
}

function NextSet({ lab }: { lab: Lab }) {
  const options: View[] = [...sets, "Kept"]
  const next = options[(options.indexOf(lab.view) + 1) % options.length]
  const choose = () => {
    lab.show(next)
    requestAnimationFrame(focusSet)
  }
  return <div className="il-next">
    <a href="#top">Back to the top</a>
    <Button onClick={choose}>{next === "Kept" ? "Review kept prints" : "Explore " + next}<ArrowRight aria-hidden="true" /></Button>
  </div>
}

export default function InteractionLab({ inks, catalogue }: { inks: Inks; catalogue: Catalogue }) {
  const search = useSearch(catalogue)
  const lab = useLab()
  const [notes, edit] = useState("")
  const review = !search.active && lab.view === "Kept" && keptIds(lab.kept).length > 0
  return <div className="il-workbench">
    <Filter lab={lab} search={search} />
    {search.active && <Matches search={search} />}
    {review && <Brief kept={lab.kept} notes={notes} edit={edit} />}
    {review && <Comparison kept={lab.kept} inks={inks} />}
    <Gallery lab={lab} inks={inks} search={search} />
    {!search.active && <NextSet lab={lab} />}
  </div>
}
