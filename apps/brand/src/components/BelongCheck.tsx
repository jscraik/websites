import { useState } from "react"
import { ToggleGroup, ToggleGroupItem } from "@brainwav/brand-kit/ui/toggle-group"

const endings = {
  Resume: { can: "open the last decision and carry on.", fits: true },
  Direct: { can: "choose what the agent changes next.", fits: true },
  Verify: { can: "see which version passed.", fits: true },
  "Uses AI": { can: "say that it uses AI.", fits: false },
}
type Ending = keyof typeof endings

export default function BelongCheck() {
  const [picked, setPicked] = useState<Ending>("Verify")
  const { can, fits } = endings[picked]
  return (
    <div className="ch-belong" data-fits={fits}>
      <p className="says" aria-live="polite">After using it, I can <strong>{can}</strong></p>
      <p className="answer" role="status">{fits ? `✓ It belongs. It helps someone ${picked.toLowerCase()} software work. Now point to the screen, file or command that proves it.` : "✕ Not yet. This says what is inside, not what someone can do. Keep working on the description."}</p>
      <ToggleGroup type="single" variant="filled" spacing={1} value={picked} onValueChange={(next) => next && setPicked(next as Ending)} aria-label="Ways to finish the sentence" className="flex-wrap">
        {Object.keys(endings).map((name) => <ToggleGroupItem key={name} value={name}>{name}</ToggleGroupItem>)}
      </ToggleGroup>
    </div>
  )
}
