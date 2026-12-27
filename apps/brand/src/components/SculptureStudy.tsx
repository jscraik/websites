import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { Button } from "@brainwav/brand-kit/ui/button"
import { Checkbox } from "@brainwav/brand-kit/ui/checkbox"
import { Choice } from "@brainwav/brand-kit/ui/choice"
import { Slider } from "@brainwav/brand-kit/ui/slider"
import { Toggle } from "@brainwav/brand-kit/ui/toggle"
import { Columns2, Pause, Play, RotateCcw } from "lucide-react"
import { StudyChoice } from "./StudyChoice"
import { StudySettings } from "./StudySettings"
import { angleAt, paint, sculptureSettings, turnMs } from "./sculpture-study"
import { experiments, initial, palette, subjects, type Inks, type Print, type Subject, type View } from "./sculpture"
import "./sculpture-study.css"

type Controls = ReturnType<typeof useSculpture>

function turn(start: number, show: (angle: number) => void, stop: () => void) {
  const began = performance.now()
  const tick = (now: number) => {
    const elapsed = Math.max(0, now - began)
    show(angleAt(start, elapsed))
    if (elapsed >= turnMs) stop()
    else id = requestAnimationFrame(tick)
  }
  let id = requestAnimationFrame(tick)
  return () => cancelAnimationFrame(id)
}

function watch(canvas: HTMLCanvasElement, stop: () => void) {
  const quiet = matchMedia("(prefers-reduced-motion: reduce)")
  const seen = new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) stop() })
  seen.observe(canvas)
  quiet.addEventListener("change", stop)
  document.addEventListener("visibilitychange", stop)
  return () => {
    quiet.removeEventListener("change", stop)
    document.removeEventListener("visibilitychange", stop)
    seen.disconnect()
  }
}

function useDarkPage() {
  const [dark, setDark] = useState(false)
  useLayoutEffect(() => {
    const read = () => setDark(document.documentElement.dataset.theme === "dark")
    const observer = new MutationObserver(read)
    observer.observe(document.documentElement, { attributeFilter: ["data-theme"] })
    read()
    return () => observer.disconnect()
  }, [])
  return dark
}

function useSculpture(colours: Inks) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [settings, set] = useState(initial)
  const [start, play] = useState<number | null>(null)
  // Reserve the controls while loading. A missing canvas leaves only the still.
  const [ready, setReady] = useState<boolean | null>(null)
  const dark = useDarkPage()
  const stop = () => play(null)
  const update = (next: Partial<View>) => { stop(); set(current => ({ ...current, ...next })) }
  useEffect(() => watch(canvas.current!, stop), [])
  useEffect(() => start === null ? undefined : turn(start, angle => set(v => v.angle === angle ? v : { ...v, angle }), stop), [start])
  useLayoutEffect(() => setReady(paint(canvas.current!, colours, { ...settings, dark })), [settings, dark, colours])
  return { canvas, ready, update, play, stop, playing: start !== null, colours, view: { ...settings, dark } }
}

function Finish({ view, update }: Controls) {
  return <>
    <StudyChoice label="Subject" value={view.subject} items={Object.keys(subjects)}
      choose={next => update({ subject: next as Subject })} />
    <div className="sculpture-prints">
      <StudyChoice label="Print" value={view.print} items={Object.keys(experiments)}
        choose={next => update({ print: next as Print })} />
      <p>{experiments[view.print].note}</p>
    </div>
  </>
}

function Dials({ update, stop, view }: Controls) {
  const rotation = view.angle + (view.angle === 1 ? " degree" : " degrees")
  return <div className="sculpture-dials">
    <div>
      <strong>Rotation · {rotation}</strong>
      <Slider aria-label="Rotation" aria-valuetext={rotation} min={0} max={360}
        value={[view.angle]} onValueChange={([angle]) => update({ angle })} onPointerDown={stop} />
    </div>
    <div>
      <strong>Transparency · {view.transparency}%</strong>
      <Slider aria-label="Transparency" aria-valuetext={view.transparency + "%"} min={0} max={80} step={5}
        value={[view.transparency]} onValueChange={([transparency]) => update({ transparency })} onPointerDown={stop} />
    </div>
  </div>
}

function Actions({ view, playing, play, update, stop }: Controls) {
  return <div className="sculpture-actions">
    <Button onClick={() => playing ? stop() : play(view.angle)}>
      {playing ? <Pause aria-hidden /> : <Play aria-hidden />}
      <span className="sculpture-play">
        <span aria-hidden={playing}>Play turn</span>
        <span aria-hidden={!playing}>Pause</span>
      </span>
    </Button>
    <Button variant="outline" onClick={() => update(initial)}><RotateCcw aria-hidden />Reset</Button>
    <Toggle variant="filled" pressed={view.split} onPressedChange={split => update({ split })}>
      <Columns2 aria-hidden />Split view
    </Toggle>
  </div>
}

function Panel({ state }: { state: Controls }) {
  const { view, update, stop, colours } = state
  return <div className="sculpture-controls" inert={!state.ready}>
    <Finish {...state} />
    <Dials {...state} />
    <Choice control={<Checkbox checked={view.clear} onCheckedChange={clear => update({ clear: clear === true })} />}>
      Transparent background
    </Choice>
    <Actions {...state} />
    <div onFocus={stop} onPointerDown={stop}>
      <StudySettings title="How this frame is made" fields={sculptureSettings(view, colours)} />
    </div>
  </div>
}

function Artwork({ state, children }: { state: Controls; children: ReactNode }) {
  const { canvas, ready, colours, view } = state
  const subject = view.subject === "Brain" ? "An illustrated brain with two folded halves and a stem" : "A ribbed ring around a sphere"
  const label = subject + ". " + (view.split ? "Solid model on the left. " : "") + view.print + " print."
  const paper = palette(view, colours).paper
  return <figure className="sculpture-stage" data-ready={ready}>
    <div role="img" aria-label={label} style={{ backgroundColor: paper ?? undefined }}>
      {children}
      <canvas ref={canvas} data-print={view.print} hidden={!ready} />
    </div>
    {view.split && <figcaption><span>Solid model</span><span>{view.print} print</span></figcaption>}
  </figure>
}

export default function SculptureStudy({ colours, children }: { colours: Inks; children: ReactNode }) {
  const state = useSculpture(colours)
  return <section id="coded-brain" aria-labelledby="sculpture-title" className="sculpture-study">
    <div className="sculpture-intro">
      <h2 id="sculpture-title">A {state.view.subject.toLowerCase()} in code</h2>
      <p>{state.view.subject === "Brain"
        ? <>The first part of <a href="/purpose/#why-i-called-it-brainwav">the name brAInwav</a> gives us the shape.</>
        : <>A quarter turn hides the sphere behind the rim.</>}{" "}
        {state.ready ? "Turn the model, then hold the angle and switch prints." : "In this still, dots of ink bring out the folds."}</p>
    </div>
    <Artwork state={state}>{children}</Artwork>
    {state.ready !== false && <Panel state={state} />}
  </section>
}
