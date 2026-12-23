import * as React from "react"
import { LoaderCircleIcon, SendIcon } from "lucide-react"
import { Button } from "./button"
import { Checkbox } from "./checkbox"
import { Choice } from "./choice"
import { FormStatus } from "./form-status"
import { Field } from "./field"
import { Input } from "./input"
import { Textarea } from "./textarea"
import { emailError, useForm, useReady, type Errors } from "./use-form"

export type Enquiry = { name: string; email: string; message: string; copy: boolean }

function check({ name, email, message }: Enquiry) {
  const errors: Errors<Enquiry> = {}
  if (!name.trim()) errors.name = "Enter your name."
  if (emailError(email)) errors.email = emailError(email)
  if (message.trim().length < 10) errors.message = "Say a little more: at least 10 characters."
  return errors
}

/* `onSubmit` must send the enquiry and throw if it could not. */
export function EnquiryForm({ onSubmit, defaultValues, done = "Thanks. Your message was sent." }: {
  onSubmit: (enquiry: Enquiry) => unknown
  defaultValues?: Partial<Enquiry>
  done?: string
}) {
  const form = useForm<Enquiry>({ initial: { name: "", email: "", message: "", copy: false, ...defaultValues }, validate: check, onSubmit })
  const [keys, setKeys] = React.useState("Ctrl + Enter")
  React.useEffect(() => { if (/Mac|iPhone|iPad/.test(navigator.userAgent)) setKeys("⌘ + Enter") }, [])
  const ready = useReady()
  const sending = form.status === "sending"
  const bind = (name: "name" | "email" | "message") => ({
    name,
    value: form.values[name],
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => form.set(name, event.target.value),
    onBlur: () => form.blur(name),
    className: "bg-card",
  })

  return (
    <form noValidate onSubmit={form.submit} className="grid grid-cols-1 gap-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="Name" error={form.error("name")}>
          {(control) => <Input {...control} {...bind("name")} autoComplete="name" />}
        </Field>
        <Field label="Email address" error={form.error("email")}>
          {(control) => <Input {...control} {...bind("email")} type="email" autoComplete="email" autoCapitalize="none" spellCheck={false} />}
        </Field>
      </div>
      <Field label="What do you need?" hint={`${keys} sends.`} error={form.error("message")}>
        {(control) => (
          <Textarea {...control} {...bind("message")} rows={4}
            onKeyDown={(event) => {
              if (event.key === "Enter" && (event.metaKey || event.ctrlKey) && !event.repeat && !event.nativeEvent.isComposing) {
                event.preventDefault()
                event.currentTarget.form?.requestSubmit()
              }
            }} />
        )}
      </Field>
      <Choice control={<Checkbox checked={form.values.copy} onCheckedChange={(value) => form.set("copy", value === true)} />}>Send me a copy</Choice>
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" disabled={!ready} aria-disabled={sending || undefined} className="min-w-40">
          {form.busy ? <LoaderCircleIcon className="motion-safe:animate-spin" /> : <SendIcon />}
          {form.busy ? "Sending…" : "Send message"}
        </Button>
        <FormStatus status={form.status} sent={done} failed="That didn’t send. Your message is still here, so try again." />
      </div>
    </form>
  )
}
