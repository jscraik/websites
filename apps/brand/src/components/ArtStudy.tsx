import { useRef, useState, type ReactNode } from "react"
import { StudyChoice } from "./StudyChoice"
import { Button } from "@brainwav/brand-kit/ui/button"
import { Choice } from "@brainwav/brand-kit/ui/choice"
import { Checkbox } from "@brainwav/brand-kit/ui/checkbox"
import { ArrowRight } from "lucide-react"
import { release, trace, traceAction } from "./release-evidence"

const views = {
  Whole: ["Which copy passed?", "Start at the version number. Follow the local source on the left and the installed build on the right."],
  Local: ["Local checks passed.", "The filled circles group the source and its result. The developer checked the local copy of v1.2.0."],
  Installed: ["The installed build is untested.", "The open circles mark the gap in the evidence. We still need the installed version and a test of that copy."],
}
type View = keyof typeof views
type Steps = { step: number; move: (step: number) => void }

function Trace({ step, move }: Steps) {
  const first = useRef<HTMLButtonElement>(null)
  const end = step === trace.length - 1
  const previous = () => { move(step - 1); if (step === 1) first.current?.focus() }
  return <div className="art-trace">
    <Button ref={first} onClick={() => move(end ? -1 : step + 1)}>
      {traceAction(step)} <ArrowRight aria-hidden="true" />
    </Button>
    {step >= 0 && <div>
      <Button variant="link" disabled={!step} onClick={previous}>Previous</Button>
      {!end && <Button variant="link" onClick={() => { move(-1); first.current?.focus() }}>Show all</Button>}
    </div>}
  </div>
}

function Results({ dense }: { dense: boolean }) {
  return <figcaption className="art-key">
    <span className="art-note">Sample release · {release.name}</span>
    <div data-linked={dense}>
      <p>{release.local} on {release.version}.</p>
      <p>{release.installed}. Version unknown.</p>
    </div>
  </figcaption>
}

function Step({ step }: { step: number }) {
  const { node, name, restart } = trace[step]
  return <>
    <p className="art-note">{step + 1} / {trace.length} · {name}<span> · {restart ? "Return to release" : node.kind}</span></p>
    <h2>{restart ? "Back to " + release.version : node.label.replaceAll("|", " ")}</h2>
    <p>{restart ? "Now follow the dashed line from the release to the installed copy." : node.detail}</p>
  </>
}

function Reading({ view, dense, step }: { view: View; dense: boolean; step: number }) {
  const [title, detail] = views[view]
  return <div className="art-reading" role="status" aria-atomic="true">
    {step >= 0 ? <Step step={step} /> : <>
      <h2>{title}</h2><p>{detail}</p>
      <p>{dense ? "The solid line shows what passed. The dashed line shows what still needs a check."
        : "Can you still find both results when the lines disappear?"}</p>
    </>}
  </div>
}

function usePrint() {
  const [step, move] = useState(-1)
  const [view, choose] = useState<View>("Whole")
  const [study, compare] = useState("02 · Network")
  const [centre, show] = useState(true)
  return {
    step, view, study, centre, show, dense: study === "02 · Network",
    switchStudy: (next: string) => { move(-1); compare(next) },
    crop: (next: string) => { move(-1); choose(next as View) },
    move: (next: number) => { choose("Whole"); move(next) },
  }
}

function Options({ state }: { state: ReturnType<typeof usePrint> }) {
  return <div className="art-tools">
    <div className="art-mode">
      <StudyChoice label="Compare studies" items={["01 · Print", "02 · Network"]} value={state.study} choose={state.switchStudy} />
      <Choice control={<Checkbox checked={state.centre && state.view === "Whole"} disabled={state.view !== "Whole"}
        onCheckedChange={next => state.show(next === true)} />}>Centre text</Choice>
    </div>
    <StudyChoice label="Look closer" items={Object.keys(views)} value={state.view} choose={state.crop} />
  </div>
}

function Guide({ state }: { state: ReturnType<typeof usePrint> }) {
  return <div className="art-controls">
    {state.dense && <Trace step={state.step} move={state.move} />}
    <Reading view={state.view} dense={state.dense} step={state.step} />
    <p className="art-note">The small dots{state.dense && " and fine lines"} add texture. Their size and number carry no data.</p>
  </div>
}

// Attach once on entry. Advancing a step must leave the buttons in place.
function alignTrace(print: HTMLDivElement | null) {
  print?.scrollIntoView({ block: "nearest" })
}

export default function ArtStudy({ children }: { children: ReactNode }) {
  const state = usePrint()
  return <div className="art-study">
    <Options state={state} />
    <figure id="release-print" className="art-figure">
      {/* Send the phone key before the large drawing so it cannot push the diagram down. */}
      <Results dense={state.dense} />
      <div ref={state.step >= 0 ? alignTrace : null} className="art-print" data-view={state.view} data-network={state.dense}
        data-centre={state.centre} data-stop={trace[state.step]?.node.id}>{children}</div>
    </figure>
    <Guide state={state} />
  </div>
}
