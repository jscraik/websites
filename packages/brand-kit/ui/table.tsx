import type { ComponentProps } from "react"
import { cn } from "../lib/utils"

// Give the overflow region a name and a keyboard stop so its columns can be scrolled.
function Table({ label, className, ...props }: ComponentProps<"table"> & { label: string }) {
  return <div data-slot="table-container" role="region" aria-label={label} tabIndex={0}
    className="relative w-full overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
    <table data-slot="table" className={cn("w-full caption-bottom text-sm tabular-nums", className)} {...props} />
  </div>
}

function TableHeader(props: ComponentProps<"thead">) {
  return <thead data-slot="table-header" {...props} />
}

function TableBody(props: ComponentProps<"tbody">) {
  return <tbody data-slot="table-body" {...props} />
}

function TableRow({ className, ...props }: ComponentProps<"tr">) {
  return <tr data-slot="table-row" className={cn("border-b data-[state=selected]:bg-muted", className)} {...props} />
}

function TableHead({ className, ...props }: ComponentProps<"th">) {
  return <th data-slot="table-head" className={cn("text-left align-middle font-medium", className)} {...props} />
}

function TableCell({ className, ...props }: ComponentProps<"td">) {
  return <td data-slot="table-cell" className={cn("align-middle", className)} {...props} />
}

export { Table, TableHeader, TableBody, TableRow, TableHead, TableCell }
