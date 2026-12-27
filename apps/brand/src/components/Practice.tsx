import { RadioGroup, RadioGroupItem } from "@brainwav/brand-kit/ui/radio-group"
import { Slider } from "@brainwav/brand-kit/ui/slider"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { Button } from "@brainwav/brand-kit/ui/button"
import { Input } from "@brainwav/brand-kit/ui/input"
import { Label } from "@brainwav/brand-kit/ui/label"
import { Toggle } from "@brainwav/brand-kit/ui/toggle"
import { CircleCheck } from "lucide-react"
import "./practice.css"

export function Options({ title, values, value, change }: {
  title: string, values: string[], value: number, change: (index: number) => void
}) {
  const name = "study-" + title.toLowerCase().replaceAll(" ", "-")
  return <fieldset className="try-options"><legend>{title}</legend>
    <RadioGroup className="flex flex-wrap" aria-label={title} name={name} value={String(value)} onValueChange={next => change(Number(next))}>
      {values.map((label, index) => <label key={label}>
        <RadioGroupItem value={String(index)} />
        {label}
      </label>)}
    </RadioGroup>
  </fieldset>
}

// Colour studies sit inside a subsection. Standalone examples and Typography pass their own level.
function Study({ title, hint, level: Heading = "h4", children }: { title: string, hint: string, level?: "h2" | "h3" | "h4", children: ReactNode }) {
  return <div className="try-study">
    <div><Heading>{title}</Heading><p>{hint}</p></div>
    <div className="try-example">{children}</div>
  </div>
}

function Hierarchy() {
  const [style, change] = useState(1)
  const [tracking, setTracking] = useState(1)
  return <Study level="h3" title="Which line do you read first?" hint="Change the heading to see what draws your eye. Then adjust tracking, the space between letters. Watch the two l’s in Skills.">
    <Options title="Heading" values={["Body style", "Editorial · 400", "Technology · 650"]} value={style} change={change} />
    <Options title="Tracking" values={["Tight · −0.06 em", "Guide · −0.02 em", "Open · +0.06 em"]} value={tracking} change={setTracking} />
    <div className="try-sheet" data-type={style}>
      <div className="try-title" style={{ letterSpacing: ["-.06em", "-.02em", ".06em"][tracking] }}>Skills SDK</div>
      <p>Check a skill before you run it.</p>
      <code>skills-sdk v1.2.0</code>
    </div>
  </Study>
}

function Measure() {
  const [width, change] = useState(1)
  const [leading, setLeading] = useState(1)
  const paragraph = useRef<HTMLParagraphElement>(null)
  const [reading, setReading] = useState("")
  useEffect(() => {
    const sample = paragraph.current!
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      const step = parseFloat(getComputedStyle(sample).lineHeight)
      setReading(`${Math.round(width)} px · ${Math.round(height / step)} lines · ${Number(step.toFixed(2))} px leading`)
    })
    observer.observe(sample)
    return () => observer.disconnect()
  }, [])
  return <Study level="h3" title="Find the next line" hint="Leading sets the distance between lines. Try the same paragraph in a wider column. How easily can you find the start of the next line?">
    <Options title="Column width" values={["22ch", "65ch", "Full width"]} value={width} change={change} />
    <Options title="Leading" values={["Tight · 1.15", "Guide · 1.55", "Open · 2"]} value={leading} change={setLeading} />
    <div className="try-sheet type-measure">
      <output>{reading}</output>
      <p ref={paragraph} style={{ maxWidth: ["22ch", "65ch", "none"][width], lineHeight: [1.15, 1.55, 2][leading] }}>
      You ran the checks yesterday. This morning the installed copy has a different version number.
      Compare the two versions before you repeat the test. Keep the result beside the version you checked so the next person can see which copy passed.
    </p></div>
    <small>One ch is the width of a zero in Geist. On a phone, 65ch and full width may fit the same number of words.</small>
  </Study>
}

function Projects() {
  const [face, change] = useState(0)
  const rows = ["Skills SDK", "SkillsProof", "SkillsBar", "PixelPals", "rSearch", "Dots"]
  return <Study level="h3" title="Scan six project names" hint="Find PixelPals in a 304 px list. Keep the order, size and weight fixed. Which face makes the names easier to distinguish?">
    <Options title="Project names" values={["Geist", "Newsreader"]} value={face} change={change} />
    <ol className="try-list" data-serif={face === 1}>
      {rows.map((name, index) => <li key={name}><code>0{index + 1}</code>{name}</li>)}
    </ol>
  </Study>
}

function Status() {
  const [state, change] = useState(0)
  const [cue, setCue] = useState(1)
  const [role, symbol, message] = [
    ["ok", "✓", "Checks passed"], ["warn", "!", "Installed copy untested"], ["bad", "×", "Version mismatch"],
  ][state]
  return <Study title="Can you tell what happened?" hint="Choose a result, then hide the words. Try the guide’s light and dark modes. The same role draws its colour from a different step in each theme.">
    <Options title="Sample result" values={["Success", "Warning", "Error"]} value={state} change={change} />
    <Options title="Status cue" values={["Colour alone", "Symbol and text"]} value={cue} change={setCue} />
    <div className="try-sheet"><code>--bw-{role}</code>
      <div className="try-status" role="status" style={{ color: "var(--bw-" + role + ")" }}>
        <span aria-hidden="true">{cue ? symbol : "●"}</span><span className={cue ? "" : "try-hidden"}>{message}</span>
      </div>
    </div>
  </Study>
}

function Accent() {
  const [mode, change] = useState(1)
  return <Study title="Where would you start?" hint="When every action is orange, three choices compete. Keep the main action prominent and let the other two sit back. These are label samples.">
    <Options title="Emphasis" values={["All three", "One action"]} value={mode} change={change} />
    <div className="try-actions" data-single={mode === 1}>
      <span>Run checks</span><span>View log</span><span>Cancel</span>
    </div>
    <code>--primary / --primary-foreground</code>
  </Study>
}

function Spacing() {
  const [gap, change] = useState(1)
  const [guides, setGuides] = useState(false)
  return <Study level="h2" title="Which label belongs to which value?" hint="Compare equal gaps with the proposed 4 px gap inside a group and 24 px between groups. Show the gaps to see where that space goes.">
    <Options title="Vertical gaps" values={["12 / 12 px", "4 / 24 px", "8 / 48 px"]} value={gap} change={change} />
    <Toggle variant="outline" className="w-fit" pressed={guides} onPressedChange={setGuides}>Show gaps</Toggle>
    <dl className="try-sheet try-gaps" data-guides={guides}>
      {["Project", "Version", "Last check"].map((label, i) => <div key={label} style={{ marginTop: i ? [12, 24, 48][gap] : 0 }}>
        <dt>{label}</dt><dd style={{ marginTop: [12, 4, 8][gap] }}>{["Skills SDK", "1.2.0", "Today at 09:15"][i]}</dd>
      </div>)}
    </dl>
  </Study>
}

function Gutter() {
  const [step, change] = useState(1)
  const frame = useRef<HTMLDivElement>(null)
  const [frameWidth, measure] = useState<number>()
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => measure(Math.round(entry.target.getBoundingClientRect().width)))
    observer.observe(frame.current!)
    return () => observer.disconnect()
  }, [])
  const size = [8, 24, 32, 48, 64][step]
  return <Study level="h2" title="How much room is left for the title?" hint="The striped gutters take space from both sides. Move the slider from 24 to 64 px and watch where the title wraps.">
    <label className="try-slider">Gutter · {size} px per side
      <Slider min={0} max={4} value={[step]} onValueChange={([next]) => change(next)} aria-label="Gutter" aria-valuetext={size + " pixels"} />
    </label>
    <div ref={frame} className="try-frame" style={{ paddingInline: size }}>
      <div className="try-column">
        <output aria-label="Title width">{frameWidth ? frameWidth - 2 * size : "…"} px</output>
        <div>Check the installed version first</div>
      </div>
    </div>
    <p className="try-equation">Frame {frameWidth ?? "…"} px − 2 × {size} px = {frameWidth ? frameWidth - 2 * size : "…"} px</p>
  </Study>
}

export const TypeStudies = () => <section id="type-lab" aria-labelledby="type-lab-title">
  <div className="type-intro">
    <h2 id="type-lab-title">Typography in practice</h2>
    <p>Change one setting at a time. The examples use the same words so you can see what changes the way you read.</p>
  </div>
  <Hierarchy /><Measure /><Projects />
</section>
export const ColourStudies = () => <><Status /><Accent /></>

type ColourPair = {
  label: string, text: string, field: string, ratio: string, reads: boolean,
  textLight: number, fieldLight: number
}

// Equal linear RGB channels preserve relative luminance when the hue is removed.
function sampleColour(token: string, luminance: number, grey: boolean) {
  return grey ? `color(srgb-linear ${luminance} ${luminance} ${luminance})` : `var(--bw-${token})`
}

export function ColourRelationships({ pairs }: { pairs: ColourPair[] }) {
  const [index, select] = useState(0)
  const [grey, setGrey] = useState(false)
  const pair = pairs[index]
  return <div className="relationship">
    <div className="relationship-art" aria-hidden="true" style={{
      color: sampleColour(pair.text, pair.textLight, grey),
      backgroundColor: sampleColour(pair.field, pair.fieldLight, grey),
    }}>
      <span>Build with AI.</span>
      <svg viewBox="0 0 240 240" fill="currentColor">
        <circle cx="120" cy="120" r="22" />
        {[32, 42, 52, 62, 72, 82, 92, 102, 112].map((radius, i) => (
          <circle key={radius} cx="120" cy="120" r={radius} fill="none" stroke="currentColor"
            strokeWidth={8 - i * .75} strokeLinecap="round" pathLength={Math.round(radius * .6) * 10} strokeDasharray="0 10" />
        ))}
      </svg>
    </div>
    <div className="relationship-result">
      <output><strong>{pair.ratio}:1</strong> {pair.reads ? "Clear for body text" : "Too faint for body text"}</output>
      <Toggle variant="filled" pressed={grey} onPressedChange={setGrey}>Greyscale</Toggle>
    </div>
    <Options title="Text and background" values={pairs.map(item => item.label)} value={index} change={select} />
  </div>
}
const spacingSteps = [
  [4, "Label to value"], [8, "Icon to text"], [12, "Related controls"],
  [16, "Paragraphs"], [24, "Content groups"], [32, "Component padding"],
  [48, "Subsections"], [64, "Page gutters"], [96, "Sections"], [128, "Major page divisions"],
] as const

function SpacingScale() {
  const [gap, setGap] = useState(8)
  const specimen = useRef<HTMLDivElement>(null)
  return <div className="spacing-scale">
    <div className="spacing-specimen" ref={specimen}>
      <h2 id="scale-title">Proposed spacing scale</h2>
      <p>How far can the label move from the tick before they look unrelated?</p>
      <div className="spacing-sample">
        <div>Skills SDK · Sample check <output>{gap} px</output></div>
        <div><CircleCheck size={24} aria-hidden="true" />
          <span aria-hidden="true" style={{ width: gap }} />Passed
        </div>
      </div>
    </div>
    <fieldset aria-labelledby="scale-title">
      <div className="spacing-row" aria-hidden="true"><span>Value</span><span>Actual size</span><span>Suggested use</span></div>
      <RadioGroup aria-label="Spacing step" name="spacing-step" value={String(gap)} onValueChange={next => setGap(Number(next))}>
        {spacingSteps.map(([size, use]) => <label key={size} className="spacing-row" onFocus={event => {
          // Keyboard navigation cannot see the sticky example covering a row.
          const preview = specimen.current
          if (!preview || getComputedStyle(preview).position !== "sticky") return
          const overlap = preview.getBoundingClientRect().bottom - event.currentTarget.getBoundingClientRect().top
          if (overlap > 0) window.scrollBy({ top: -overlap - 4, behavior: "instant" })
        }}>
          <span><RadioGroupItem value={String(size)} />{size} px</span>
          <i aria-hidden="true" style={{ width: size }} />
          <span>{use}</span>
        </label>)}
      </RadioGroup>
    </fieldset>
  </div>
}

export const SpacingStudies = () => <><SpacingScale /><Spacing /><Gutter /></>

function Inspector() {
  const [sample, change] = useState(1)
  const [wrap, setWrap] = useState(1)
  return <Study level="h2" title="Keep the version in sight" hint="Switch between sample lists. Try the long name in each layout. With an empty list, check whether the text explains what to do next.">
    <Options title="Sample list" values={["Short name", "Long name", "Empty"]} value={sample} change={change} />
    <Options title="Layout" values={["Single line", "Allow wrapping"]} value={wrap} change={setWrap} />
    <div className="try-sheet try-inspector" role="status" data-wrap={wrap === 1}>
      {sample === 2 ? <p>No skills installed. Choose a skill from the library to get started.</p> : <>
        <span>{sample === 0 ? "review" : "review-accessibility-before-publishing-a-release"}</span>
        <code>v1.2.0</code>
      </>}
    </div>
  </Study>
}

function useVersionCheck() {
  const [phase, setPhase] = useState("idle")
  const [version, setVersion] = useState("")
  const [duration, setDuration] = useState(0)
  useEffect(() => {
    if (phase !== "pending") return
    const timer = setTimeout(() => setPhase("done"), duration)
    return () => clearTimeout(timer)
  }, [phase, duration])
  function check(ms: number) {
    setDuration(ms)
    setPhase(/^\d+\.\d+\.\d+$/.test(version.trim()) ? "pending" : "error")
  }
  return { phase, version, check, edit(value: string) { setVersion(value); setPhase("idle") } }
}

function VersionForm({ mode, delay }: { mode: number, delay: number }) {
  const { phase, version, check, edit } = useVersionCheck()
  const pending = phase === "pending"
  return <form className="try-sheet try-form" onSubmit={e => {
      e.preventDefault()
      if (!pending) check(delay ? 3000 : 600)
    }}>
      <Label htmlFor="sample-version">Version</Label>
      <div><Input id="sample-version" value={version} readOnly={pending} aria-invalid={phase === "error"}
        aria-describedby="sample-result" onChange={e => edit(e.target.value)} />
        <Button type="submit" disabled={pending}>{pending && mode ? "Checking…" : "Check"}</Button>
      </div>
      <VersionResult phase={phase} mode={mode} />
      <small>Example only. Nothing leaves this page.</small>
    </form>
}

function VersionResult({ phase, mode }: { phase: string, mode: number }) {
  return <p role="status" id="sample-result" data-reserve={mode === 1}>
    {phase === "error" && "Enter three numbers separated by dots, e.g. 1.2.0."}
    {phase === "pending" && <span className={mode ? "" : "try-hidden"}>Checking the version format…</span>}
    {phase === "done" && "✓ Version format accepted."}
  </p>
}

export function ComponentPractice() {
  const [mode, change] = useState(1)
  const [delay, setDelay] = useState(0)
  return <>
    <Inspector />
    <Study level="h2" title="Try a version check" hint="Local simulation. Submit a blank value, then try 1.2.0 with Enter. Compare the space below the field and the feedback during a slow check.">
      <Options title="Feedback" values={["Late message", "Reserved space"]} value={mode} change={change} />
      <Options title="Response time" values={["600 ms", "3 seconds"]} value={delay} change={setDelay} />
      <VersionForm mode={mode} delay={delay} />
    </Study>
  </>
}
