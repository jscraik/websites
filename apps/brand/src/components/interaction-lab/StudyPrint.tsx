import { memo } from "react"
import { ArrowUpRight, Bookmark, BookmarkCheck, Pause, Play, StepForward } from "lucide-react"
import { Button } from "@brainwav/brand-kit/ui/button"
import { Slider } from "@brainwav/brand-kit/ui/slider"
import { Toggle } from "@brainwav/brand-kit/ui/toggle"
import { Example } from "./Example"
import { isAgent, isDiagram, linkTo, numberOf, provider, studies, type StudyId } from "./studies"
import { Sources } from "./Search"
import type { Catalogue } from "./references"
import { usePlate, type Plate } from "./use-print"
import type { Inks } from "./paper"
import type { Lab } from "./use-collection"

type Props = Pick<Lab, "adjust" | "pick"> & {
  id: StudyId; value: number; inks: Inks; kept: boolean; references: Catalogue[StudyId]; searching: boolean
}

function Heading({ id, kept, onPick }: { id: StudyId; kept: boolean; onPick: () => void }) {
  const { family, title } = studies[id]
  const Mark = kept ? BookmarkCheck : Bookmark
  const reference = isDiagram(id) ? " motion notes" : " reference on " + provider(id)
  return <div className="il-byline">
    <a href={linkTo(id)} target="_blank" rel="noreferrer" aria-label={family + reference}>
      <span aria-hidden="true">{numberOf(id)} / </span>{family}<ArrowUpRight size={16} aria-hidden="true" />
    </a>
    <Toggle variant="filled" pressed={kept} aria-label={"Keep " + title} onPressedChange={onPick}>
      <Mark aria-hidden="true" />{kept ? "Kept" : "Keep"}
    </Toggle>
  </div>
}

function Run({ plate, title }: { plate: Plate; title: string }) {
  const { quiet, playing, play } = plate
  const Icon = quiet ? StepForward : playing ? Pause : Play
  const action = quiet ? "Step" : playing ? "Pause" : "Play"
  return <Button variant="outline" aria-label={action + " " + title} onClick={play}>
    <Icon aria-hidden="true" />{action}
  </Button>
}

function Controls({ id, plate }: { id: StudyId; plate: Plate }) {
  const { dial, title } = studies[id]
  return <div className="il-tools">
    <Run plate={plate} title={title} />
    <div>
      <div className="il-meter"><span>{dial}</span><span>{plate.at}%</span></div>
      <Slider aria-label={title + " · " + dial} aria-valuetext={plate.at + "%"} min={0} max={100}
        value={[plate.at]} step={1} onValueChange={([n]) => plate.commit(n)} />
    </div>
  </div>
}

function Picture({ plate, id }: { plate: Plate; id: StudyId }) {
  const { title, action } = studies[id]
  return <div className="il-print">
    <canvas width="3" height="2" role="img" aria-label={title + ". " + action}
      ref={plate.sheet} {...plate.events} />
    {plate.failed && <p role="status">This browser couldn’t draw the print. Open its reference above.</p>}
  </div>
}

function DialPrint({ id, inks, kept, value, pick, adjust, references, searching }: Props) {
  const plate = usePlate(id, value, inks, next => adjust(id, next))
  const { title, action } = studies[id]
  const choose = () => { plate.reset(); pick(id, plate.at) }
  return <article className="il-study" aria-labelledby={"study-" + id}>
    <Heading id={id} kept={kept} onPick={choose} />
    <Picture id={id} plate={plate} />
    <div className="il-caption">
      <h2 id={"study-" + id}>{title}</h2>
      <p>{action}</p>
    </div>
    {!plate.failed && <Controls id={id} plate={plate} />}
    <Sources id={id} items={references} active={searching} />
  </article>
}

export const Print = memo(function Print(props: Props) {
  const { id, kept, value, inks, pick, adjust, references, searching } = props
  if (!isAgent(id)) return <DialPrint {...props} />
  return <article className="il-study" aria-labelledby={"study-" + id}>
    <Heading id={id} kept={kept} onPick={() => pick(id, value)} />
    <Example id={id} inks={inks} value={value} change={next => adjust(id, next)} />
    <Sources id={id} items={references} active={searching} />
  </article>
})
