import { createRef, useEffect, useLayoutEffect, useState } from "react"
import type { PaperShaderElement } from "@paper-design/shaders-react"
import { Columns2, RotateCcw } from "lucide-react"
import { StudySettings } from "./StudySettings"
import { Button } from "@brainwav/brand-kit/ui/button"
import { Slider } from "@brainwav/brand-kit/ui/slider"
import { Toggle } from "@brainwav/brand-kit/ui/toggle"
import { StudyChoice } from "./StudyChoice"
import { createPrinter, cutPortrait, previewScale, printProof } from "./portrait-print"
import {
  bothVisible, initial, lookFor, patterns, printed, revise, selected, settings, sheet, stock, treatments, visible,
  supportsPaper, type Study, type Treatment,
} from "./portrait-study"

type Controls = { study: Study; change: (next: Partial<Study>) => void }
type Surfaces = ReturnType<typeof createSurfaces>
type Screen = { layers?: Awaited<ReturnType<typeof prepareScreen>>; notice?: string; loading?: boolean }
type View = Controls & { refs: Surfaces; ready: boolean; error: string; screen: Screen }
type DialProps = { disabled?: boolean; label: string; value: number; min: number; max: number; step: number; unit: string; set: (n: number) => void }
const photoOnly = "Only the original photograph is available."

function createSurfaces() {
  return {
    root: createRef<HTMLElement>(),
    photo: createRef<HTMLImageElement>(),
    cover: createRef<HTMLCanvasElement>(),
    alternate: createRef<HTMLCanvasElement>(),
    proof: createRef<HTMLCanvasElement>(),
    shader: createRef<HTMLButtonElement>(),
    dials: createRef<HTMLDivElement>(),
  }
}

async function prepareScreen(photo: HTMLImageElement) {
  const gl = document.createElement("canvas").getContext("webgl2")
  if (!gl) throw new Error("WebGL 2 unavailable")
  gl.getExtension("WEBGL_lose_context")?.loseContext()
  const [{ default: Draw }, image] = await Promise.all([import("./PaperPortrait"), cutPortrait(photo)])
  return { Draw, image, source: createRef<PaperShaderElement>() }
}

function fallback(refs: Surfaces, update: (step: (previous: Study) => Study) => void, set: (next: Screen) => void) {
  if (refs.dials.current?.contains(document.activeElement)) refs.shader.current?.focus()
  update(previous => ({ ...previous, screen: false }))
  set({ notice: "Paper shaders unavailable. Your print is still here. Select Paper shaders to retry." })
}

function useSelection(refs: Surfaces) {
  const [picked, setStudy] = useState(initial)
  const [screen, set] = useState<Screen>({})
  useEffect(() => {
    if (picked.screen) return watchScreen(refs, set, () => fallback(refs, setStudy, set))
  }, [refs, picked.screen])
  function change(next: Partial<Study>) {
    const study = revise(picked, next)
    if (!study.screen || screen.notice) set({})
    setStudy(study)
  }
  return { study: { ...picked, screen: !!screen.layers }, screen, change }
}

function watchScreen(refs: Surfaces, set: (next: Screen) => void, fail: () => void) {
  const task = new AbortController()
  const { signal } = task
  const stop = () => {
    if (signal.aborted) return
    task.abort()
    fail()
  }
  set({ loading: true })
  refs.root.current!.addEventListener("webglcontextlost", stop, { signal, capture: true })
  prepareScreen(refs.photo.current!).then(layers => {
    if (!signal.aborted) set({ layers })
  }).catch(stop)
  return () => task.abort()
}

function ScreenLayers({ screen, study, proof }: Pick<View, "screen" | "study"> & { proof?: boolean }) {
  if (!screen.layers) return null
  const { Draw, image, source } = screen.layers
  return <Draw image={image} source={source} study={study} proof={proof} />
}

// Moving the seam or shrinking the proof does not redraw either full-size plate.
async function prepare(refs: Surfaces) {
  await Promise.all([refs.photo.current!.decode(), document.fonts.ready])
  const draw = createPrinter(refs.photo.current!)
  let last = ""
  return (study: Study) => {
    const { treatment, seam, paper, method, density, contrast } = study
    const key = [...selected(study), paper, method, density, contrast].join("/")
    if (last !== key) {
      draw(refs.cover.current!, treatment, study)
      if (seam !== null) draw(refs.alternate.current!, study.reference, study)
      last = key
    }
    printProof(refs.proof.current!, refs.cover.current!, refs.alternate.current!, seam)
  }
}

function usePlates(refs: Surfaces) {
  const [print, setPrint] = useState<(study: Study) => void>()
  const [error, fail] = useState("")
  useEffect(() => {
    let active = true
    prepare(refs).then(draw => { if (active) setPrint(() => draw) }).catch(() => {
      if (active) fail(refs.photo.current?.naturalWidth ? photoOnly : "The portrait could not load. Reload the page to try again.")
    })
    return () => { active = false }
  }, [refs])
  return { print, error, fail }
}

function usePrinter(refs: Surfaces, study: Study) {
  const { print, error, fail } = usePlates(refs)
  useLayoutEffect(() => {
    if (error || (study.screen && selected(study).every(supportsPaper))) return
    try { print?.(study) } catch { fail(photoOnly) }
  }, [print, study, error, fail])
  return { ready: !!print && !error, error }
}

function Dial({ label, value, min, max, step, unit, set, disabled }: DialProps) {
  return <div className="portrait-dial">
    <div><strong>{label}</strong><span>{value}{unit}</span></div>
    <Slider disabled={disabled} min={min} max={max} step={step} value={[value]} aria-label={label}
      aria-valuetext={value + unit} onValueChange={([next]) => set(next)} />
  </div>
}

function Seam({ study: { treatment, reference: other, seam }, change }: Controls) {
  if (seam === null) return null
  return <div className="portrait-seam">
    <span>{treatment}</span>
    <Slider min={0} max={100} value={[seam]} aria-label="Comparison split"
      aria-valuetext={`${seam}% ${treatment}, ${100 - seam}% ${other}`} onValueChange={([value]) => change({ seam: value })} />
    <span>{other}</span>
  </div>
}

function Caption({ study, change, ready, error }: View) {
  if (error) return <span role="status">{error}</span>
  if (!ready) return <>Original photograph</>
  const { treatment, seam } = study
  return <>
    <span className="portrait-caption">{seam === null ? treatment : `${seam} / ${100 - seam}`}</span>
    <Toggle variant="filled" pressed={seam !== null} onPressedChange={on => change({ seam: on ? 50 : null })}>
      <Columns2 aria-hidden="true" />Compare prints
    </Toggle>
    <Seam study={study} change={change} />
    {seam !== null && !bothVisible(seam) && <span role="status">
      Move the split to reveal {seam === 0 ? treatment : study.reference} and adjust its settings.
    </span>}
  </>
}

function Plate({ refs, study, ready, src, screen, error }: View & { src: string }) {
  if (error && error !== photoOnly) return null
  const { seam, treatment } = study
  const sides = seam === null ? treatment : `${seam}% ${treatment} on the left, ${100 - seam}% ${study.reference} on the right`
  const description = ready ? sides : "Original photograph"
  return <div className="portrait-frame" role="img" aria-label={`Jamie Scott Craik in a cap and glasses. ${description}.`}>
    <img ref={refs.photo} src={src} width="640" height="640" alt="" loading="lazy" decoding="async"
      style={{ transform: `scale(${previewScale})` }} />
    <canvas ref={refs.cover} width={sheet} height={sheet} hidden={!ready} />
    <div className="portrait-cut" data-divider={bothVisible(seam)} hidden={!ready || seam === null} style={{ left: (seam ?? 0) + "%" }}>
      <canvas ref={refs.alternate} width={sheet} height={sheet} />
    </div>
    <ScreenLayers screen={screen} study={study} />
  </div>
}

function Treatments({ study, change }: Controls) {
  const split = study.seam !== null
  return <>
    <div className="portrait-choices">
      <StudyChoice label={split ? "Left print" : "Treatment"} items={[...treatments]} value={study.treatment}
        disabled={study.seam === 0} unavailable={split ? study.reference : undefined}
        choose={next => change({ treatment: next as Treatment })} />
      <Button variant="link" onClick={() => change(initial)}><RotateCcw aria-hidden="true" />Reset</Button>
    </div>
    {split && <div className="portrait-choices">
      <StudyChoice label="Right print" items={[...treatments]} value={study.reference}
        disabled={study.seam === 100} unavailable={study.treatment} choose={next => change({ reference: next as Treatment })} />
    </div>}
  </>
}

function ScreenOptions({ study, change, refs }: View) {
  const pair = selected(study)
  const shown = visible(study)
  return <div ref={refs.dials}>
    {pair.includes("Halftone") &&
      <Dial disabled={!shown.includes("Halftone")} label="Dot size" min={10} max={90} step={1}
        value={study.dotSize} unit="%" set={dotSize => change({ dotSize })} />}
    {pair.includes("Dither") &&
      <Dial disabled={!shown.includes("Dither")} label="Square size" min={1} max={6} step={1}
        value={study.pixelSize} unit=" px" set={pixelSize => change({ pixelSize })} />}
  </div>
}

function ShaderSwitch({ study, change, screen, refs }: View) {
  if (!selected(study).some(supportsPaper)) return null
  return <div className="lab-choice">
    <strong>Effect</strong>
    <Toggle ref={refs.shader} variant="filled" pressed={study.screen || !!screen.loading} aria-busy={!!screen.loading}
      disabled={!visible(study).some(supportsPaper)}
      onPressedChange={enabled => change({ screen: enabled })}>Paper shaders</Toggle>
  </div>
}

function PrintOptions(view: View) {
  const { study, change } = view
  if (study.treatment === "Original" && study.seam === null) return null
  return <>
    <div className="portrait-stock">
      <StudyChoice label="Ink on" items={Object.keys(stock)} value={study.paper}
        disabled={visible(study).every(t => t === "Original")} choose={next => change({ paper: next as Study["paper"] })} />
      <ShaderSwitch {...view} />
    </div>
    {study.screen && <ScreenOptions {...view} />}
    {selected(study).some(t => printed(study, t)) && <PrintDials study={study} change={change} />}
  </>
}

function PrintDials({ study, change }: Controls) {
  const disabled = !visible(study).some(t => printed(study, t))
  return <>
    <div>
      <Dial disabled={disabled} label="Density" min={40} max={160} step={4} value={study.density}
        unit=" columns" set={density => change({ density })} />
      <Dial disabled={disabled} label="Contrast" min={50} max={200} step={5} value={study.contrast}
        unit="%" set={contrast => change({ contrast })} />
    </div>
    {!study.screen && selected(study).includes("Dither") &&
      <StudyChoice label="Dither pattern" items={Object.keys(patterns)} value={study.method}
        disabled={!visible(study).includes("Dither")} choose={next => change({ method: next as Study["method"] })} />}
  </>
}

function Proof({ study, change, refs, screen }: View) {
  const { size } = study
  return <div className="portrait-proof">
    <div><div className="portrait-small" style={{ width: size }}>
      <canvas ref={refs.proof} width="192" height="192" aria-hidden="true" />
      <ScreenLayers screen={screen} study={study} proof />
    </div></div>
    <StudyChoice label="Thumbnail size" items={["48 px", "96 px"]} value={size + " px"}
      choose={value => change({ size: parseInt(value, 10) })} />
  </div>
}

function readingTip({ screen, study }: View) {
  if (screen.loading) return "Loading Paper shaders…"
  if (screen.notice) return screen.notice
  return lookFor(study)
}

function Panel(view: View) {
  return <div className="portrait-panel" hidden={!!view.error} inert={!view.ready}>
    <Treatments {...view} />
    <Proof {...view} />
    <PrintOptions {...view} />
    <p role="status">{readingTip(view)}</p>
    <StudySettings title="Print settings" fields={settings(view.study)} />
  </div>
}

function StudySheet({ view, src }: { view: View; src: string }) {
  return <div className="portrait-mount">
    <figure className="portrait-sheet">
      <Plate {...view} src={src} />
      <figcaption><Caption {...view} /></figcaption>
    </figure>
  </div>
}

function useStudy(): View {
  const [refs] = useState(createSurfaces)
  const selection = useSelection(refs)
  return { refs, ...selection, ...usePrinter(refs, selection.study) }
}

export default function PortraitLab({ src }: { src: string }) {
  const view = useStudy()
  return <section ref={view.refs.root} className="portrait-lab" id="portrait-lab" aria-labelledby="portrait-title" data-ready={view.ready}>
    <div className="portrait-intro">
      <h2 id="portrait-title">Portrait laboratory</h2>
      <p>{view.ready ? <>Can you still pick out Jamie’s glasses at {view.study.size} px? Try the same crop six ways.</>
        : "Look for the rim of Jamie’s glasses and the shadow under his cap."}</p>
    </div>
    <StudySheet view={view} src={src} />
    <Panel {...view} />
  </section>
}
