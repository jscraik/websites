import { RadioGroup, RadioGroupItem } from "@brainwav/brand-kit/ui/radio-group"
import { useState } from "react"
import { Toggle } from "@brainwav/brand-kit/ui/toggle"
import "./icon-construction.css"

const sizes = [1024, 512, 256, 128, 96, 64, 48, 32, 24, 16]
const fields = ["Paper", "Ink", "Charcoal"]

// App Icon Template.svg, translated to the 1024 square inside its stroke allowance.
// The three filled example discs are replaced by the supplied brAInwav artwork.
function Guides({ grid, geometry }: { grid: boolean; geometry: boolean }) {
  return <svg aria-hidden="true" viewBox="0 0 1024 1024" fill="none" stroke="currentColor">
    {grid && <g opacity=".55">
      {Array.from({ length: 7 }, (_, i) => (i + 1) * 128).map(n =>
        <path key={n} d={`M0 ${n}H1024 M${n} 0V1024`} />)}
      <path d="M0 0L1024 1024 M1024 0L0 1024" />
    </g>}
    {geometry && <g>
      {[410, 256, 102].map(r => <circle key={r} cx="512" cy="512" r={r} />)}
      <circle cx="512" cy="512" r="14" fill="var(--bw-ai-orange)" stroke="var(--bw-ink)" />
    </g>}
  </svg>
}

export default function IconConstruction({ icon, small, ring }: { icon: string; small: string; ring: string }) {
  const [size, setSize] = useState(1024)
  const [field, setField] = useState("Paper")
  const [grid, setGrid] = useState(true)
  const [geometry, setGeometry] = useState(true)
  const [space, setSpace] = useState(false)
  const [actual, setActual] = useState(false)
  const [src, label] = size >= 96 ? [icon, "Full neuron"] : size >= 32 ? [small, "Simplified branches"] : [ring, "Ring alone"]

  return <div className="icon-study">
    <div className="icon-settings">
      <fieldset>
        <legend>Icon size (px)</legend>
        <div className="icon-sizes">
          <RadioGroup className="flex flex-wrap" aria-label="Icon size (px)" name="icon-width" value={String(size)} onValueChange={next => setSize(Number(next))}>
            {sizes.map(n => <label key={n}>
              <RadioGroupItem value={String(n)} />
              {n}
            </label>)}
          </RadioGroup>
        </div>
      </fieldset>
      <fieldset>
        <legend>Background</legend>
        <RadioGroup className="flex flex-wrap" aria-label="Background" name="icon-field" value={String(field)} onValueChange={setField}>
          {fields.map(name => <label key={name}>
            <RadioGroupItem value={String(name)} />
            {name}
          </label>)}
        </RadioGroup>
      </fieldset>
      <fieldset>
        <legend>Construction guides</legend>
        <div className="flex flex-wrap gap-2">
          <Toggle variant="filled" pressed={grid && !actual} onPressedChange={on => { setActual(false); setGrid(on) }}>Grid</Toggle>
          <Toggle variant="filled" pressed={geometry && !actual} onPressedChange={on => { setActual(false); setGeometry(on) }}>Circles</Toggle>
          <Toggle variant="filled" pressed={space && !actual} onPressedChange={on => { setActual(false); setSpace(on) }}>Clear space</Toggle>
        </div>
      </fieldset>
      <p>Try Clear space to mark a gap of 1/16 of the icon width on each side.</p>
    </div>
    <figure>
      <div className="icon-stage" data-field={field} data-actual={actual} tabIndex={actual ? 0 : undefined}>
        <div className="icon-sheet" style={{ width: actual ? size : Math.max(size, 112) }}>
          <img src={src} width={size} height={size} loading="lazy" alt={`brAInwav icon · ${label}`} />
          {!actual && <Guides grid={grid} geometry={geometry} />}
          {!actual && space && <span className="icon-gap" aria-hidden="true" />}
        </div>
      </div>
      <figcaption>
        <output>{size} px · {label}{space && !actual && ` · ${size / 16} px gap`}</output>
        <Toggle variant="filled" pressed={actual} onPressedChange={setActual}>Actual size</Toggle>
      </figcaption>
      <p>{actual ? "Guides hidden. Scroll inside the preview if the icon is larger than the frame." : "Small icons are enlarged and large ones scale to fit. Choose Actual size to check the selected width."}</p>
    </figure>
  </div>
}
