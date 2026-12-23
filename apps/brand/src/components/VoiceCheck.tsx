import { useState } from "react"
import { Button } from "@brainwav/brand-kit/ui/button"
import { Label } from "@brainwav/brand-kit/ui/label"
import { Textarea } from "@brainwav/brand-kit/ui/textarea"
import { checkVoice } from "./voice-check"

const vague = "Unlock seamless skill checks with our game-changing workflow."
const clear = "The package check passed locally. The installed copy still needs a test."

export default function VoiceCheck({ avoid }: { avoid: string[] }) {
  const [text, setText] = useState(vague)
  const { empty, found, long } = checkVoice(text, avoid)
  const notes = [
    found.length > 0 && `Leave out: ${found.join(", ")}.`,
    ...long.map((count) => `One sentence has ${count} words. Try to stay under 20.`),
  ].filter(Boolean)
  return (
    <div className="grid gap-3">
      <Label htmlFor="voice-text">Your sentence</Label>
      <Textarea id="voice-text" value={text} onChange={(event) => setText(event.target.value)} aria-describedby="voice-result" />
      <div className="voice-result" id="voice-result" role="status">
        {empty ? <p>Type a sentence to check it.</p>
          : notes.length ? notes.map((note, index) => <p key={index}>✕ {note}</p>)
          : <p>✓ No words to leave out, and no sentence over 20 words. Now read it aloud.</p>}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => setText(vague)}>Vague example</Button>
        <Button variant="outline" onClick={() => setText(clear)}>Clear example</Button>
      </div>
      <p className="note">Your words stay on this page.</p>
    </div>
  )
}
