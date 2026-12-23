import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "../lib/utils"
import { Slot } from "radix-ui"

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-sm font-medium max-w-full wrap-anywhere cursor-pointer aria-disabled:cursor-not-allowed aria-disabled:opacity-50 transition-[color,background-color,box-shadow,scale] active:scale-[.97] motion-reduce:active:scale-100 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-4 focus-visible:outline-ring disabled:pointer-events-none disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      // Drawn on a link, a filled or outlined button already looks pressable, so it has no underline.
      variant: {
        default: "[a]:no-underline bg-primary text-primary-foreground hover:bg-primary/90",
        destructive:
          "[a]:no-underline bg-destructive text-white hover:bg-destructive/90 dark:bg-(--bw-red-700) dark:hover:bg-(--bw-red-700)/90",
        outline:
          "[a]:no-underline border bg-background hover:bg-accent hover:text-accent-foreground",
        secondary:
          "[a]:no-underline bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost:
          "[a]:no-underline hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50",
        link: "text-foreground underline underline-offset-4",
      },
      // Two sizes on purpose: nothing goes under 44 px. A long label wraps and the button grows.
      size: {
        default: "min-h-11 px-4 py-2 has-[>svg]:px-3",
        icon: "size-11",
      },
    },
    // A text link sits flush with the words around it, and may wrap.
    compoundVariants: [
      { variant: "link", size: "default", class: "px-0 has-[>svg]:px-0 text-left" },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
}

// A link that looks like a button. It works in .tsx and .astro files. In .astro, Button with asChild loses its look.
function ButtonLink({
  className,
  variant = "default",
  size = "default",
  ...props
}: React.ComponentProps<"a"> & VariantProps<typeof buttonVariants>) {
  return (
    <a
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
}

export { Button, ButtonLink, buttonVariants }
