import { useState, type ReactNode } from "react"
import { StudyChoice } from "./StudyChoice"
import { Button } from "@brainwav/brand-kit/ui/button"
import { evidence } from "./release-evidence"

const views = {
  Whole: ["What passed?", "The orange question catches the eye first. The ring holds two different answers."],
  Local: ["Local checks passed.", "The filled circles group the source and its result. That result belongs to the local copy of v1.2.0."],
  Installed: ["The installed build is untested.", "The open circles keep the missing check visible. Compare the installed version with the one you tested."],
}

function Trace({ step, move }: { step: number; move: (next: number) => void }) {
  return <div className="art-trace">
    <Button variant="outline" onClick={() => move(step === evidence.length-1 ? -1 : step+1)}>
      {step < 0 ? "Trace the evidence" : step === evidence.length-1 ? "Show all" : "Next step"}
    </Button>
    {step >= 0 && <Button variant="outline" onClick={() => move(step-1)}>{step ? "Previous" : "Show all"}</Button>}
  </div>
}

export default function ArtStudy({ children }: { children: ReactNode }) {
  const [step, move] = useState(-1)
  const [view, choose] = useState<keyof typeof views>("Whole")
  const [study, compare] = useState("02 · Network")
  const dense = study === "02 · Network"
  const [title, detail] = views[view]
  const current = dense && step >= 0 ? evidence[step] : null
  return <div className="art-study">
    <div className="art-print" data-view={view} data-network={dense} data-stop={current?.id}>{children}</div>
    <div className="art-controls">
      <StudyChoice label="Compare studies" items={["01 · Print", "02 · Network"]} value={study} choose={compare} />
      <StudyChoice label="Look closer" items={Object.keys(views)} value={view} choose={next => { move(-1); choose(next as keyof typeof views) }} />
      {dense && <Trace step={step} move={next => { choose("Whole"); move(next) }} />}
      <div role="status" aria-atomic="true">{current ? <>
        <p className="art-note">{step+1} / {evidence.length} · {current.kind}</p>
        <h2>{current.label.replaceAll("|", " ")}</h2><p>{current.detail}</p>
      </> : <><h2>{title}</h2><p>{detail}</p>
        <p className="art-reading">{dense ? "The solid path follows the local run. The dashed path shows the checks still needed. Both inform the next step." : "Read the circles by position. Which result can you find faster without the lines?"}</p></>}
      </div>
      <p className="art-note">Sample release · Skills SDK v1.2.0<br />Local checks passed. Installed build untested.<br />The small dots form the print. Their size and number carry no data.</p>
    </div>
  </div>
}
