// All names, counts and activities in these examples are fixtures.
export const proofs = [
  { name: "Tide", status: "Checked", day: "Mon", colour: "blue" },
  { name: "Index", status: "Draft", day: "Tue", colour: "ink" },
  { name: "Orbit", status: "Draft", day: "Fri", colour: "orange" },
  { name: "Lines", status: "Checked", day: "Mon", colour: "ink" },
  { name: "Signal", status: "Checked", day: "Wed", colour: "orange" },
  { name: "Relay", status: "Draft", day: "Thu", colour: "blue" },
] as const

export const team = [
  { name: "Kit West", role: "Design", minutes: 17, status: "Review" },
  { name: "Asha Shah", role: "Type", minutes: 3, status: "Ready" },
  { name: "Lou Ellis", role: "Print", minutes: 8, status: "Review" },
  { name: "Mo Reid", role: "Colour", minutes: 32, status: "Ready" },
]

export type SortKey = "name" | "minutes" | "status"
export function sortedBy(key: SortKey, reverse: boolean) {
  return [...team].sort((a, b) => {
    const order = key === "minutes" ? a.minutes - b.minutes : a[key].localeCompare(b[key], "en-GB")
    return reverse ? -order : order
  })
}

export function flip<T>(values: T[], entry: T) {
  return values.includes(entry) ? values.filter(value => value !== entry) : [...values, entry]
}

export function checkFile(file: Pick<File, "name" | "size">) {
  if (!/\.(png|jpe?g|pdf)$/i.test(file.name)) return "Choose a PNG, JPEG or PDF."
  if (file.size < 1) return "This file is empty. Try another."
  return file.size > 10_000_000 ? "Choose a file of 10 MB or less." : ""
}

export function timeText(seconds: number) {
  return [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, "0")).join(":")
}

export function monthFor(offset: number) {
  const date = new Date(Date.UTC(2027, offset, 1))
  const length = new Date(Date.UTC(2027, offset + 1, 0)).getUTCDate()
  const skip = (date.getUTCDay() + 6) % 7
  const label = date.toLocaleDateString("en-GB", { timeZone: "UTC", month: "long", year: "numeric" })
  return { length, label, skip, dates: Array.from({ length }, (_, i) => i + 1) }
}

export function nextDay(offset: number, day: number, delta: number) {
  const date = new Date(Date.UTC(2027, offset, day + delta))
  return { offset: (date.getUTCFullYear() - 2027) * 12 + date.getUTCMonth(), day: date.getUTCDate() }
}

export const demoCode = "264108"
export function codeState(text: string) {
  if (!/^\d{6}$/.test(text)) return "Enter all six digits."
  return text === demoCode ? "" : "That code didn’t match. Use the sample above."
}
