import { useState, type ReactNode } from "react"
import { ArrowRight, CircleCheck, CircleDashed } from "lucide-react"
import { Button } from "@brainwav/brand-kit/ui/button"
import { Toggle } from "@brainwav/brand-kit/ui/toggle"
import { StudyChoice } from "./StudyChoice"
import { StudySettings } from "./StudySettings"
import { emphasisRecord, inks, message, placements, type Placement } from "./colour-emphasis"
import { release } from "./release-evidence"
import "./colour-emphasis.css"

type PrintProps = { children: ReactNode; placement: Placement; grey: boolean }

function printStyle(ink: ReturnType<typeof inks>) {
  return { "--print-ground": `var(${ink.Artwork})`, color: `var(${ink.Lines})` }
}

function Release({ placement, grey, children }: PrintProps) {
  const [open, show] = useState(false)
  const ink = inks(placement)
  return <div className="emphasis-release" data-grey={grey}>
    <div className="emphasis-picture" style={printStyle(ink)}>{children}</div>
    <div className="emphasis-copy">
      <span>Sample release</span><h3 style={{ color: `var(${ink.Heading})` }}>{message.title}</h3>
      <p><CircleCheck aria-hidden="true" />{message.local}</p>
      <p><CircleDashed aria-hidden="true" />{message.installed}</p>
      <Button variant={ink.Button} aria-expanded={open} aria-controls="compare-versions"
        onClick={() => show(!open)}>{message.action}<ArrowRight aria-hidden="true" /></Button>
    </div>
    <Next open={open} />
  </div>
}

function Next({ open }: { open: boolean }) {
  return <div id="compare-versions" data-open={open}>
    <strong>{message.action}</strong>
    <p>Read the version on the installed copy and compare it with {release.version}.</p>
    <p>{release.instruction}</p>
  </div>
}

export default function ColourEmphasis({ children }: { children: ReactNode }) {
  const [placement, set] = useState<Placement>("Action")
  const [grey, change] = useState(false)
  return <div className="emphasis">
    <div className="emphasis-controls">
      <StudyChoice label="Put orange on" items={[...placements]} value={placement} choose={next => set(next as Placement)} />
      <Toggle variant="filled" aria-label="Greyscale release" pressed={grey} onPressedChange={change}>Greyscale</Toggle>
    </div>
    <Release placement={placement} grey={grey}>{children}</Release>
    <StudySettings title="Why use orange here?" fields={emphasisRecord(placement, grey)} />
  </div>
}
