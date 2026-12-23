import { useState } from "react"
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
  const [view, setView] = useState(yours)
  // The examples cannot be typed over, so looking at one never costs you what you wrote.
  const [draft, setDraft] = useState("")
  const text = examples[view] ?? draft
  const { empty, found, long } = checkVoice(text, avoid)
  const notes = [
    found.length > 0 && `Leave out: ${found.join(", ")}.`,
    ...long.map((count) => `One sentence has ${count} words. Use 20 words or fewer.`),
  ].filter(Boolean)
  return (
    <div className="grid gap-3">
      <ToggleGroup type="single" variant="filled" spacing={1} value={view} onValueChange={(next) => next && setView(next)} aria-label="Text to check" className="flex-wrap">
        {[yours, ...Object.keys(examples)].map((name) => <ToggleGroupItem key={name} value={name}>{name}</ToggleGroupItem>)}
      </ToggleGroup>
      <Label htmlFor="voice-text">{view}</Label>
      <Textarea id="voice-text" value={text} readOnly={view !== yours} onChange={(event) => setDraft(event.target.value)} aria-describedby="voice-result" />
      <div className="voice-result" id="voice-result" role="status">
        {empty ? <p>Type a sentence to check it, or choose an example.</p>
          : notes.length ? notes.map((note, index) => <p key={index}>✕ {note}</p>)
          : <p>✓ No words to leave out, and every sentence is 20 words or fewer. Now read it aloud.</p>}
      </div>
      <p className="note">Your words stay on this page, and choosing an example keeps them.</p>
    </div>
  )
}
