import { useState } from "react"
import { CircleCheck, TriangleAlert, CircleX } from "lucide-react"
import { Button } from "@brainwav/brand-kit/ui/button"
import { Toggle } from "@brainwav/brand-kit/ui/toggle"
import { StudyChoice } from "./StudyChoice"

const versions = ["1.2.0", "1.1.0", "1.0.0"]
const reasons: Record<string, string> = {
  Row: "Scan the name, version and checks on one line where space allows.",
  Card: "Keep one decision together with its evidence.",
  Collection: "Compare releases. Select a version to keep it when you change layout.",
  Expanded: "Read the full handover without losing the version or the warning.",
}

function Evidence({ version, long, expanded }: { version: string; long: boolean; expanded: boolean }) {
  const passed = version !== "1.1.0"
  return <>
    <div><strong>{long ? "Skills SDK by brAInwav · review-accessibility-before-publishing-a-release" : "Skills SDK"}</strong>
      <code className="lab-version">v{version}</code></div>
    <div>
      {passed ? <span className="lab-line"><CircleCheck aria-hidden="true" />Local checks passed</span>
        : <span className="lab-line"><CircleX aria-hidden="true" />Local checks failed</span>}
      <span className="lab-line"><TriangleAlert aria-hidden="true" />Installed build untested</span>
    </div>
    {expanded && <p>{passed ? "Compare the installed version with the one you tested." : "Fix the failed local check before testing the installed build."}</p>}
  </>
}

type Preview = { layout: string; version: string; select: (version: string) => void; long: boolean }

function Releases({ layout, version, select, long }: Preview) {
  const collection = layout === "Collection"
  return <div className="lab-releases" data-layout={layout}>
    {(collection ? versions : [version]).map(item =>
      <div key={item} className="lab-release" data-picked={collection && item === version}>
        <Evidence version={item} long={long} expanded={layout === "Expanded"} />
        {collection ? <Button variant="outline" aria-pressed={item === version} onClick={() => select(item)}>
          {item === version ? "Selected" : "Select"} v{item}</Button>
          : <details><summary>Check details</summary>Sample run · v{item} · Local environment only</details>}
      </div>)}
  </div>
}

const messages: Record<string, string> = {
  Loading: "Loading release checks…",
  Empty: "No releases to show. Add a sample release to see its checks.",
  Error: "Couldn’t load the checks. Your selected version is still here.",
  Unavailable: "Checks are offline while the sample service is paused.",
}
const fixes: Record<string, string> = { Loading: "Finish loading", Empty: "Add sample", Error: "Try again", Unavailable: "Resume service" }

function Response({ phase, set, children }: { phase: string; set: (phase: string) => void; children: React.ReactNode }) {
  return <div className="lab-response">
    <p role="status">{messages[phase] ?? "Release data loaded."}</p>
    <div><Button variant="outline" onClick={() => set(phase === "Success" ? "Loading" : "Success")}>
      {fixes[phase] ?? "Reload sample"}</Button></div>
    {phase === "Unavailable" && <div><Button disabled variant="outline">Check release</Button></div>}
    {(phase === "Success" || phase === "Loading") && <div className="lab-stack">
      <div style={{ visibility: phase === "Loading" ? "hidden" : "visible" }}>{children}</div>
      {phase === "Loading" && <div className="lab-placeholder" aria-hidden="true"><i /><i /><i /></div>}
    </div>}
  </div>
}

export default function ResultStudy() {
  const [layout, change] = useState("Row")
  const [version, select] = useState(versions[0])
  const [phase, set] = useState("Success")
  const [width, resize] = useState("Full width")
  const [long, extend] = useState(false)
  const [gaps, show] = useState(false)
  return <div className="guide-lab">
    <h3 id="result-study">One result, four layouts</h3>
    <p>Sample data only. Pick a version in Collection, then switch layouts. Can you still tell what needs testing?</p>
    <div className="lab-tools">
      <StudyChoice label="Presentation" items={Object.keys(reasons)} value={layout} choose={change} />
      <StudyChoice label="Frame" items={["Full width", "Mobile · 375 px"]} value={width} choose={resize} />
    </div>
    <div className="lab-line"><Toggle variant="filled" pressed={long} onPressedChange={extend}>Long name</Toggle>
      <Toggle variant="filled" pressed={gaps} onPressedChange={show}>Show spacing</Toggle></div>
    <p>{reasons[layout]} {gaps && "Shading marks 16 px padding and gaps."}</p>
    <div id="release-states"><StudyChoice label="Response" items={["Success", ...Object.keys(messages)]} value={phase} choose={set} /></div>
    <div className="lab-frame" data-mobile={width !== "Full width"} data-gaps={gaps}>
      <code>Sample release · v{version}</code>
      <Response phase={phase} set={set}><Releases {...{ layout, version, select, long }} /></Response>
    </div>
  </div>
}
