import * as React from "react"
import { cn } from "../lib/utils"

/* A checkbox or radio with its words. The whole row presses it, gaps included. */
export function Choice({ control, hint, className, children, ...props }: React.ComponentProps<"label"> & {
  control: React.ReactNode
  hint?: React.ReactNode
}) {
  return (
    <label data-slot="choice" className={cn("flex min-h-11 cursor-pointer items-center gap-3 text-sm", className)} {...props}>
      {control}
      <span className="grid min-w-0 wrap-anywhere">
        <span>{children}</span>
        {hint && <span className="text-muted-foreground">{hint}</span>}
      </span>
    </label>
  )
}
