import * as React from "react"
import { CheckIcon, CopyIcon } from "lucide-react"
import { Button } from "./button"

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [result, setResult] = React.useState("")
  const timer = React.useRef<number>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])

  async function copy() {
    let next = "Copied"
    try { await navigator.clipboard.writeText(text) } catch { next = "Couldn’t copy" }
    setResult(next)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setResult(""), 1500)
  }

  return (
    <>
      <Button variant="outline" onClick={copy}>
        {/* Every state shares one cell, so the button is as wide as the longest and never jumps. */}
        <span className="grid">
          {[label, "Copied", "Couldn’t copy"].map((text) => (
            <span key={text} className={`col-start-1 row-start-1 flex items-center justify-center gap-2 ${text === (result || label) ? "" : "invisible"}`}>
              {text === "Copied" ? <CheckIcon className={result === "Copied" ? "animate-in zoom-in-95 duration-150" : ""} /> : <CopyIcon />}
              {text}
            </span>
          ))}
        </span>
      </Button>
      <span className="sr-only" role="status">{result}</span>
    </>
  )
}
