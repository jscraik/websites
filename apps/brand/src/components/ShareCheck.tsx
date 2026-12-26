import { useState } from "react"
import { Checkbox } from "@brainwav/brand-kit/ui/checkbox"

// The chapter's own list, to tick off. The picture fills in from left to right as you go.
export default function ShareCheck({ items, picture }: { items: string[][]; picture: string }) {
  const [done, setDone] = useState<number[]>([])
  const left = items.length - done.length
  return (
    <div className="ch-share">
      <ul>
        {items.map(([first, rest], index) => (
          <li key={first}>
            <label>
              <Checkbox checked={done.includes(index)} onCheckedChange={(on) => setDone(on ? [...done, index] : done.filter((other) => other !== index))} />
              <span><strong>{first}</strong>{rest && <> {rest}</>}</span>
            </label>
          </li>
        ))}
      </ul>
      <div className="tick paint orange">
        <div aria-hidden="true">
          <img src={picture} width="1152" height="864" alt="" />
          <img src={picture} width="1152" height="864" alt="" style={{ clipPath: `inset(0 ${(left / items.length) * 100}% 0 0)` }} />
        </div>
        <p role="status">{left ? `${left} left to check` : "Ready to share"}</p>
      </div>
    </div>
  )
}
