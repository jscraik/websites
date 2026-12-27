import { Slider } from "@brainwav/brand-kit/ui/slider"
import { useEffect, useState, type ReactNode } from "react"
import { Button } from "@brainwav/brand-kit/ui/button"
import { Toggle } from "@brainwav/brand-kit/ui/toggle"
import { Options } from "./Practice"
import "./decisions.css"

function Exercise({ id, title, hint, level: Heading = "h2", children }: { id: string; level?: "h2" | "h3"; title: string; hint: string; children: ReactNode }) {
  return <div className="try-study exercise">
    <div><Heading id={id}>{title}</Heading><p>{hint}</p></div>
    <div className="try-example">{children}</div>
  </div>
}

function Wave() {
  return <svg className="study-wave" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    {Array.from({ length: 19 }, (_, i) =>
      <path key={i} d={`M0 90 Q60 ${i * 8} 104 90 T204 90 T320 90`}
        fill="none" stroke="var(--bw-blue)" strokeWidth="1.6" strokeDasharray="1 4" strokeLinecap="round" />)}
    <circle cx="160" cy="90" r="10" fill="var(--bw-ai-orange)" />
  </svg>
}

export function Composition() {
  const [split, setSplit] = useState(50)
  const [grid, setGrid] = useState(false)
  const [spiral, setSpiral] = useState(false)
  const [phone, setPhone] = useState(false)
  return <Exercise id="proportion" title="How much room does the title need?" hint="Keep the words and artwork fixed. Compare the line breaks, then check how much of the wave you can still see.">
    <Options title="Text share" values={["Equal", "Golden ratio", "Two thirds"]} value={[50,61.8,66.7].indexOf(split)} change={i => setSplit([50,61.8,66.7][i])} />
    <label className="ratio-slider">Text {split}% · Artwork {Number((100-split).toFixed(1))}%
      <Slider min={35} max={75} step={0.1} value={[split]} onValueChange={([next]) => setSplit(next)} aria-label="Text width" aria-valuetext={split + "%"} />
    </label>
    <div className="flex flex-wrap gap-2">
      <Toggle variant="filled" pressed={grid} onPressedChange={setGrid}>Grid</Toggle>
      <Toggle variant="filled" pressed={spiral} onPressedChange={setSpiral}>Golden spiral</Toggle>
      <Toggle variant="filled" pressed={phone} onPressedChange={setPhone}>Phone width</Toggle>
    </div>
    <div className="ratio-study" data-phone={phone} style={{ gridTemplateColumns: `${split}% 1fr` }}>
      <div><strong>Build with AI. Know what worked.</strong><p>See which checks passed.</p></div>
      <Wave />
      {grid && <span aria-hidden="true" />}
      {spiral && <svg viewBox="0 0 161.8 100" fill="none" stroke="var(--bw-ai-orange)" aria-hidden="true">
        <rect width="161.8" height="100" />
        <path d="M0 100 A100 100 0 0 1 100 0 A61.8 61.8 0 0 1 161.8 61.8 A38.2 38.2 0 0 1 123.6 100 A23.6 23.6 0 0 1 100 76.4 A14.6 14.6 0 0 1 114.6 61.8 A9 9 0 0 1 123.6 70.8 A5.6 5.6 0 0 1 118 76.4" />
      </svg>}
    </div>
    <small>Choose the split that keeps the title readable. The spiral is a fixed approximation for comparison.</small>
  </Exercise>
}

const treatments = [[true,true,true,true,true],[false,true,true,false,true],[false,false,false,false,false]]
export function Simplicity() {
  const [flags, set] = useState(treatments[1])
  const [decor, space, emphasis, extra, evidence] = flags
  const [message, say] = useState("")
  return <Exercise id="simplicity" title="What gets lost when you simplify?" hint="Find the version that passed local checks. Would you know whether anyone tested the installed build?">
    <Options title="Release summary" values={["Overloaded","Restrained","Oversimplified"]} value={treatments.findIndex(t => t.every((v,i) => v === flags[i]))} change={i => { set(treatments[i]); say("") }} />
    <div className="flex flex-wrap gap-2">{["Decoration","Spacing","Hierarchy","Extra actions","Evidence"].map((text,i) =>
      <Toggle key={text} variant="filled" pressed={flags[i]} onPressedChange={on => { set(flags.map((v,j) => j === i ? on : v)); say("") }}>{text}</Toggle>)}</div>
    <div className="try-sheet release-study" data-emphasis={emphasis} data-space={space}>
      {decor && <Wave />}
      <span>Sample release · Skills SDK</span>
      <strong>Local checks passed</strong>
      {evidence && <div>Version 1.2.0 · Installed build untested</div>}
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => say("Local version 1.2.0 · Installed version unknown")}>Compare versions</Button>
        {extra && <><Button variant="outline" onClick={() => say("Sample report · Local checks passed")}>View report</Button>
        <Button variant="outline" onClick={() => say("Sample release · Skills SDK 1.2.0")}>Release notes</Button></>}
      </div>
      <output>{message}</output>
    </div>
    <small>{!evidence ? "Missing evidence. The summary hides the version and the untested build." : extra || decor ? "Which action would you take first?" : "Keep the limit beside the result. Give the next action room."}</small>
  </Exercise>
}

export function Reach() {
  const [width, setWidth] = useState(2)
  const [far, setFar] = useState(0)
  const [group, setGroup] = useState(false)
  const [run, update] = useState({ hits: 0, misses: 0, start: 0, elapsed: 0, keys: false })
  const size = [24,32,44,64][width]
  const done = run.hits === 6
  function reset() { update({ hits: 0, misses: 0, start: 0, elapsed: 0, keys: false }) }
  function hit(key: boolean) {
    const now = performance.now()
    update(last => ({ ...last, hits: last.hits + 1, start: last.start || now,
      elapsed: last.start ? Math.round(now - last.start) : 0, keys: last.keys || key }))
  }
  return <Exercise id="reach" title="How easy is it to reach?" hint="Fitts’ law links target width and distance to pointing time. Hit the numbered target six times. Timing starts on the first hit.">
    <Options title="Target width" values={["24 px","32 px","44 px","64 px"]} value={width} change={i => { setWidth(i); reset() }} />
    <Options title="Travel" values={["Near","Far"]} value={far} change={i => { setFar(i); reset() }} />
    <div className="flex flex-wrap gap-2">
      <Toggle variant="filled" pressed={group} onPressedChange={on => { setGroup(on); reset() }}>Group with neighbours</Toggle>
      <Button variant="outline" onClick={reset}>Reset trial</Button>
    </div>
    <div className="reach-field" onClick={() => {
      if (run.hits && !done) update(last => ({ ...last, misses: last.misses + 1 }))
    }}>
      <div className="reach-group" data-group={group} style={{ width: size, height: size, left: run.hits % 2 ? far ? "calc(100% - 44px)" : "60%" : far ? "44px" : "40%" }}>
        <div style={{ transform: `scale(${size / 44})` }}>
          <Button type="button" variant="outline" size="icon" disabled={done}
            aria-label={done ? "Trial complete" : `Hit target ${run.hits + 1} of 6`}
            onClick={e => { e.stopPropagation(); hit(e.detail === 0) }}>{done ? "✓" : run.hits + 1}</Button>
        </div>
      </div>
    </div>
    <output>{run.hits}/6 hits · {run.misses} {run.misses === 1 ? "miss" : "misses"} · {run.elapsed} ms{done ? " · Complete" : ""}</output>
    <small>{run.keys ? "Keyboard trial. Focus follows the button, so this time cannot measure pointing." : "Local observation only. Misses count inside the field after the first hit. Changing a setting resets the trial. Keep real targets at least 44 px."}</small>
  </Exercise>
}

const states = ["Default","Hover","Pressed","Focus","Disabled","Loading","Success","Error","Selected"]
const variants = ["default","secondary","destructive","link"] as const
export function ButtonStates() {
  const [kind, choose] = useState(0)
  const [state, show] = useState(0)
  const [fail, setFail] = useState(false)
  const [busy, start] = useState(false)
  const [spinner, spin] = useState(false)
  useEffect(() => {
    if (!busy) return
    const wait = window.setTimeout(() => spin(true), 150)
    const finish = window.setTimeout(() => { start(false); spin(false); show(fail ? 7 : 6) }, 900)
    return () => { clearTimeout(wait); clearTimeout(finish) }
  }, [busy, fail])
  function select(i: number) { start(false); spin(false); show(i) }
  const action = ["Save changes","Save draft","Delete draft","View report"][kind]
  const selected = state === 8
  return <Exercise id="button-states" title="Did the press work?" hint="Choose a state to inspect it. Run a sample action to see the response. Nothing is saved or deleted.">
    <Options title="Button style" values={["Primary","Secondary","Destructive","Text"]} value={kind} change={i => { choose(i); select(0) }} />
    <Options title="Preview state" values={states} value={state} change={select} />
    <div className="try-sheet state-proof" data-preview={states[state]}>
      {selected ? <Toggle variant="filled" pressed onPressedChange={() => select(0)}>Show failed only</Toggle> :
      <Button variant={variants[kind]} disabled={state === 4} aria-disabled={state === 5} aria-busy={state === 5}
        onClick={() => { if (state !== 5) { start(true); show(5) } }}>
        {state === 5 && (!busy || spinner) && <span className="proof-spinner" aria-hidden="true" />}
        {state === 5 ? "Working…" : state === 6 ? "Done" : state === 7 ? "Try again" : action}
      </Button>}
      <output>{["Ready. Try the button.", "Hover preview. Touch needs no hover.", "Pressed preview at 97%.", "Focus preview. Use Tab to move real focus.", "Unavailable until you choose a project.", busy ? "Checking…" : "Loading preview. Choose Default to run the demo.", "Sample action complete.", "Sample action failed. Switch off failure and retry.", "Selected is a persistent toggle. Press to clear."][state]}</output>
    </div>
    <div><Toggle variant="filled" disabled={busy} pressed={fail} onPressedChange={setFail}>Simulate failure</Toggle></div>
    <small>Reserve space for the response. Keep the reason for a disabled action and the way to retry visible.</small>
  </Exercise>
}

const routes: Record<string,string[]>[] = [
  { Home: ["Guides","Account"], Guides: ["Installation","Quick start"], Account: ["Profile"], Installation: [], Profile: [] },
  { Home: ["Introduction"], Introduction: ["Installation"], Installation: ["Quick start"] },
  { Home: ["Quick start","Installation","Account"], Installation: ["Quick start","Account"], Account: ["Installation","Quick start"] },
]
export function Journey() {
  const [mode, choose] = useState(0)
  const [path, trace] = useState(["Home"])
  const [stack, visit] = useState(["Home"])
  const page = stack[stack.length - 1]
  const options = routes[mode][page] ?? []
  function reset() { trace(["Home"]); visit(["Home"]) }
  function move(next: string, back = false) {
    visit(back ? stack.slice(0,-1) : [...stack,next])
    trace([...path,next])
  }
  return <Exercise level="h3" id="journey" title="Find the quick start" hint="Illustrative help centre. Try three ways to organise the same task. Take a wrong turn and find your way back.">
    <Options title="Website structure" values={["Hierarchy","Sequence","Connected pages"]} value={mode} change={i => { choose(i); reset() }} />
    <div className="try-sheet route-proof">
      <strong>{page}</strong>
      <p role="status">{page === "Quick start" ? "You found the quick start. Compare the route with another structure." : options.length ? "Where would you go next?" : "No quick start here. Go back and try another page."}</p>
      <div className="flex flex-wrap gap-2">
        {options.map(next => <Button key={next} variant="outline" onClick={() => move(next)}>{next}</Button>)}
        {stack.length > 1 && <Button variant="link" onClick={() => move(stack[stack.length - 2],true)}>Back</Button>}
      </div>
    </div>
    <output>{path.length-1} {path.length === 2 ? "step" : "steps"} · {path.join(" → ")}</output>
    <div><Button variant="secondary" onClick={reset}>Start again</Button></div>
    <small>Changing structure starts a new route. Notice which labels made you hesitate, even on a short path.</small>
  </Exercise>
}
