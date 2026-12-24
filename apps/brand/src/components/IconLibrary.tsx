import { useEffect, useRef, useState } from "react"
import { ArrowRight, ArrowLeft, Copy, Download, FileText, FolderOpen, CircleCheck, TriangleAlert,
  Sun, Moon, Mail, MessageSquare, Terminal, GitBranch, type LucideIcon } from "lucide-react"
import { Input } from "@brainwav/brand-kit/ui/input"
import { Label } from "@brainwav/brand-kit/ui/label"
import { Button } from "@brainwav/brand-kit/ui/button"
import { CopyButton } from "@brainwav/brand-kit/ui/copy-button"

type Entry = [string, LucideIcon, string, number]
const catalogue: Record<string, Entry[]> = {
  Navigation: [["ArrowRight", ArrowRight, "Next chapter", 18], ["ArrowLeft", ArrowLeft, "Previous chapter", 18]],
  Actions: [["Copy", Copy, "Copy version", 16], ["Download", Download, "Download report", 16]],
  Files: [["FileText", FileText, "Release notes", 24], ["FolderOpen", FolderOpen, "Open folder", 16]],
  Status: [["CircleCheck", CircleCheck, "Local checks passed", 24], ["TriangleAlert", TriangleAlert, "Installed build untested", 24]],
  Settings: [["Sun", Sun, "Light mode", 16], ["Moon", Moon, "Dark mode", 16]],
  Communication: [["Mail", Mail, "Email the team", 18], ["MessageSquare", MessageSquare, "Read comments", 18]],
  Development: [["Terminal", Terminal, "Run checks", 16], ["GitBranch", GitBranch, "Current branch", 24]],
}

function IconProof({ entry: [name, Icon, label, size] }: { entry: Entry }) {
  const code = `import { ${name} } from "lucide-react"\n\n<span><${name} size={${size}} absoluteStrokeWidth aria-hidden="true" /> ${label}</span>`
  return <div className="lab-proof">
    <div className="lab-line"><Icon size={size} absoluteStrokeWidth aria-hidden="true" />{label}</div>
    <strong>{name} · {size} px {size === 16 ? "in a button" : size === 18 ? "in a link" : "in a row"}</strong>
    <p>The visible words supply the accessible name. Hide the matching icon from screen readers.</p>
    <pre><code>{code}</code></pre>
    <div><CopyButton key={name} label="Copy JSX" text={code} /></div>
  </div>
}

export default function IconLibrary() {
  const [query, search] = useState("")
  const field = useRef<HTMLInputElement>(null)
  useEffect(() => { search(field.current?.value ?? "") }, [])
  const [selected, select] = useState(catalogue.Actions[0])
  const entries = Object.entries(catalogue).flatMap(([group, icons]) => icons.map(icon => ({ group, icon })))
  const matches = entries.filter(({ group, icon: [name,, label] }) =>
    [group, name, label].join(" ").toLowerCase().includes(query.trim().toLowerCase()))
  const active = matches.find(item => item.icon === selected) ?? matches[0]
  return <div className="guide-lab lab-split">
    <div><h3 id="icon-library">Find a Lucide icon</h3>
      <Label htmlFor="icon-filter">Search by task, icon or family</Label>
      <Input ref={field} type="search" id="icon-filter" placeholder="Try “files” or “copy”" onChange={e => search(e.target.value)} />
      <p role="status">{active ? `${matches.length} ${matches.length === 1 ? "icon" : "icons"} · ${active.icon[0]} selected` : "No matches. Try a shorter word or clear the search."}</p>
      {active && <IconProof entry={active.icon} />}
    </div>
    <div>{Object.keys(catalogue).map(group => <IconGroup key={group} group={group} selected={active?.icon}
      entries={matches.filter(item => item.group === group).map(item => item.icon)} select={select} />)}</div>
  </div>
}

function IconGroup({ group, entries, selected, select }: {
  group: string; entries: Entry[]; selected?: Entry; select: (entry: Entry) => void
}) {
  if (!entries.length) return null
  return <div className="lab-choice"><strong>{group}</strong><div className="lab-line">
    {entries.map(entry => {
      const [name, Icon] = entry
      return <Button key={name} variant={entry === selected ? "secondary" : "outline"}
        aria-pressed={entry === selected} onClick={() => select(entry)}><Icon aria-hidden="true" />{name}</Button>
    })}
  </div></div>
}
