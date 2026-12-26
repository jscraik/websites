import { useEffect, useRef, useState } from "react"
import { Checkbox } from "@brainwav/brand-kit/ui/checkbox"
import { Input } from "@brainwav/brand-kit/ui/input"
import { Label } from "@brainwav/brand-kit/ui/label"
import { Separator } from "@brainwav/brand-kit/ui/separator"
import { Textarea } from "@brainwav/brand-kit/ui/textarea"
import { Toggle } from "@brainwav/brand-kit/ui/toggle"

const surfaces = [["Page", "--bw-bg"], ["Raised", "--bw-surface"], ["Sunken", "--bw-surface-2"]]
const inks = [["Headings and text", "--bw-fg"], ["Quiet text", "--bw-muted"], ["Accent", "--bw-accent-text"], ["Focus and links", "--bw-focus"], ["Passed", "--bw-ok"], ["Failed", "--bw-bad"], ["Warning", "--bw-warn"]]

// The browser may answer in rgb() or another colour space, so paint one pixel and read it back.
function channels(colour: string) {
  const canvas = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!
  canvas.fillStyle = colour
  canvas.fillRect(0, 0, 1, 1)
  return Array.from(canvas.getImageData(0, 0, 1, 1).data).slice(0, 3)
}
export const light = (colour: string) =>
  channels(colour).map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0)

// Measured from what is on screen, so a changed token changes the number.
function Sample({ ink, surface, theme }: { ink: string; surface: string; theme: number }) {
  const ref = useRef<HTMLTableCellElement>(null)
  const [ratio, setRatio] = useState<number>()
  useEffect(() => {
    const style = getComputedStyle(ref.current!)
    const [high, low] = [light(style.color), light(style.backgroundColor)].sort((a, b) => b - a)
    setRatio((high + 0.05) / (low + 0.05))
  }, [theme])
  return (
    <td ref={ref} style={{ color: `var(${ink})`, background: `var(${surface})` }} className="p-3 text-sm">
      Check a skill before you run it.
      <span className="block font-mono text-label">{ratio ? `${ratio.toFixed(1)}:1${ratio < 4.5 ? " ✕ too faint" : ""}` : "…"}</span>
    </td>
  )
}

function Part({ title, children }: { title: string; children: React.ReactNode }) {
  return <div className="grid content-start gap-3 border-t border-border px-6 md:px-12 py-10"><h3>{title}</h3>{children}</div>
}

export default function ColourTable() {
  const [theme, setTheme] = useState(0)
  useEffect(() => {
    const watcher = new MutationObserver(() => setTimeout(() => setTheme((n) => n + 1), 100))
    watcher.observe(document.documentElement, { attributeFilter: ["data-theme"] })
    return () => watcher.disconnect()
  }, [])

  return (
      <div className="overflow-x-auto px-6 md:px-12 py-10" tabIndex={0} role="region" aria-label="Text colours on each surface">
        <table className="w-full border-collapse">
          <thead><tr><th scope="col" className="text-left">Job</th>{surfaces.map(([name]) => <th scope="col" key={name} className="text-left">{name}</th>)}</tr></thead>
          <tbody>
            {inks.map(([name, ink]) => (
              <tr key={name}><th scope="row" className="pr-3 text-left text-sm font-normal">{name}</th>{surfaces.map(([label, surface]) => <Sample key={label} ink={ink} surface={surface} theme={theme} />)}</tr>
            ))}
          </tbody>
        </table>
      </div>
  )
}

// A label sits close to its own box, and further from the next one.
function Pair({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-2 not-first-of-type:mt-3">{children}</div>
}

// Shown with the other components.
export function Fields() {
  return (
      <div className="grid md:grid-cols-2">
        <Part title="Text field">
          <Pair>
            <Label htmlFor="sys-name">Project name</Label>
            <Input id="sys-name" defaultValue="Skills SDK by brAInwav" />
          </Pair>
          <Pair>
            <Label htmlFor="sys-bad">Email</Label>
            <Input id="sys-bad" defaultValue="name@" aria-invalid aria-describedby="sys-bad-note" />
            <p id="sys-bad-note" className="m-0 text-sm text-destructive">Enter an email like name@example.com.</p>
          </Pair>
          <Pair>
            <Label htmlFor="sys-off">Release channel</Label>
            <Input id="sys-off" defaultValue="Not available yet" disabled />
          </Pair>
        </Part>
        <Part title="Long text field">
          <Pair>
            <Label htmlFor="sys-note">What should we check?</Label>
            <Textarea id="sys-note" placeholder="The installed copy on a second machine" />
          </Pair>
          <Pair>
            <Label htmlFor="sys-long">Release notes</Label>
            <Textarea id="sys-long" disabled defaultValue="Not available yet" />
          </Pair>
        </Part>
        <Part title="Checkbox">
          {[["Run local checks", { defaultChecked: true }], ["Test the installed build", {}], ["Publish (not available)", { disabled: true }]].map(([text, props], i) => (
            <Label key={i} className="flex min-h-11 items-center"><Checkbox {...(props as object)} />{text as string}</Label>
          ))}
        </Part>
        <Part title="Toggle and separator">
          <div className="flex gap-2"><Toggle variant="outline">Show failed only</Toggle><Toggle variant="outline" disabled>Compare versions</Toggle></div>
          <Separator />
          <p className="note">A separator is a line, not a shadow.</p>
        </Part>
      </div>
  )
}
