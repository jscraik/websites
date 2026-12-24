import * as React from "react"
import { cn } from "../lib/utils"

// Give it the words it stands in for. They are never seen, but they make it exactly the right size.
function Skeleton({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="skeleton"
      aria-hidden="true"
      className={cn("rounded-sm box-decoration-clone select-none", className)}
      {...props}
    />
  )
}

export { Skeleton }
