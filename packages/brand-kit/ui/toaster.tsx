import { AlertTriangleIcon, CheckIcon, InfoIcon, Loader2Icon, XIcon } from "lucide-react"
import { Toaster as Sonner, type ToasterProps } from "sonner"

// Mount once, near the root. Call toast() from "sonner". Colours live in theme.css and follow the theme.
export function Toaster(props: ToasterProps) {
  return (
    <Sonner
      position="bottom-right"
      duration={4000}
      closeButton
      icons={{
        success: <CheckIcon size={16} className="text-(--bw-ok)" />,
        error: <XIcon size={16} className="text-(--bw-bad)" />,
        warning: <AlertTriangleIcon size={16} className="text-(--bw-warn)" />,
        info: <InfoIcon size={16} />,
        loading: <Loader2Icon size={16} className="motion-safe:animate-spin" />,
      }}
      {...props}
      className={["bw-toaster", props.className].filter(Boolean).join(" ")}
    />
  )
}
