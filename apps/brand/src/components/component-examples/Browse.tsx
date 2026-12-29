import { useState } from "react"
import { ArrowDownIcon, ArrowUpIcon, ArrowUpDownIcon, BookmarkIcon, ChevronLeftIcon, ChevronRightIcon,
  FolderIcon, InboxIcon, LayoutGridIcon, PanelLeftIcon } from "lucide-react"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@brainwav/brand-kit/ui/accordion"
import { Button } from "@brainwav/brand-kit/ui/button"
import { Input } from "@brainwav/brand-kit/ui/input"
import { Toggle } from "@brainwav/brand-kit/ui/toggle"
import { ToggleGroup, ToggleGroupItem } from "@brainwav/brand-kit/ui/toggle-group"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@brainwav/brand-kit/ui/table"
import { flip, proofs, sortedBy, team, type SortKey } from "./model"

export function Switch({ label, options, pick, value }: {
  label: string, options: string[], value: string, pick: (name: string) => void
}) {
  return <ToggleGroup type="single" aria-label={label} value={value} variant="filled" className="flex-wrap" spacing={1}
    onValueChange={name => { if (name) pick(name) }}>
    {options.map(name => <ToggleGroupItem key={name} value={name}>{name}</ToggleGroupItem>)}
  </ToggleGroup>
}

const desks = [
  { name: "Tide", icon: FolderIcon, files: ["Blue edition", "Stock list"] },
  { name: "Orbit", icon: LayoutGridIcon, files: ["Cover", "Two proofs", "Notes"] },
  { name: "Relay", icon: InboxIcon, files: ["Reply to Kit", "Order cards"] },
]

export function Sidebar() {
  const [slim, hide] = useState(false)
  const [desk, pick] = useState(desks[0])
  return <div className="demo-sidebar" data-slim={slim}>
    <div><Toggle variant="filled" aria-label="Compact sidebar" pressed={slim} onPressedChange={hide}><PanelLeftIcon /></Toggle>
      <ToggleGroup type="single" orientation="vertical" variant="filled" className="flex-col" spacing={1}
        value={desk.name} onValueChange={v => pick(desks.find(d => d.name === v) ?? desk)} aria-label="Studio project">
        {desks.map(({ name, icon: Icon }) => <ToggleGroupItem value={name} key={name} aria-label={name} className="w-full">
          <Icon />{!slim && name}</ToggleGroupItem>)}
      </ToggleGroup>
    </div>
    <div className="demo-list" key={desk.name}><strong>{desk.name}</strong>
      {desk.files.map(file => <span key={file}>{file}</span>)}</div>
  </div>
}

export function Layouts() {
  const [layout, mode] = useState("List")
  const [page, jump] = useState(0)
  return <div className="demo-stack">
    <Switch label="Proof layout" options={["List", "Board", "Timeline"]} value={layout} pick={mode} />
    <div className="demo-proofs" data-layout={layout} key={layout + page}>
      {proofs.slice(page * 3, page * 3 + 3).map(p => <div key={p.name} data-ink={p.colour}>
        <i aria-hidden="true" /><strong>{p.name}</strong><span>{layout === "Timeline" ? p.day : p.status}</span>
      </div>)}
    </div>
    <div className="demo-line spread"><Button size="icon" variant="outline" disabled={!page} aria-label="Previous page" onClick={() => jump(0)}><ChevronLeftIcon /></Button>
      <span role="status">Page {page + 1} of 2</span>
      <Button size="icon" variant="outline" disabled={!!page} aria-label="Next page" onClick={() => jump(1)}><ChevronRightIcon /></Button></div>
  </div>
}

const columns = [["name", "Name"], ["status", "Status"], ["minutes", "Updated"]] as const

function Sort({ active, reverse, pick }: { active: SortKey, reverse: boolean, pick: (key: SortKey) => void }) {
  const order = reverse ? "descending" : "ascending"
  const Arrow = reverse ? ArrowDownIcon : ArrowUpIcon
  return <TableHeader><TableRow>
    {columns.map(([key, label]) => <TableHead scope="col" key={key} aria-sort={key === active ? order : undefined}>
      <Button variant="link" onClick={() => pick(key)}>{label}{key === active ? <Arrow /> : <ArrowUpDownIcon />}</Button>
    </TableHead>)}
  </TableRow></TableHeader>
}

export function Team() {
  const [key, set] = useState<SortKey>("minutes")
  const [reverse, invert] = useState(false)
  const pick = (next: SortKey) => { invert(next === key && !reverse); set(next) }
  return <div className="demo-team"><Table label="Studio team">
    <Sort active={key} reverse={reverse} pick={pick} />
    <TableBody>{sortedBy(key, reverse).map(member => <TableRow key={member.name}>
      <TableHead scope="row">{member.name}</TableHead><TableCell>{member.status}</TableCell>
      <TableCell>{member.minutes} min ago</TableCell>
    </TableRow>)}</TableBody>
  </Table></div>
}

function Tags() {
  const [tags, set] = useState(["Cover"])
  const [name, type] = useState("")
  const label = name.trim()
  return <form className="demo-stack" onSubmit={e => { e.preventDefault(); if (label && !tags.includes(label)) { set([...tags, label]); type("") } }}>
    <div className="demo-line">{tags.map(tag => <Button type="button" variant="outline" key={tag} aria-label={"Remove " + tag}
      onClick={() => set(tags.filter(t => t !== tag))}>{tag} ×</Button>)}</div>
    <div className="demo-line"><Input value={name} maxLength={20} aria-label="Tag name" placeholder="New tag" onChange={e => type(e.target.value)} />
      <Button variant="outline" disabled={!label || tags.includes(label)}>Add tag</Button></div>
  </form>
}

export function Reviewers() {
  const [chosen, set] = useState([team[1].name])
  return <div className="demo-stack">
    <ToggleGroup type="multiple" variant="filled" aria-label="Reviewers" spacing={1} className="flex-wrap" value={chosen} onValueChange={set}>
      {team.map((member, i) => <ToggleGroupItem value={member.name} key={member.name} aria-label={member.name}>
        <span className="demo-avatar" data-member={i} data-selected={chosen.includes(member.name)}>{member.name.split(" ").map(part => part[0]).join("")}</span>
      </ToggleGroupItem>)}
    </ToggleGroup>
    <span role="status">{chosen.length ? chosen.join(", ") : "No reviewers selected"}</span>
    <Tags />
  </div>
}

const stops = [
  { name: "Dundee", place: "Bindery", day: "08 May" },
  { name: "Glasgow", place: "Type workshop", day: "10 May" },
  { name: "Edinburgh", place: "Print fair", day: "12 May" },
]

function TourStops({ list, saved, toggle }: {
  list: typeof stops, saved: string[], toggle: (names: string[]) => void
}) {
  return <div className="demo-list">
    {list.map(({ name, place, day }) => <div className="demo-line spread" key={name}>
      <span><strong>{name}</strong><small>{day} · {place}</small></span>
      <Toggle variant="filled" aria-label={"Save " + name} pressed={saved.includes(name)}
        onPressedChange={() => toggle(flip(saved, name))}><BookmarkIcon /></Toggle>
    </div>)}
    {!list.length && <span role="status">No stops here. Try All stops or clear the search.</span>}
  </div>
}

export function Tour() {
  const [query, search] = useState("")
  const [tab, pick] = useState("All stops")
  const [saved, toggle] = useState(["Dundee"])
  const list = stops.filter(({ name, place }) => (tab === "All stops" || saved.includes(name))
    && (name + " " + place).toLowerCase().includes(query.trim().toLowerCase()))
  return <div className="demo-stack">
    <Switch label="Print tour" options={["All stops", "Saved"]} value={tab} pick={pick} />
    <Input type="search" aria-label="Find a tour stop" placeholder="City or event" value={query} onChange={e => search(e.target.value)} />
    <TourStops list={list} saved={saved} toggle={toggle} />
  </div>
}

const steps = [
  ["Which proof goes to print?", "Match the job number on the proof with the number on the order."],
  ["What about the edges?", "Extend the image to the bleed line specified by the printer. Keep the words inside the trim."],
  ["What do I send?", "Send the agreed print file with its size, paper choice and quantity."],
]

export function Questions() {
  return <Accordion type="single" collapsible defaultValue={steps[0][0]}>
    {steps.map(([title, text]) => <AccordionItem key={title} value={title}>
      <AccordionTrigger>{title}</AccordionTrigger>
      <AccordionContent>{text}</AccordionContent>
    </AccordionItem>)}
  </Accordion>
}
