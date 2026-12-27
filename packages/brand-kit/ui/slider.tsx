import * as React from "react"
import { Slider as SliderPrimitive } from "radix-ui"
import { cn } from "../lib/utils"

// The accessible name and units belong on each focusable thumb.
export function Slider({
  className, value, defaultValue, min = 0, max = 100,
  "aria-label": label, "aria-valuetext": text, ...props
}: React.ComponentProps<typeof SliderPrimitive.Root>) {
  const thumbs = value ?? defaultValue ?? [min]
  return (
    <SliderPrimitive.Root
      data-slot="slider"
      className={cn("relative flex h-11 w-full touch-none items-center select-none data-disabled:opacity-50", className)}
      value={value} defaultValue={defaultValue} min={min} max={max} {...props}
    >
      <SliderPrimitive.Track data-slot="slider-track" className="relative h-2 grow overflow-hidden rounded-full before:absolute before:inset-x-0 before:inset-y-0.5 before:rounded-full before:bg-muted-foreground/70">
        <SliderPrimitive.Range data-slot="slider-range" className="absolute h-full bg-ring" />
      </SliderPrimitive.Track>
      {thumbs.map((_, index) => (
        <SliderPrimitive.Thumb
          key={index}
          data-slot="slider-thumb"
          aria-label={label}
          aria-valuetext={text}
          className="block size-5 shrink-0 cursor-pointer rounded-full border-2 border-ring bg-background focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring disabled:cursor-not-allowed"
        />
      ))}
    </SliderPrimitive.Root>
  )
}
