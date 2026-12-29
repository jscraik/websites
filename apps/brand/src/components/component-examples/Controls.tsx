import { useEffect, useRef, useState } from "react"
import type { KeyboardEvent } from "react"
import { ChevronLeftIcon, ChevronRightIcon, MinusIcon, MoonIcon, PlusIcon, RotateCcwIcon,
  SunIcon, Volume2Icon, WifiIcon } from "lucide-react"
import { Button } from "@brainwav/brand-kit/ui/button"
import { Slider } from "@brainwav/brand-kit/ui/slider"
import { Toggle } from "@brainwav/brand-kit/ui/toggle"
import { priceLabel } from "../product-table/inventory"
import { Switch } from "./Browse"
import { monthFor, nextDay, timeText } from "./model"
import handover from "@brainwav/brand-kit/assets/opening-handover.png"

function Level({ label, value, set }: { label: string, value: number, set: (next: number) => void }) {
  return <div className="demo-level">
    <div className="demo-line spread"><span>{label}</span><code>{value}%</code></div>
    <Slider aria-label={label} aria-valuetext={value + "%"} min={0} max={100} value={[value]}
      onValueChange={([next]) => set(next)} />
  </div>
}

export function Desk() {
  const [light, set] = useState(72)
  const [volume, turn] = useState(40)
  const [online, connect] = useState(true)
  const [quiet, mute] = useState(false)
  return <div className="demo-stack">
    <div className="demo-line"><Toggle variant="filled" pressed={online} onPressedChange={connect}><WifiIcon />Wi-Fi</Toggle>
      <Toggle variant="filled" pressed={quiet} onPressedChange={mute}><MoonIcon />Quiet</Toggle></div>
    <div className="demo-line spread demo-desk" style={{ backgroundColor: "color-mix(in oklab,var(--bw-blue) " + light + "%,var(--bw-deep))" }}>
      <SunIcon aria-hidden="true" /><span>{online ? "Online" : "Offline"}</span>
      <span><Volume2Icon aria-hidden="true" /> {quiet || !volume ? "Off" : volume + "%"}</span></div>
    <Level label="Brightness" value={light} set={set} />
    <Level label="Volume" value={volume} set={v => { turn(v); mute(false) }} />
  </div>
}

export function Tint() {
  const [saved, save] = useState(42)
  const [value, set] = useState(saved)
  return <div className="demo-stack">
    <div className="demo-tint" style={{ backgroundColor: "color-mix(in oklab,var(--bw-blue) " + value + "%,var(--bw-paper))" }}>
      <img src={handover.src} width={handover.width} height={handover.height} loading="lazy" alt="A check mark printed in rows of dots" />
    </div>
    <Level label="Blue tint" value={value} set={set} />
    <div className="demo-line">
      <Button variant="ghost" disabled={saved === value} onClick={() => set(saved)}>Cancel</Button>
      <Button variant="outline" disabled={saved === value} onClick={() => save(value)}>Save tint</Button>
      <span role="status">Saved {saved}%</span>
    </div>
  </div>
}

export function Quantity() {
  const [count, set] = useState(3)
  const price = count < 5 ? 450 : 400
  return <div className="demo-stack">
    <div className="demo-line spread"><strong>Relay cards</strong><span>{priceLabel(price)} each</span></div>
    <div className="demo-run" aria-hidden="true">{Array.from({ length: count }, (_, i) => <i key={i} />)}</div>
    <div className="demo-line">
      <Button size="icon" variant="outline" aria-label="Remove one card" disabled={count === 1} onClick={() => set(count - 1)}><MinusIcon /></Button>
      <code>{count}</code><Button size="icon" variant="outline" aria-label="Add one card" disabled={count === 12} onClick={() => set(count + 1)}><PlusIcon /></Button>
      <strong className="demo-change" key={count} role="status">{priceLabel(count * price)}</strong></div>
    <small>Five or more cost £4 each. Up to 12 per pack.</small>
  </div>
}

function secondsLeft(deadline: number) {
  return Math.max(0, deadline - Date.now()) / 1000
}

function updateTimer(end: number, set: (left: number) => void, start: (time: number) => void) {
  const next = secondsLeft(end)
  set(next)
  if (!next) start(0)
}

function flipTimer(left: number, length: number, end: number, set: (left: number) => void, start: (time: number) => void) {
  const remaining = end ? secondsLeft(end) : left || length
  set(remaining)
  start(end ? 0 : Date.now() + remaining * 1000)
}

function useClock() {
  const [length, choose] = useState(30)
  const [left, set] = useState(length)
  const [deadline, start] = useState(0)
  const reset = (seconds: number) => { choose(seconds); set(seconds); start(0) }
  useEffect(() => {
    if (!deadline) return
    const timer = window.setInterval(() => updateTimer(deadline, set, start), 100)
    return () => clearInterval(timer)
  }, [deadline])
  return { length, left, reset, running: !!deadline, toggle: () => flipTimer(left, length, deadline, set, start) }
}

export function Timer() {
  const { length, left, reset, running, toggle } = useClock()
  const label = running ? "Pause" : !left ? "Again" : left === length ? "Start" : "Resume"
  return <div className="demo-stack">
    <Switch label="Break length" options={["10 s", "30 s", "60 s"]} value={length + " s"} pick={s => reset(parseInt(s))} />
    <div className="demo-digits" role="timer">{timeText(Math.ceil(left))}</div>
    <progress max={length} value={left} aria-label="Time remaining in seconds" />
    <div className="demo-line"><Button variant="outline" onClick={toggle}>{label}</Button>
      <Button variant="ghost" onClick={() => reset(length)}><RotateCcwIcon />Reset</Button>
      <span role="status">{!left && "Break finished."}</span>
    </div>
  </div>
}

const directions: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }
type DateChoice = { offset: number, day: number }

function useMonth() {
  const [selected, select] = useState<DateChoice>({ offset: 0, day: 14 })
  const [cursor, move] = useState(selected)
  const region = useRef<HTMLDivElement>(null)
  const offset = cursor.offset
  function onKeyDown(e: KeyboardEvent) {
    if (!Object.hasOwn(directions, e.key)) return
    e.preventDefault()
    const next = nextDay(offset, cursor.day, directions[e.key])
    move(next)
    requestAnimationFrame(() => region.current?.querySelector<HTMLButtonElement>('[data-day="' + next.day + '"]')?.focus())
  }
  const shift = (change: number) => move({ day: 1, offset: offset + change })
  return { cursor, selected, select, move, region, onKeyDown, shift, ...monthFor(offset) }
}

function Days({ month: m }: { month: ReturnType<typeof useMonth> }) {
  const selected = (day: number) => m.selected.day === day && m.cursor.offset === m.selected.offset
  return <div className="demo-days" ref={m.region} onKeyDown={m.onKeyDown} role="group" aria-label={m.label}>
    {["M","T","W","T","F","S","S"].map((name, i) => <span key={i} aria-hidden="true">{name}</span>)}
    {Array.from({ length: m.skip }, (_, i) => <span key={"space" + i} />)}
    {m.dates.map(day => <Button key={day} data-day={day} size="icon" variant={selected(day) ? "default" : "ghost"} aria-label={day + " " + m.label}
      aria-pressed={selected(day)} tabIndex={m.cursor.day === day ? 0 : -1}
      onFocus={() => m.move({ ...m.cursor, day })}
      onClick={() => { m.move({ ...m.cursor, day }); m.select({ ...m.cursor, day }) }}>{day}</Button>)}
  </div>
}

export function Calendar() {
  const month = useMonth()
  return <div className="demo-calendar">
    <div className="demo-line spread">
      <Button size="icon" variant="ghost" aria-label="Previous month" onClick={() => month.shift(-1)}><ChevronLeftIcon /></Button>
      <strong aria-live="polite">{month.label}</strong>
      <Button size="icon" variant="ghost" aria-label="Next month" onClick={() => month.shift(1)}><ChevronRightIcon /></Button>
    </div>
    <Days month={month} />
    <p role="status">Press date · {month.selected.day} {monthFor(month.selected.offset).label}</p>
  </div>
}
