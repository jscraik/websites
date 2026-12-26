import { useLayoutEffect, useRef, useState } from "react"
import { CircleCheck, CircleX, LoaderCircle, TriangleAlert } from "lucide-react"
import { Button } from "@brainwav/brand-kit/ui/button"
import { Skeleton } from "@brainwav/brand-kit/ui/skeleton"
import { Toggle } from "@brainwav/brand-kit/ui/toggle"
import { StudyChoice } from "./StudyChoice"
import { light } from "./System"

function Contrast() {
  const [tone, set] = useState("Main")
  const [ratio, update] = useState(0)
  const ref = useRef<HTMLSpanElement>(null)
  const role = tone === "Main" ? "fg" : tone === "Quiet" ? "muted" : "action"
  useLayoutEffect(() => {
    const measure = () => {
      const css = getComputedStyle(ref.current!)
      const [high, low] = [light(css.color), light(css.backgroundColor)].sort((a,b) => b-a)
      update((high + 0.05) / (low + 0.05))
    }
    const observer = new MutationObserver(measure)
    observer.observe(document.documentElement, { attributeFilter: ["data-theme", "data-site"] })
    measure()
    return () => observer.disconnect()
  }, [role])
  return <div>
    <h3>Can you read the label?</h3>
    <StudyChoice label="Text on the page" value={tone} choose={set} items={["Main", "Quiet", "Action fill"]} />
    <span className="lab-swatch" ref={ref} style={{ color: `var(--bw-${role})` }}>Compare the installed version</span>
    <p role="status">{ratio > 0 ? `${(Math.floor(ratio * 100) / 100).toFixed(2)}:1 · ${ratio >= 4.5 ? "Meets" : "Below"} the 4.5:1 threshold for normal text.` : <Skeleton>00.00:1 · Meets the 4.5:1 threshold for normal text.</Skeleton>}</p>
    <p>Try the guide’s theme switch. An action fill can be too faint for words on a light page.</p>
  </div>
}

function Keyboard() {
  const [focus, mark] = useState("Tab through the three controls. Use Shift + Tab to go back.")
  const [hits, hit] = useState(0)
  const [targets, show] = useState(false)
  return <div>
    <h3>Where will the next press land?</h3>
    <Toggle variant="filled" pressed={targets} onPressedChange={show}>Show targets</Toggle>
    <p className="lab-focus">{focus}</p>
    <div className="lab-line" data-targets={targets} onBlur={() => mark("Tab through the three controls. Use Shift + Tab to go back.")}>
      {["First", "Second", "Third"].map((name, index) => <Button key={name} variant="outline"
        onFocus={e => mark(`${index+1} of 3 · ${name} · ${e.currentTarget.offsetWidth} × ${e.currentTarget.offsetHeight} px`)}
        onClick={() => hit(n => n+1)}>{name}</Button>)}
    </div>
    <output>{hits} presses · Aim for at least 44 × 44 px.</output>
  </div>
}

function Announcement() {
  const [large, enlarge] = useState(false)
  const [mono, simplify] = useState(false)
  const [still, reduce] = useState(false)
  const [phase, change] = useState("Passed")
  const Icon = phase === "Loading" ? LoaderCircle : phase === "Passed" ? CircleCheck : CircleX
  const label = phase === "Loading" ? "Checking locally…" : phase === "Passed" ? "Local checks passed" : "Local checks failed. Run them again."
  return <div className="lab-pair">
    <div><h3>Does the message survive?</h3>
      <p>Change the sample response. Listen with a screen reader for the updated status. The device’s reduced motion preference always wins.</p>
      <StudyChoice label="Sample response" items={["Loading", "Passed", "Failed"]} value={phase} choose={change} />
      <div className="lab-line">
        <Toggle pressed={large} onPressedChange={enlarge} variant="filled">200% text</Toggle>
        <Toggle pressed={mono} onPressedChange={simplify} variant="filled">Remove colour</Toggle>
        <Toggle pressed={still} onPressedChange={reduce} variant="filled">Reduce motion</Toggle>
      </div>
    </div>
    <div className="lab-proof lab-status" data-large={large} data-mono={mono}>
      <strong>Skills SDK · v1.2.0</strong>
      <span role="status" className="lab-line" data-state={phase}>
        <Icon aria-hidden="true" className={phase === "Loading" && !still ? "lab-spin" : ""} />{label}
      </span>
      <span className="lab-line"><TriangleAlert aria-hidden="true" />Installed build untested</span>
    </div>
  </div>
}

export default function AccessStudy() {
  return <><div className="guide-lab lab-split"><Contrast /><Keyboard /></div>
    <div className="guide-lab"><Announcement /></div></>
}
