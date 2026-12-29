import { useCallback, useEffect, useRef, useState } from "react"
import { Pause, Play, RotateCcw, StepForward } from "lucide-react"
import { Button } from "@brainwav/brand-kit/ui/button"
import { Slider } from "@brainwav/brand-kit/ui/slider"
import { playOnce, watchStudy, type timing } from "./study-playback"
import "./study-timeline.css"

export function useTimeline(time: ReturnType<typeof timing>, step: number, poster = 0) {
  const print = useRef<HTMLDivElement>(null)
  const [frame, show] = useState(poster)
  const [start, run] = useState<number | null>(null)
  const [quiet, reduce] = useState(false)
  const pause = useCallback(() => run(null), [])
  const seek = useCallback((next: number) => { pause(); show(next) }, [pause])
  useEffect(() => watchStudy(print.current!, pause, reduce), [pause])
  useEffect(() => {
    if (start === null) return
    return playOnce(time.milliseconds(time.lastFrame - start), ms => show(time.frameAt(start, ms)), pause)
  }, [start, time, pause])
  return { print, frame, playing: start !== null, quiet, pause, seek, run, time, step }
}

export type Timeline = ReturnType<typeof useTimeline>

function playAction({ frame, playing, quiet, seek, run, pause, time: { lastFrame }, step }: Timeline) {
  if (playing) return { label: "Pause", Icon: Pause, act: pause }
  if (quiet) return { label: "Step", Icon: StepForward, act: () => seek(frame === lastFrame ? 0 : Math.min(lastFrame, frame + step)) }
  if (frame === lastFrame) return { label: "Replay", Icon: RotateCcw, act: () => { seek(0); run(0) } }
  return { label: "Play", Icon: Play, act: () => run(frame) }
}

export function Transport({ clock }: { clock: Timeline }) {
  const { frame, seek, time: { lastFrame, seconds } } = clock
  const { label, Icon, act } = playAction(clock)
  return <div className="study-transport">
    <Button type="button" onClick={act}><Icon aria-hidden="true" />{label}</Button>
    <Slider min={0} max={lastFrame} step={1} value={[frame]} onValueChange={([next]) => seek(next)}
      aria-label="Playback position" aria-valuetext={seconds(frame) + " seconds of " + seconds(lastFrame) + " seconds"} />
    <span className="study-time">{seconds(frame)} / {seconds(lastFrame)} s</span>
  </div>
}
