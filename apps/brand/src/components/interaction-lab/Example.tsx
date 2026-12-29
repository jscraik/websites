import { lazy, Suspense, useEffect, useRef, useState } from "react"
import { Button } from "@brainwav/brand-kit/ui/button"
import { Slider } from "@brainwav/brand-kit/ui/slider"
import { Toggle } from "@brainwav/brand-kit/ui/toggle"
import { ToggleGroup, ToggleGroupItem } from "@brainwav/brand-kit/ui/toggle-group"
import { playOnce } from "../study-playback"
import type { Inks } from "./paper"
import { examples, type ExampleId } from "./examples"
import { usePrint } from "./use-print"

const Timing = lazy(() => import("./HandoverTiming"))

function CompareTiming({ inks }: { inks: Inks }) {
  const [open, show] = useState(false)
  return <details className="il-read" onToggle={event => show(event.currentTarget.open)}>
    <summary>Compare easing with Motion</summary>
    {open && <Suspense fallback={<span role="status">Loading the comparison…</span>}>
      <Timing inks={inks} />
    </Suspense>}
  </details>
}

type Control = { id: ExampleId; value: number; change: (next: number) => void }

// Only spatial changes travel. A decision, a scrub and a reduced-motion change are immediate.
function usePosition(id: ExampleId, value: number) {
  const [position, set] = useState(value)
  const current = useRef(value)
  const moves = id === "inbox" || id === "crop" || id === "handover"
  useEffect(() => {
    if (!moves || current.current === value) return
    const from = current.current
    const show = (n: number) => { current.current = n; set(n) }
    const end = () => show(value)
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return end()
    const frame = (ms: number) => show(from + (value - from) * (.5 - .5 * Math.cos(ms * Math.PI / 220)))
    return playOnce(220, frame, end)
  }, [moves, value])
  return moves ? position : value
}

function Picture({ id, value, inks }: Omit<Control, "change"> & { inks: Inks }) {
  const at = usePosition(id, value)
  const { sheet, failed } = usePrint(id, inks, at)
  const { title, steps } = examples[id]
  return <div className="il-print il-proof">
    <canvas width="3" height="2" ref={sheet} role="img" aria-label={title + " · " + steps[value][0]} />
    {failed && <p role="status">This browser couldn’t draw the proof. Read the result below.</p>}
  </div>
}

function Clock({ value, change }: Control) {
  const times = examples.trace.steps
  return <div className="il-clock">
    <span>{times[value][0]} / 8 s</span>
    <Slider aria-label="Elapsed time" aria-valuetext={value + " of 8 seconds"}
      value={[value]} min={0} max={8} step={1} onValueChange={([n]) => change(n)} />
  </div>
}

function Contents({ value, change }: Control) {
  return <div className="il-actions" role="group" aria-label="Include with the cover">
    <Toggle variant="filled" pressed={Boolean(value & 1)} onPressedChange={() => change(value ^ 1)}>Crop note</Toggle>
    <Toggle variant="filled" pressed={Boolean(value & 2)} onPressedChange={() => change(value ^ 2)}>Ink swatches</Toggle>
  </div>
}

function Transfer({ value, change }: Control) {
  const labels = ["Pass the proof", "Add missing note", "Start again"]
  return <div className="il-actions">
    <Button onClick={() => change((value + 1) % labels.length)}>{labels[value]}</Button>
    <Button variant="outline" disabled={!value} onClick={() => change(value - 1)}>Back</Button>
  </div>
}

function Decision({ value, change }: Control) {
  return <div className="il-actions" role="group" aria-label="Sample decision">
    <Toggle variant="filled" pressed={value === 1} onPressedChange={on => change(on ? 1 : 0)}>Revise</Toggle>
    <Toggle variant="filled" pressed={value === 2} onPressedChange={on => change(on ? 2 : 0)}>Accept</Toggle>
    <Button variant="ghost" onClick={() => change(0)}>Reset</Button>
  </div>
}

function Actions(props: Control) {
  const { id, value, change } = props
  if (id === "trace") return <Clock {...props} />
  if (id === "pack") return <Contents {...props} />
  if (id === "handover") return <Transfer {...props} />
  if (id === "verdict") return <Decision {...props} />
  return <ToggleGroup type="single" variant="filled" spacing={1} value={String(value)}
    aria-label={examples[id].family} onValueChange={next => { if (next) change(Number(next)) }}>
    {examples[id].steps.map(([label], i) =>
      <ToggleGroupItem key={label} value={String(i)}>{label}</ToggleGroupItem>)}
  </ToggleGroup>
}

export function Example({ inks, id, value, change }: Control & { inks: Inks }) {
  const { title, action, steps } = examples[id]
  return <>
    <Picture id={id} value={value} inks={inks} />
    <div className="il-caption">
      <small>Tide · Sample review</small>
      <h2 id={"study-" + id}>{title}</h2><p>{action}</p>
    </div>
    <div className="il-example">
      <Actions id={id} value={value} change={change} />
      <p role="status">{steps[value][1]}</p>
      {id === "handover" && <CompareTiming inks={inks} />}
    </div>
  </>
}
