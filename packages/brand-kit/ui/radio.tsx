import * as React from "react"
import { cn } from "../lib/utils"

/* One of several choices. A native radio, so arrow keys, forms and `:checked` styles work
   without scripts. Give every radio in a group the same `name`. */
export function Radio({ className, ...props }: Omit<React.ComponentProps<"input">, "type">) {
  return (
    <input
      type="radio"
      data-slot="radio"
      className={cn(
        "m-0 size-5 shrink-0 cursor-pointer accent-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-4 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}
