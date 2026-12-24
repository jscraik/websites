import * as React from "react"
import { CircleAlertIcon } from "lucide-react"
import { Label } from "./label"

type Control = { id: string; "aria-invalid": boolean; "aria-describedby": string }

/* A label, one control, and its hint or error directly underneath. */
export function Field({ label, hint, error, children }: {
  label: string
  hint?: string
  error?: string
  children: (control: Control) => React.ReactNode
}) {
  const id = React.useId()
  return (
    <div className="grid grid-cols-1 gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children({ id, "aria-invalid": Boolean(error), "aria-describedby": `${id}-note` })}
      {/* The line is always there, so an error never pushes the page down. */}
      <p id={`${id}-note`} aria-live="polite" className={`m-0 min-h-5 text-sm wrap-anywhere ${error ? "text-destructive" : "text-muted-foreground"}`}>
        {error && <CircleAlertIcon aria-hidden className="mr-1.5 inline size-4 align-[-3px]" />}
        {error || hint}
      </p>
    </div>
  )
}
