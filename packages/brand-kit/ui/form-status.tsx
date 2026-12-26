import * as React from "react"
import { CircleAlertIcon, CircleCheckIcon } from "lucide-react"
import { cn } from "../lib/utils"
import type { useForm } from "./use-form"

const icon = "mr-1.5 inline size-4 align-[-3px]"

/* What happened after sending. The line is always in the page, so screen readers announce it. */
export function FormStatus({ status, sent, failed, className }: {
  status: ReturnType<typeof useForm>["status"]
  sent: React.ReactNode
  failed: React.ReactNode
  className?: string
}) {
  return (
    <p role="status" className={cn("m-0 text-sm wrap-anywhere", className)}>
      {status === "sent" && <span data-slot="form-note" className="text-success"><CircleCheckIcon aria-hidden className={icon} />{sent}</span>}
      {status === "failed" && <span data-slot="form-note" className="text-destructive"><CircleAlertIcon aria-hidden className={icon} />{failed}</span>}
    </p>
  )
}
