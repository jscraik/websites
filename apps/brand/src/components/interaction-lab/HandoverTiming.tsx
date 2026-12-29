import { useCallback, useEffect, useRef, useState } from "react"
import { Button } from "@brainwav/brand-kit/ui/button"
import { Slider } from "@brainwav/brand-kit/ui/slider"
import { playOnce, watchStudy } from "../study-playback"
import { proof } from "./proof"
import type { Inks } from "./paper"
import { duration, positions } from "./timing"

type LaneProps = { title: string; progress: number; inks: Inks }

function Lane({ title, progress, inks }: LaneProps) {
  const paper = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = paper.current?.getContext("2d")
    if (c) proof(c, inks, 0, 0, 1)
  }, [inks])
  return <div>
    <div className="il-distance"><span>{title}</span><span>{Math.round(progress * 100)}%</span></div>
    <div className="il-track" aria-hidden="true">
      <div style={{ transform: `translateX(${progress * 100}%)` }}>
        <canvas ref={paper} width="180" height="300" />
      </div>
    </div>
  </div>
}

function useClock() {
  const target = useRef<HTMLDivElement>(null)
  const [quiet, reduce] = useState(true)
  const [playing, run] = useState(false)
  const [time, seek] = useState(duration / 4)
  const stop = useCallback(() => run(false), [])
  useEffect(() => watchStudy(target.current!, stop, reduce), [stop])
  useEffect(() => {
    if (playing) return playOnce(duration, ms => seek(Math.round(ms)), stop)
  }, [playing, stop])
  const scrub = (ms: number) => { stop(); seek(ms) }
  const replay = () => { seek(0); run(true) }
  const play = () => quiet ? scrub(time >= duration ? 0 : Math.min(duration, time + 40)) : playing ? stop() : replay()
  return { target, time, scrub, play, label: quiet ? "Step" : playing ? "Pause" : "Replay" }
}

export default function HandoverTiming({ inks }: { inks: Inks }) {
  const { target, time, scrub, play, label } = useClock()
  const at = positions(time)
  return <div ref={target} className="il-timing">
    <span>Both covers take {duration} ms. Scrub to see which one moves faster at the start.</span>
    <Lane title="Ease in and out" progress={at.ease} inks={inks} />
    <Lane title="Motion spring" progress={at.spring} inks={inks} />
    <div className="il-clock">
      <Button variant="outline" onClick={play}>{label}</Button>
      <Slider aria-label="Time through the handover" aria-valuetext={time + " milliseconds"}
        min={0} max={duration} step={1} value={[time]} onValueChange={([ms]) => scrub(ms)} />
      <span>{time} ms</span>
    </div>
  </div>
}
