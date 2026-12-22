import * as React from "react"
import { Button } from "./button"
import { Input } from "./input"
import { Label } from "./label"

/* Without `action` nothing is sent: the field only checks the address. */
export function EmailField({ label = "Email address", button = "Check email", note = "", action }: { label?: string; button?: string; note?: string; action?: string }) {
  const id = React.useId()
  // With no action, pressing before React loads would put the address in the URL.
  const [ready, setReady] = React.useState(false)
  React.useEffect(() => setReady(true), [])
  const [state, setState] = React.useState<"idle" | "ok" | "bad">("idle")

  function submit(event: React.FormEvent<HTMLFormElement>) {
    const field = event.currentTarget.elements.namedItem("email") as HTMLInputElement
    const ok = field.validity.valid && /\.[^@.]+$/.test(field.value)
    if (!ok || !action) event.preventDefault()
    setState(ok ? "ok" : "bad")
  }

  const message = state === "bad" ? "Enter an email address like name@example.com."
    : state === "ok" ? (action ? "Sending…" : "That address looks right. Nothing was sent.")
    : note

  return (
    <form action={action} method={action ? "post" : undefined} noValidate onSubmit={submit} className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex flex-wrap gap-3">
        <Input id={id} name="email" type="email" autoComplete="email" required aria-invalid={state === "bad"} aria-describedby={`${id}-message`} className="min-w-48 flex-1 bg-card" />
        <Button type="submit" disabled={!action && !ready}>{button}</Button>
      </div>
      <p id={`${id}-message`} role="status" className={state === "bad" ? "text-sm text-destructive" : state === "ok" ? "text-sm text-success" : "text-sm text-muted-foreground"}>{message}</p>
    </form>
  )
}
