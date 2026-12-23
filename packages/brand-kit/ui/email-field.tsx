import { CircleCheckIcon, LoaderCircleIcon } from "lucide-react"
import { Button } from "./button"
import { Field } from "./field"
import { Input } from "./input"
import { emailError, useForm, useReady } from "./use-form"

/* Without `onSubmit` nothing is sent: the field only checks the address. */
export function EmailField({ label = "Email address", button = "Check email", hint, done = "That address looks right. Nothing was sent.", onSubmit }: {
  label?: string
  button?: string
  hint?: string
  done?: string
  onSubmit?: (email: string) => unknown
}) {
  const form = useForm({
    initial: { email: "" },
    validate: ({ email }): { email?: string } => (emailError(email) ? { email: emailError(email) } : {}),
    onSubmit: ({ email }) => onSubmit?.(email.trim()),
  })
  const ready = useReady()
  const sending = form.status === "sending"

  return (
    <form noValidate onSubmit={form.submit} className="grid grid-cols-1 gap-2">
      <Field label={label} hint={hint} error={form.error("email")}>
        {(control) => (
          <div className="flex flex-wrap gap-3">
            <Input {...control} name="email" type="email" enterKeyHint="send" autoComplete="email" autoCapitalize="none" spellCheck={false}
              value={form.values.email} onChange={(event) => form.set("email", event.target.value)} onBlur={() => form.blur("email")}
              className="min-w-0 grow basis-48 bg-card" />
            <Button type="submit" disabled={!ready} aria-disabled={sending || undefined} className="min-w-32">
              {form.busy && <LoaderCircleIcon className="motion-safe:animate-spin" />}
              {form.busy ? "Sending…" : button}
            </Button>
          </div>
        )}
      </Field>
      <p role="status" className="m-0 min-h-5 text-sm wrap-anywhere text-success">
        {form.status === "sent" && <span data-slot="form-note"><CircleCheckIcon aria-hidden className="mr-1.5 inline size-4 align-[-3px]" />{done}</span>}
        {form.status === "failed" && <span data-slot="form-note" className="text-destructive">That didn’t send. Try again.</span>}
      </p>
    </form>
  )
}
