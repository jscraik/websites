import { memo, useCallback, useEffect, useMemo, useState } from "react"
import { ArrowRight } from "lucide-react"
import { StudyChoice } from "./StudyChoice"
import { StudySettings } from "./StudySettings"
import { Transport, useTimeline, type Timeline } from "./StudyTimeline"
import { StoryPrint } from "./StoryPrint"
import { timing } from "./study-playback"
import { comparisonFrame, roles, shots, storyRecord, type Story } from "./story-shots"
import "./story-study.css"

type Settings = { role: Story; weaker: boolean }
type Comparison = Settings & { compare: (other: boolean) => void }

function StoryFrame({ role, weaker, clock }: Settings & { clock: Timeline }) {
  const { alt, values, title, fps } = shots[role]
  return <div className="story-frame" ref={clock.print}>
    <StoryPrint role={role} ms={clock.time.milliseconds(clock.frame)} setting={values[Number(weaker)]} alt={alt[Number(weaker)]} />
    <div className="story-strip">
      <div className="story-title"><h3>{title}</h3><p className="art-note">{fps} fps</p></div>
      <Transport clock={clock} />
    </div>
  </div>
}

const Notes = memo(function Notes({ role, weaker, compare }: Comparison) {
  const shot = shots[role]
  return <div className="story-notes">
    <StudyChoice label="Compare" items={[shot.preferred, shot.alternative]} value={weaker ? shot.alternative : shot.preferred}
      choose={next => compare(next === shot.alternative)} />
    <div role="status" aria-atomic="true">
      <strong>{role === "Identity" && <>br<span className="bw-ai">AI</span>nwav · </>}{shot.caption}</strong>
      <p>{weaker ? shot.risk : shot.why}</p>
    </div>
    <a className="portrait-jump" href={shot.link}>{shot.action}<ArrowRight size={18} aria-hidden="true" /></a>
  </div>
})

const Recipe = memo(function Recipe({ role, weaker }: Settings) {
  return <div className="story-recipe">
    <StudySettings title="Shot notes and video prompt" fields={storyRecord(role, weaker)} />
    {import.meta.env.DEV && <a className="portrait-jump" href="/proto/animation/">Compare animation treatments <ArrowRight size={18} aria-hidden="true" /></a>}
  </div>
})

function useShot(role: Story) {
  const { fps, seconds } = shots[role]
  const time = useMemo(() => timing(fps, fps * seconds), [fps, seconds])
  return useTimeline(time, time.lastFrame / 6, time.lastFrame)
}

function StoryPlayer({ role }: { role: Story }) {
  const clock = useShot(role)
  const [weaker, set] = useState(false)
  const { seek } = clock
  const compare = useCallback((other: boolean) => {
    seek(comparisonFrame(role))
    set(other)
  }, [role, seek])
  return <>
    <StoryFrame role={role} weaker={weaker} clock={clock} />
    <Notes role={role} weaker={weaker} compare={compare} />
    <Recipe role={role} weaker={weaker} />
  </>
}

function StoryIndex() {
  return <ul className="story-index">
    {roles.map(role => <li key={role}>
      <strong>{role} · {shots[role].title}</strong>
      <p>{shots[role].why}</p>
      <a href={shots[role].link}>{shots[role].action}</a>
    </li>)}
  </ul>
}

function updateLink(next: string) {
  const url = new URL(location.href)
  url.searchParams.set("story", next.toLowerCase())
  url.hash = "animation-and-video"
  history.replaceState(history.state, "", url)
}

function linkedRole(): Story {
  const key = new URL(location.href).searchParams.get("story")
  return roles.find(item => item.toLowerCase() === key) ?? "Identity"
}

function useStory() {
  const [role, set] = useState<Story>("Identity")
  useEffect(() => {
    const restore = () => set(linkedRole())
    restore()
    window.addEventListener("popstate", restore)
    return () => window.removeEventListener("popstate", restore)
  }, [])
  function choose(next: string) {
    set(next as Story)
    updateLink(next)
  }
  return { role, choose }
}

export default function StoryStudy() {
  const { role, choose } = useStory()
  return <section className="story-study" id="animation-and-video" aria-labelledby="story-heading">
    <div className="story-intro">
      <h2 id="story-heading">Animation and video</h2>
      <StudyChoice label="Story" items={roles} value={role} choose={choose} />
    </div>
    <StoryPlayer key={role} role={role} />
    <StoryIndex />
  </section>
}
