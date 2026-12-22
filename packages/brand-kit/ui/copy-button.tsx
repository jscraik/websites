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
        {result === "Copied" ? <CheckIcon className="animate-in zoom-in-95 duration-150" /> : <CopyIcon />}
        {result || label}
      </Button>
      <span className="sr-only" role="status">{result}</span>
    </>
  )
}
