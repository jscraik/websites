import { useEffect, useRef, useState } from "react"
import { ArrowDownRightIcon, PauseIcon, PlayIcon, StepForwardIcon } from "lucide-react"
import { Button } from "@brainwav/brand-kit/ui/button"
import { Toggle } from "@brainwav/brand-kit/ui/toggle"
import { StudyChoice } from "../StudyChoice"
import { StudySettings } from "../StudySettings"
import { examples, palettes, record, shapes, surfaces, tips, type Recipe } from "./recipes"
import { useGradients } from "./playback"
import "./gradients.css"

type Preview = { recipe: Recipe, phone?: boolean }
type Controls = { motion: ReturnType<typeof useGradients>, text: boolean, toggle: (show: boolean) => void }

function Picture({ recipe, phone = false }: Preview) {
  const size = phone ? "App" : "Website"
  return <div className="gradient-print" data-format={size}>
    <canvas data-shape={recipe.shape} data-palette={recipe.palette} data-surface={recipe.surface} role="img"
      aria-label={[size, recipe.palette, recipe.shape, recipe.surface].join(" · ")} />
    <span className="gradient-title" aria-hidden="true">Build with <b>AI</b>.<br />Know what worked.</span>
  </div>
}

function Options({ text, toggle, motion }: Controls) {
  const { failed, player, playing, quiet, run } = motion
  return <div className="gradient-tools">
    <Toggle pressed={text} onPressedChange={toggle} variant="filled">Sample text</Toggle>
    {failed ? <span role="status">WebGL unavailable. Showing simplified stills.</span>
      : quiet ? <Button variant="outline" onClick={() => player?.step()}><StepForwardIcon />Step one second</Button>
      : <Button variant="outline" onClick={() => run(!playing)}>
        {playing ? <><PauseIcon />Pause motion</> : <><PlayIcon />Play motion</>}
      </Button>}
  </div>
}

function Gallery({ choose }: { choose?: (value: Recipe) => void }) {
  return <div className="gradient-grid">
    {examples.map((example, i) => <figure key={example.name}>
      <figcaption><span><code>0{i + 1}</code><strong>{example.name}</strong></span>
        {choose && <Button variant="link" aria-label={"Adjust " + example.name} onClick={() => choose(example)}>Adjust <ArrowDownRightIcon /></Button>}
      </figcaption>
      <div className="gradient-pair"><Picture recipe={example} /><Picture recipe={example} phone /></div>
      <p>{example.detail}</p>
    </figure>)}
  </div>
}

type MixerProps = Controls & { recipe: Recipe, mix: (value: Recipe) => void }

function RecipeControls({ recipe, mix }: MixerProps) {
  return <div className="gradient-inputs">
    <StudyChoice label="Colour" items={[...palettes]} value={recipe.palette}
      choose={palette => mix({ ...recipe, palette: palette as Recipe["palette"] })} />
    <StudyChoice label="Shape" items={[...shapes]} value={recipe.shape}
      choose={shape => mix({ ...recipe, shape: shape as Recipe["shape"] })} />
    <StudyChoice label="Surface" items={[...surfaces]} value={recipe.surface}
      choose={surface => mix({ ...recipe, surface: surface as Recipe["surface"] })} />
    <p role="status">{tips[recipe.surface]}</p>
  </div>
}

function Mixer(props: MixerProps) {
  const [format, choose] = useState("Website")
  const { recipe, motion } = props
  useEffect(() => { if (!motion.failed) motion.player?.refresh() }, [recipe, format, motion.player, motion.failed])
  return <div className="gradient-mixer">
    <div className="gradient-proof"><Picture recipe={recipe} phone={format === "App"} /></div>
    <div className="gradient-edits">
      <div className="gradient-options"><StudyChoice label="Preview" items={["Website", "App"]} value={format} choose={choose} />
        <Options {...props} /></div>
      <RecipeControls {...props} />
      <StudySettings title="Colour stops and settings" fields={record(recipe, motion.inks, format)} />
    </div>
  </div>
}

export default function Gradients() {
  const motion = useGradients()
  const [recipe, mix] = useState<Recipe>(examples[0])
  const [text, toggle] = useState(false)
  const target = useRef<HTMLHeadingElement>(null)
  const adjust = (value: Recipe) => { mix(value); target.current?.focus({ preventScroll: true }); target.current?.scrollIntoView() }
  const controls = { motion, text, toggle }
  return <div className="gradients" ref={motion.root} data-text={text} data-failed={motion.failed}>
    <div className="gradient-options"><p>Each pair shows a website and an app. Try the headline on both. Keep the bright edge clear of the words.</p>
      <Options {...controls} /></div>
    <Gallery choose={motion.failed ? undefined : adjust} />
    <h3 tabIndex={-1} ref={target} id="gradient-mixer">Mix a gradient</h3>
    <Mixer {...controls} recipe={recipe} mix={mix} />
  </div>
}
