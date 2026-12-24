import * as React from "react"

/* Errors appear when you leave a field or press send, then clear as you fix them. */
export type Errors<T> = Partial<Record<keyof T, string>>
type Status = "idle" | "sending" | "sent" | "failed"

export function useForm<T extends Record<string, string | boolean>>({ initial, validate, onSubmit, keep = false }: {
  initial: T
  validate: (values: T) => Errors<T>
  onSubmit: (values: T) => unknown
  /* For settings: what was saved stays in the form. */
  keep?: boolean
}) {
  const [values, setValues] = React.useState(initial)
  const [shown, setShown] = React.useState<Partial<Record<keyof T, boolean>>>({})
  const [status, setStatus] = React.useState<Status>("idle")
  const [busy, setBusy] = React.useState(false)
  const sending = React.useRef(false)
  const errors = validate(values)

  function set<K extends keyof T>(name: K, value: T[K]) {
    setValues((current) => ({ ...current, [name]: value }))
    if (status !== "sending") setStatus("idle")
  }

  /* An empty field someone only tabbed through is not an error yet. */
  function blur(name: keyof T) {
    if (values[name] && errors[name]) setShown((current) => ({ ...current, [name]: true }))
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending.current) return
    const form = event.currentTarget
    const wrong = (Object.keys(errors) as (keyof T)[]).filter((name) => errors[name])
    if (wrong.length) {
      setShown((current) => ({ ...current, ...Object.fromEntries(wrong.map((name) => [name, true])) }))
      const first = Array.from(form.elements).find((el) => wrong.includes(el.getAttribute("name") as keyof T))
      ;(first as HTMLElement | undefined)?.focus()
      return
    }
    sending.current = true
    setStatus("sending")
    // A quick reply shows no spinner. Once one appears it stays 300 ms, so it never blinks.
    let since = 0
    const late = setTimeout(() => { since = Date.now(); setBusy(true) }, 150)
    const settle = async () => {
      clearTimeout(late)
      if (since) await new Promise((resolve) => setTimeout(resolve, 300 - (Date.now() - since)))
    }
    try {
      try { await onSubmit(values) } finally { await settle() }
      // Clear what was sent, so it cannot go twice. Anything typed since then stays.
      if (!keep) setValues((current) => (current === values ? initial : current))
      setShown({})
      setStatus("sent")
    } catch {
      setStatus("failed")
    } finally {
      setBusy(false)
      sending.current = false
    }
  }

  return {
    values, status, set, blur, submit,
    /* Show "Sending…" while this is true. Mark the button `aria-disabled`, not `disabled`, while `status === "sending"`, so it keeps focus. */
    busy,
    error: (name: keyof T) => (shown[name] ? errors[name] : undefined),
  }
}

/* False until React loads. Submit stays disabled till then, or a press would send the fields in the URL. */
export function useReady() {
  const [ready, setReady] = React.useState(false)
  React.useEffect(() => setReady(true), [])
  return ready
}

export const emailError = (value: string) =>
  !value.trim() ? "Enter your email address."
    : /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(value.trim()) ? undefined
    : "Enter an email address like name@example.com."
