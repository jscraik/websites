import { useState } from "react"
import { useMicrophone, VoiceBeam } from "voice-glow"
import { useBrandColours } from "./brand-colours"
import { Button } from "@brainwav/brand-kit/ui/button"
import { Label } from "@brainwav/brand-kit/ui/label"
import { Textarea } from "@brainwav/brand-kit/ui/textarea"
import { ToggleGroup, ToggleGroupItem } from "@brainwav/brand-kit/ui/toggle-group"
import { checkVoice } from "./voice-check"

const examples: Record<string, string> = {
  "Vague example": "Unlock seamless skill checks with our game-changing workflow.",
  "Clear example": "The package check passed locally. The installed copy still needs a test.",
}
const yours = "Your sentence"

export default function VoiceCheck({ avoid }: { avoid: string[] }) {
  const mic = useMicrophone(), live = mic.state === "live", colours = useBrandColours("blue")
  const [view, setView] = useState(yours)
  // The examples cannot be typed over, so looking at one never costs you what you wrote.
  const [draft, setDraft] = useState("")
  const text = examples[view] ?? draft
  const { empty, found, long } = checkVoice(text, avoid)
  const notes = [
    found.length > 0 && `Leave out: ${found.join(", ")}.`,
    ...long.map((count) => `One sentence has ${count} words. Use 20 words or fewer.`),
  ].filter(Boolean)
  const box = <Textarea id="voice-text" value={text} readOnly={view !== yours} onChange={(event) => setDraft(event.target.value)} aria-describedby="voice-result" />
  return (
    <div className="grid gap-3">
      <ToggleGroup type="single" variant="filled" spacing={1} value={view} onValueChange={(next) => next && setView(next)} aria-label="Text to check" className="flex-wrap">
        {[yours, ...Object.keys(examples)].map((name) => <ToggleGroupItem key={name} value={name}>{name}</ToggleGroupItem>)}
      </ToggleGroup>
      <Label htmlFor="voice-text">{view}</Label>
      {/* One colour only: blue and orange blended together make a pink that is not ours. */}
      {colours ? <VoiceBeam stream={mic.stream} active={live} colors={Array(7).fill(colours.blue)} bandColors={{ core: colours.blue, above: colours.blue, mid: colours.blue, below: colours.blue }} bandAberration={0} staticColors theme="auto">{box}</VoiceBeam> : box}
      <div className="voice-result" id="voice-result" role="status">
        {empty ? <p>Type a sentence to check it, or choose an example.</p>
          : notes.length ? notes.map((note, index) => <p key={index}>✕ {note}</p>)
          : <p>✓ No words to leave out, and every sentence is 20 words or fewer. Now read it aloud.</p>}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" aria-pressed={live} onClick={() => (live ? mic.stop() : void mic.start())}>{live ? "Stop listening" : "Read it aloud"}</Button>
        <p className="note" role="status">{live ? "Listening. The glow follows your voice." : !colours || mic.state === "idle" ? "Uses your microphone to follow your voice. Nothing is recorded or sent." : mic.state === "requesting" ? "Your browser will ask to use the microphone." : "The microphone is not available. You can still read it aloud."}</p>
      </div>
      <p className="note">Your words stay on this page, and choosing an example keeps them.</p>
    </div>
  )
}
