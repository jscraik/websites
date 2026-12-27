import { memo, useEffect, useRef, useState } from "react"
import { Pause, Play, RotateCcw, StepForward } from "lucide-react"
import { Button } from "@brainwav/brand-kit/ui/button"
import { Slider } from "@brainwav/brand-kit/ui/slider"
import { StudyChoice } from "./StudyChoice"
import { StudySettings } from "./StudySettings"
import { TypePrint } from "./TypePrint"
import { frameAt, lastFrame, milliseconds, seconds, treatments, typeRecord, type Treatment } from "./kinetic-type"
import { playOnce, watchStudy } from "./study-playback"
import "./type-in-motion.css"

function useTimeline() {
  const print = useRef<HTMLDivElement>(null)
  const [frame, show] = useState(0)
  const [start, run] = useState<number | null>(null)
  const [quiet, reduce] = useState(false)
  const pause = () => run(null)
  const seek = (next: number) => { pause(); show(next) }
  useEffect(() => watchStudy(print.current!, pause, reduce), [])
  useEffect(() => {
    if (start === null) return
    return playOnce(milliseconds(lastFrame - start), ms => show(frameAt(start, ms)), pause)
  }, [start])
  return { print, frame, playing: start !== null, quiet, pause, seek, run }
}

type Timeline = ReturnType<typeof useTimeline>

function playAction({ frame, playing, quiet, seek, run, pause }: Timeline) {
  if (playing) return { label: "Pause", Icon: Pause, act: pause }
  if (quiet) return { label: "Step", Icon: StepForward, act: () => seek(frame === lastFrame ? 0 : Math.min(lastFrame, frame + 9)) }
  if (frame === lastFrame) return { label: "Replay", Icon: RotateCcw, act: () => { seek(0); run(0) } }
  return { label: "Play", Icon: Play, act: () => run(frame) }
}

function Transport({ clock }: { clock: Timeline }) {
  const { frame, seek } = clock
  const { label, Icon, act } = playAction(clock)
  return <div className="type-transport">
    <Button onClick={act}><Icon aria-hidden="true" />{label}</Button>
    <Slider min={0} max={lastFrame} step={1} value={[frame]} onValueChange={([next]) => seek(next)}
      aria-label="Playback position" aria-valuetext={seconds(frame) + " seconds of " + seconds(lastFrame)} />
    <span>{seconds(frame)} / {seconds(lastFrame)} s</span>
  </div>
}

type Settings = { mode: Treatment; weaker: boolean }

function Choices({ mode, weaker, change }: Settings & { change: (next: Settings) => void }) {
  const { preferred, weaker: other, why, risk } = treatments[mode]
  return <div className="type-options">
    <StudyChoice label="Treatment" items={Object.keys(treatments)} value={mode}
      choose={next => change({ mode: next as Treatment, weaker: false })} />
    <StudyChoice label="Compare" items={[preferred, other]} value={weaker ? other : preferred}
      choose={value => change({ mode, weaker: value === other })} />
    <p role="status">{weaker ? risk : why}</p>
  </div>
}

const Recipe = memo(function Recipe({ mode, weaker }: Settings) {
  return <div className="type-recipe">
    <StudySettings title="How this motion works" fields={typeRecord(mode, weaker)} />
  </div>
})

function Player({ clock, mode, weaker }: Settings & { clock: Timeline }) {
  return <div className="type-stage" ref={clock.print}>
    <TypePrint mode={mode} frame={clock.frame} setting={treatments[mode].pair[Number(weaker)]} />
    <Transport clock={clock} />
  </div>
}

export default function TypeInMotion() {
  const [settings, set] = useState<Settings>({ mode: "Path", weaker: false })
  const clock = useTimeline()
  return <section className="ch-part kinetic" id="kinetic-type" aria-labelledby="motion-type-title">
    <div className="kinetic-intro"><h2 id="motion-type-title">Type in motion</h2>
      <p className="type-instructions">Pause on a frame and switch versions to compare the same three words.</p>
      <p className="type-still">{treatments.Path.why}</p></div>
    <Player {...settings} clock={clock} />
    <Choices {...settings} change={next => { clock.pause(); set(next) }} />
    <Recipe {...settings} />
  </section>
}
