import { useState } from "react"
import { ArrowLeftRight, ChevronLeft, ChevronRight, ChevronsLeftRight } from "lucide-react"
import { Button } from "@brainwav/brand-kit/ui/button"
import { Slider } from "@brainwav/brand-kit/ui/slider"
import { keptIds, type Collection } from "./collection"
import { settingName, studies, type StudyId } from "./studies"
import { useGestures } from "./gestures"
import { usePrint } from "./use-print"
import type { Inks } from "./paper"

type Saved = { kept: Collection; inks: Inks }
type Pair = Saved & { a: StudyId; b: StudyId }
type Choice = { id: StudyId; at: number; side: "left" | "right"; change?: () => void }

function useDivider() {
  const [fixed, set] = useState(50)
  const [current, preview] = useState<number | null>(null)
  const reset = () => preview(null)
  const commit = (value: number) => { set(value); reset() }
  const { events } = useGestures({ reset, preview, quiet: true, playing: false }, commit)
  return { at: current ?? fixed, commit, events }
}

function Reveal({ a, b, kept, inks }: Pair) {
  const left = usePrint(a, inks, kept[a]!)
  const right = usePrint(b, inks, kept[b]!)
  const { at, events, commit } = useDivider()
  const amount = at + "% of " + studies[a].title + ", " + (100 - at) + "% of " + studies[b].title
  if (left.failed || right.failed) return <p role="status">Comparison unavailable. Try the prints below.</p>
  return <div className="il-reveal">
    <div className="il-pair" role="img" aria-label={amount}>
      <canvas width="3" height="2" ref={right.sheet} aria-hidden="true" {...events} />
      <canvas width="3" height="2" ref={left.sheet} aria-hidden="true" style={{ clipPath: "inset(0 " + (100 - at) + "% 0 0)" }} />
      <span style={{ left: at + "%" }} aria-hidden="true"><ChevronsLeftRight size={22} /></span>
    </div>
    <Slider value={[at]} onValueChange={([n]) => commit(n)} aria-label="Comparison divider" aria-valuetext={amount} />
  </div>
}

function Caption({ id, at, side, change }: Choice) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight
  return <div className="il-side">
    {change && <Button size="icon" variant="outline" aria-label={"Change " + side + " print"} onClick={change}>
      <Icon aria-hidden="true" />
    </Button>}
    <span aria-live="polite">{studies[id].title} <small>{settingName(id, at)}</small></span>
  </div>
}

function usePair(kept: Collection) {
  const choices = keptIds(kept)
  const [[a, b], set] = useState<[StudyId, StudyId]>([choices[0], choices[1]])
  const more = choices.length > 2
  const turn = (from: StudyId, other: StudyId, step: number) => {
    const list = choices.filter(id => id !== other)
    return list[(list.indexOf(from) + list.length + step) % list.length]
  }
  const left = more ? () => set([turn(a, b, -1), b]) : undefined
  const right = more ? () => set([a, turn(b, a, 1)]) : undefined
  return { a, b, left, right, swap: () => set([b, a]) }
}

function Compare({ kept, inks }: Saved) {
  const { a, b, left, right, swap } = usePair(kept)
  return <div className="il-comparison">
    <div className="il-choices">
      <Caption id={a} side="left" at={kept[a]!} change={left} />
      <Button variant="ghost" size="icon" aria-label="Swap prints" onClick={swap}><ArrowLeftRight aria-hidden="true" /></Button>
      <Caption id={b} side="right" at={kept[b]!} change={right} />
    </div>
    <Reveal a={a} b={b} kept={kept} inks={inks} />
    <p>Drag the divider or use the arrow keys. Both settings stay as you saved them.</p>
  </div>
}

export function Comparison({ kept, inks }: Saved) {
  const [open, show] = useState(false)
  const ids = keptIds(kept)
  if (ids.length < 2) return null
  return <details className="il-compare" onToggle={e => show(e.currentTarget.open)}>
    <summary>Compare two prints</summary>
    {open && <Compare key={ids.join()} kept={kept} inks={inks} />}
  </details>
}
