import * as React from "react"
import { cn } from "../lib/utils"

/* A number picked by feel from a range. Say the value and its unit in the label. */
export function Slider({ className, ...props }: Omit<React.ComponentProps<"input">, "type">) {
  return (
    <input
      type="range"
      data-slot="slider"
      className={cn(
        "m-0 h-11 w-full cursor-pointer accent-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}
