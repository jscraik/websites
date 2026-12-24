import { Slider } from "@brainwav/brand-kit/ui/slider"
import { useState } from "react"

// The supplied artwork is 1024 px wide. The guide asks for 300 pixels an inch, and never less than 50 mm.
const pixels = 1024, inch = 25.4, wanted = 300, smallest = 20, largest = 180, clear = 50
const sharp = Math.floor((pixels / wanted) * inch)
const zones = [
  { fit: "small", label: "Too small", steps: clear - smallest },
  { fit: "sharp", label: "Sharp", steps: sharp - clear },
  { fit: "soft", label: "Soft", steps: largest - sharp },
]

export default function PrintWidth({ art }: { art: string }) {
  const [width, setWidth] = useState(80)
  const detail = Math.round(pixels / (width / inch)), fit = width < clear ? "small" : width <= sharp ? "sharp" : "soft"
  const [use, why] = {
    small: ["Use the name instead", `Below ${clear} mm the branches are too fine to print. Set brAInwav as text.`],
    sharp: ["This prints sharply", `There are ${detail} pixels for every inch. Print needs ${wanted}.`],
    soft: ["This will look soft", `Only ${detail} pixels for every inch. Stay at ${sharp} mm, or ask for a larger file.`],
  }[fit]
  return (
    <div className="ch-fit ch-width">
      <div className="stage" data-fit={fit}>
        <span className="measure" style={{ width: `${(width / largest) * 100}%` }} aria-hidden="true" />
        <div className="mark" style={{ width: `${(width / largest) * 100}%` }}><img src={art} width="1024" height="1024" loading="lazy" alt="The brAInwav artwork" /></div>
      </div>
      <div className="answer" role="status"><strong>{use}</strong><p>{why}</p></div>
      <label>Printed width: {width} mm
        <Slider min={smallest} max={largest} step={1} value={[width]} onValueChange={([next]) => setWidth(next)} aria-label="Printed width" aria-valuetext={width + " mm"} />
        <span className="zones" aria-hidden="true" style={{ gridTemplateColumns: zones.map(({ steps }) => `${steps}fr`).join(" ") }}>
          {zones.map(({ fit: zone, label }) => <span key={zone} data-on={zone === fit || undefined}>{label}</span>)}
        </span>
      </label>
    </div>
  )
}
