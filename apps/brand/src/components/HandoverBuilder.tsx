import { useState } from "react"
import { Button } from "@brainwav/brand-kit/ui/button"
import { CopyButton } from "@brainwav/brand-kit/ui/copy-button"

const places = [
  ["Local", "On your own computer"],
  ["Installed", "Set up the way other people get it"],
  ["Hosted", "Running online"],
  ["Released", "The version everyone can use"],
]
const list = (names: string[]) => new Intl.ListFormat("en-GB").format(names.map((name) => name.toLowerCase()))

// Writes the handover from what has passed, and never claims a place that has not been checked.
export function handover(passed: string[]) {
  const names = places.map(([name]) => name), done = names.filter((name) => passed.includes(name)), open = names.filter((name) => !passed.includes(name))
  return [
    "I changed the package description.",
    done.length ? `The ${list(done)} ${done.length > 1 ? "checks" : "check"} passed.` : "Nothing has been checked yet.",
    open.length ? `The ${list(open)} ${open.length > 1 ? "versions are" : "version is"} untested.` : "",
    open.length ? `Next, check the ${open[0].toLowerCase()} version.` : "Nothing is left to check.",
  ].filter(Boolean).join(" ")
}

export default function HandoverBuilder() {
  const [passed, setPassed] = useState(["Local"])
  const text = handover(passed)
  return (
    <div className="ch-build">
      <ul>
        {places.map(([name, where]) => {
          const on = passed.includes(name)
          return (
            <li key={name} className={on ? "paint blue" : undefined}>
              <strong>{name}</strong>
              <span>{where}</span>
              <Button variant="secondary" onClick={() => setPassed(on ? passed.filter((other) => other !== name) : [...passed, name])}><span className="sr-only">{name}: </span>{on ? "✓ Passed" : "○ Untested"}</Button>
            </li>
          )
        })}
      </ul>
      <div className="says paint ink"><p role="status">{text}</p></div>
      <CopyButton text={text} label="Copy handover" />
    </div>
  )
}
