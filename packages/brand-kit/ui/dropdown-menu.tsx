import type { ComponentProps } from "react"
import { DropdownMenu as Menu } from "radix-ui"
import { cn } from "../lib/utils"

const DropdownMenu = Menu.Root
const DropdownMenuTrigger = Menu.Trigger

function DropdownMenuContent({ className, sideOffset = 6, ...props }: ComponentProps<typeof Menu.Content>) {
  return <Menu.Portal>
    <Menu.Content data-slot="dropdown-menu-content" sideOffset={sideOffset} collisionPadding={12}
      className={cn("z-50 min-w-44 max-h-(--radix-dropdown-menu-content-available-height) overflow-auto",
        "bg-background text-foreground rounded-md border p-1 shadow-(--bw-shadow-floating) origin-(--radix-dropdown-menu-content-transform-origin)",
        "motion-safe:data-[state=open]:animate-in motion-safe:data-[state=open]:fade-in-0 motion-safe:data-[state=open]:zoom-in-95 motion-safe:duration-150",
        className)} {...props} />
  </Menu.Portal>
}

function DropdownMenuItem({ className, ...props }: ComponentProps<typeof Menu.Item>) {
  return <Menu.Item data-slot="dropdown-menu-item"
    className={cn("relative flex min-h-11 cursor-pointer items-center gap-2 rounded-sm px-3 text-sm outline-none",
      "focus:bg-accent focus:text-accent-foreground focus-visible:outline-2 focus-visible:outline-ring [&_svg]:size-4", className)}
    {...props} />
}

export { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem }
