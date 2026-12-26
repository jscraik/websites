import { Slider } from "@brainwav/brand-kit/ui/slider"
import { useState } from "react"

// The guide's own limits: the neuron works from 160 px on any screen, and from 96 px on a sharp one.
const anyScreen = 160, sharpScreen = 96, smallest = 24, largest = 320
const zones = [
  { fit: "icon", label: "Icon", steps: sharpScreen - smallest },
  { fit: "either", label: "Either", steps: anyScreen - sharpScreen },
  { fit: "neuron", label: "Neuron", steps: largest - anyScreen },
]

export default function FitCheck({ neuron, icon, ring }: { neuron: string; icon: string; ring: string }) {
  const [space, setSpace] = useState(240)
  const fit = space >= anyScreen ? "neuron" : space >= sharpScreen ? "either" : "icon"
  const iconSize = space >= 48 ? 48 : space >= 32 ? 32 : 24
  const [use, why] = {
    neuron: ["Use the neuron", "The main branches are clear on any screen."],
    either: ["Neuron or name", "Neuron on a sharp screen, like most phones. Name on any other."],
    icon: ["Use the icon", iconSize < 32 ? "At 24 px the branches blur, so the ring stands alone." : `Too small for the full picture. This is the icon at ${iconSize} px.`],
  }[fit]
  return (
    <div className="ch-fit">
      <div className="stage" data-fit={fit}>
        <span className="measure" style={{ width: space }} aria-hidden="true" />
        <div className="mark" style={{ width: space }}>
          {fit === "icon" ? <img src={iconSize < 32 ? ring : icon} width="96" height="96" style={{ width: iconSize }} alt="The brAInwav icon" />
            : <img src={neuron} width="1024" height="1024" alt="The brAInwav artwork" />}
          {fit === "either" && <b style={{ fontSize: Math.max(18, Math.floor(space / 5.4)) }}>br<span>AI</span>nwav</b>}
        </div>
      </div>
      <div className="answer" role="status"><strong>{use}</strong><p>{why}</p></div>
      <label>Space: {space} px wide
        <Slider min={smallest} max={largest} step={8} value={[space]} onValueChange={([next]) => setSpace(next)} aria-label="Available space" aria-valuetext={space + " px"} />
        <span className="zones" aria-hidden="true" style={{ gridTemplateColumns: zones.map(({ steps }) => `${steps}fr`).join(" ") }}>
          {zones.map(({ fit: zone, label }) => <span key={zone} data-on={zone === fit || undefined}>{label}</span>)}
        </span>
      </label>
    </div>
  )
}
