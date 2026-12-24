import { useEffect, useRef, useState } from "react"
import { BorderBeam } from "border-beam"
import { BotAvatar } from "bot-avatars"
import { DistortionWave } from "distortion-waves"
import { MetalFx } from "metal-fx"
import { ThinkingOrb } from "thinking-orbs"
import { useBrandColours } from "./brand-colours"
import { Button } from "@brainwav/brand-kit/ui/button"

const stages = {
  ready: { bot: "sleeping", orb: "breathing", title: "Ready to check", text: "Three checks are waiting. Nothing has run yet." },
  reading: { bot: "working", orb: "searching", title: "Reading SKILL.md", text: "Step 1 of 2. You can carry on working." },
  running: { bot: "working", orb: "solving", title: "Running 3 checks", text: "Step 2 of 2. The result will show here." },
  done: { bot: "default", orb: "breathing", title: "2 passed, 1 to fix", text: "" },
} as const
const results = [["✓", "The name matches its folder"], ["✓", "Every link opens"], ["✕", "One example is out of date. Update it, then check again."]]

// A sample task. Each effect says one thing, and stops when that thing is no longer true.
export default function AgentCheck() {
  const colours = useBrandColours("ai-orange", "blue", "ink")
  const [stage, setStage] = useState<keyof typeof stages>("ready"), [theme, setTheme] = useState<"light" | "dark">("light")
  const [calm, setCalm] = useState(false), [near, setNear] = useState(false), button = useRef<HTMLButtonElement>(null)
  const { bot, orb, title, text } = stages[stage], busy = stage === "reading" || stage === "running"

  useEffect(() => {
    if (!busy) return
    const timer = setTimeout(() => setStage(stage === "reading" ? "running" : "done"), 2200)
    return () => clearTimeout(timer)
  }, [stage, busy])
  useEffect(() => {
    const root = document.documentElement, read = () => setTheme(getComputedStyle(root).colorScheme.includes("dark") ? "dark" : "light")
    const watch = new MutationObserver(read)
    watch.observe(root, { attributes: true }); read()
    setCalm(matchMedia("(prefers-reduced-motion: reduce)").matches)
    return () => watch.disconnect()
  }, [])

  // The effects need the browser, so the page arrives with the words alone.
  if (!colours) return (
    <div className="ch-agent">
      <div className="bot" />
      <div>
        <div className="ch-task"><div className="view"><strong>{title}</strong><p>{text}</p></div></div>
        <Button variant="outline" className="mt-4" disabled>Check this skill</Button>
      </div>
    </div>
  )
  return (
    <div className="ch-agent">
      <div className="bot"><BotAvatar type="droid" state={bot} size={220} color={colours["ai-orange"]} ink={colours.ink} shading="plastic" glasses="shades" aria-hidden="true" /></div>
      <div>
        <BorderBeam active={busy} colorVariant="mono" theme={theme} size="md" >
          <DistortionWave revealed={stage === "done"} source={button} palette={colours.blue} type="vertical" className="ch-task"
            revealedContent={
              <div className="view" inert={stage !== "done"}>
                <strong>{stages.done.title}</strong>
                <ul>{results.map(([mark, result]) => <li key={result}><span>{mark}</span>{result}</li>)}</ul>
              </div>
            }>
            <div className="view" inert={stage === "done"}>
              <ThinkingOrb state={orb} size={64} theme={theme} color={theme === "dark" ? colours.blue : undefined} paused={!busy} aria-hidden="true" />
              <strong>{title}</strong>
              <p>{text}</p>
            </div>
          </DistortionWave>
        </BorderBeam>
        <p className="sr-only" role="status">{busy || stage === "done" ? title : ""}</p>
        {/* The shine answers a mouse or the keyboard, so it is still until one arrives. */}
        <MetalFx preset="silver" theme={theme} paused={!near || busy || calm} className="mt-4">
          <Button ref={button} variant="outline" aria-disabled={busy} onPointerEnter={(event) => event.pointerType === "mouse" && setNear(true)} onPointerLeave={() => setNear(false)} onFocus={(event) => event.target.matches(":focus-visible") && setNear(true)} onBlur={() => setNear(false)} onClick={() => !busy && setStage("reading")}>{busy ? "Checking…" : stage === "done" ? "Check again" : "Check this skill"}</Button>
        </MetalFx>
      </div>
    </div>
  )
}
