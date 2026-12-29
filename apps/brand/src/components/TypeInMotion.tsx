import { memo, useState } from "react"
import { StudyChoice } from "./StudyChoice"
import { StudySettings } from "./StudySettings"
import { TypePrint } from "./TypePrint"
import { typeTiming, treatments, typeRecord, type Treatment } from "./kinetic-type"
import { Transport, useTimeline, type Timeline } from "./StudyTimeline"
import "./type-in-motion.css"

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
  const clock = useTimeline(typeTiming, 9)
  return <section className="ch-part kinetic" id="kinetic-type" aria-labelledby="motion-type-title">
    <div className="kinetic-intro"><h2 id="motion-type-title">Type in motion</h2>
      <p className="type-instructions">Pause on a frame and switch versions to compare the same three words.</p>
      <p className="type-still">{treatments.Path.why}</p></div>
    <Player {...settings} clock={clock} />
    <Choices {...settings} change={next => { clock.pause(); set(next) }} />
    <Recipe {...settings} />
  </section>
}
