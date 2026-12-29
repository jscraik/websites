import { useEffect, useId, useState } from "react"
import { BellIcon, CheckIcon, CopyIcon, EllipsisIcon, FilesIcon, PencilIcon, Trash2Icon, UploadIcon } from "lucide-react"
import { Button } from "@brainwav/brand-kit/ui/button"
import { CopyButton } from "@brainwav/brand-kit/ui/copy-button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@brainwav/brand-kit/ui/dropdown-menu"
import { Input } from "@brainwav/brand-kit/ui/input"
import { Label } from "@brainwav/brand-kit/ui/label"
import { Toggle } from "@brainwav/brand-kit/ui/toggle"
import { Switch } from "./Browse"
import { checkFile, codeState, demoCode } from "./model"

type UploadFile = Pick<File, "name" | "size">
const sample = { name: "Tide.pdf", size: 2400000 }

function useTransfer() {
  const [progress, set] = useState(0)
  const [running, run] = useState(false)
  useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => set(value => Math.min(value + 4, 100)), 160)
    return () => window.clearInterval(timer)
  }, [running])
  useEffect(() => { if (progress === 100) run(false) }, [progress])
  const start = (active: boolean) => { set(0); run(active) }
  return { progress, running, run, start }
}

function Transfer({ name, task, clear }: { name: string, task: ReturnType<typeof useTransfer>, clear: () => void }) {
  const { progress, running, run } = task
  return <div className="demo-stack">
    <strong>{name}</strong>
    <progress value={progress} max={100} aria-label="Sample transfer" />
    <span role="status">{progress === 100 ? "Demo complete. Nothing was sent." : running ? "Transferring locally" : "Paused"}</span>
    <div className="demo-line">
      {progress < 100 && <Button variant="outline" onClick={() => run(!running)}>{running ? "Pause" : "Resume"}</Button>}
      <Button variant="secondary" onClick={clear}>{progress === 100 ? "Another file" : "Cancel"}</Button>
      <code>{progress}%</code>
    </div>
  </div>
}

export function Upload() {
  const id = useId()
  const [file, pick] = useState<UploadFile>()
  const task = useTransfer()
  const load = (next?: UploadFile) => { pick(next); task.start(!!next && !checkFile(next)) }
  if (file && !checkFile(file)) return <Transfer name={file.name} task={task} clear={() => load()} />
  return <div className="demo-stack" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); load(e.dataTransfer.files[0]) }}>
    <div className="demo-drop"><UploadIcon aria-hidden="true" /><Label htmlFor={id}>PNG, JPEG or PDF up to 10 MB</Label>
      <Input id={id} type="file" accept=".png,.jpg,.jpeg,.pdf" onChange={e => load(e.target.files?.[0])} />
    </div>
    {file && <span role="alert">{checkFile(file)}</span>}
    <Button variant="outline" onClick={() => load(sample)}>Try Tide.pdf</Button>
  </div>
}

function Code({ name, finish, back }: { name: string, finish: () => void, back: () => void }) {
  const [text, type] = useState("")
  const [error, say] = useState("")
  return <form className="demo-stack" onSubmit={e => { e.preventDefault(); const message = codeState(text); say(message); if (!message) finish() }}>
    <span>{name} · Sample code <code>{demoCode}</code></span>
    <Label htmlFor="studio-code">Six-digit code</Label>
    <Input id="studio-code" type="text" inputMode="numeric" autoComplete="off" maxLength={6} autoFocus
      value={text} aria-invalid={!!error} aria-describedby="code-error" onChange={e => { say(""); type(e.target.value) }} />
    <span id="code-error" role="alert">{error}</span>
    <div className="demo-line"><Button type="button" variant="ghost" onClick={back}>Back</Button><Button variant="outline">Check code</Button></div>
  </form>
}

export function Account() {
  const [name, pick] = useState("Kit")
  const [step, move] = useState(0)
  if (step === 1) return <Code name={name} back={() => move(0)} finish={() => move(2)} />
  if (step === 2) return <div className="demo-stack">
    <span role="status"><CheckIcon aria-hidden="true" /> Sample code matched for {name}.</span>
    <Button variant="outline" onClick={() => move(0)}>Start again</Button></div>
  return <div className="demo-stack">
    <strong>Sample profile</strong>
    <Switch label="Sample profile" options={["Kit", "Asha"]} pick={pick} value={name} />
    <span>{name.toLowerCase()}@example.invalid</span>
    <Button variant="outline" onClick={() => move(1)}>Try a sample code</Button>
  </div>
}

function Inbox({ open, unread, toggle }: { open: boolean, unread: boolean, toggle: (value: boolean) => void }) {
  return <Toggle variant="filled" pressed={open} onPressedChange={toggle} aria-label={"Notifications, " + Number(unread) + " unread"}>
    <BellIcon />{Number(unread)}
  </Toggle>
}

export function Cloud() {
  const [archived, move] = useState(false)
  const [open, show] = useState(false)
  const [notice, notify] = useState("Tide is ready for review.")
  const [unread, mark] = useState(true)
  const archive = () => { move(!archived); notify(archived ? "Tide restored." : "Tide archived. 24 MB freed."); mark(!open) }
  return <div className="demo-stack">
    <div className="demo-line spread"><strong>Proof storage</strong>
      <Inbox open={open} unread={unread} toggle={value => { show(value); mark(false) }} /></div>
    {open && <span className="demo-message">{notice}</span>}
    <progress aria-label="Storage used in MB" value={archived ? 52 : 76} max={100} />
    <span role="status">{archived ? 52 : 76} of 100 MB used</span>
    <Button variant="outline" onClick={archive}>{archived ? "Restore Tide" : "Archive Tide"}</Button>
  </div>
}

const actions = [
  { status: "Waiting for a check", next: "Check proof" },
  { status: "Proof checked", next: "Add to queue" },
  { status: "In the sample queue", next: "Undo" },
]

export function Actions() {
  const [step, set] = useState(0)
  return <div className="demo-stack">
    <div className="demo-file"><FilesIcon aria-hidden="true" />Orbit.pdf</div>
    <span role="status"><span className="demo-change" key={step}>{actions[step].status}</span></span>
    <div className="demo-line">
      <Button variant="outline" onClick={() => set(step === 2 ? 1 : step + 1)}>
        {step === 1 && <CheckIcon />}{actions[step].next}</Button>
      <Button variant="ghost" disabled={!step} onClick={() => set(0)}>Reset</Button>
    </div>
  </div>
}

function Rename({ value, end }: { value: string, end: (name: string) => void }) {
  const [name, type] = useState(value)
  return <form className="demo-stack" onSubmit={e => { e.preventDefault(); if (name.trim()) end(name.trim()) }}>
    <Label htmlFor="proof-name">Proof name</Label>
    <Input id="proof-name" value={name} onChange={e => type(e.target.value)} maxLength={32} autoFocus
      onFocus={e => e.target.select()} onKeyDown={e => { if (e.key === "Escape") end(value) }} />
    <div className="demo-line"><Button type="button" variant="ghost" onClick={() => end(value)}>Cancel</Button>
      <Button variant="outline" disabled={!name.trim()}>Rename</Button></div>
  </form>
}

type FileState = { name: string, bin: boolean, copies: string[] }

function Menu({ file, change, edit }: { file: FileState, change: (value: FileState) => void, edit: () => void }) {
  const duplicate = () => change({ ...file, copies: [...file.copies, file.name + " copy " + (file.copies.length + 1)] })
  return <DropdownMenu>
    <DropdownMenuTrigger asChild><Button id="studio-file-menu" size="icon" variant="outline" aria-label="Proof options"><EllipsisIcon /></Button></DropdownMenuTrigger>
    <DropdownMenuContent align="end">
      <DropdownMenuItem onSelect={edit}><PencilIcon />Rename</DropdownMenuItem>
      <DropdownMenuItem onSelect={duplicate}><CopyIcon />Duplicate</DropdownMenuItem>
      <DropdownMenuItem onSelect={() => change({ ...file, bin: true })}><Trash2Icon />Move to bin</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
}

function restoreMenuFocus() {
  requestAnimationFrame(() => document.getElementById("studio-file-menu")?.focus())
}

export function FileMenu() {
  const [file, change] = useState<FileState>({ name: "Relay", bin: false, copies: [] })
  const [editing, edit] = useState(false)
  const [link, set] = useState("")
  useEffect(() => set(new URL("/components/#component-menu", location.href).href), [])
  if (editing) return <Rename value={file.name} end={name => { change({ ...file, name }); edit(false); restoreMenuFocus() }} />
  return <div className="demo-stack">
    {file.bin ? <div className="demo-line"><span role="status">{file.name} in bin</span>
      <Button variant="link" autoFocus onClick={() => { change({ ...file, bin: false }); restoreMenuFocus() }}>Restore</Button></div>
      : <div className="demo-line spread"><strong>{file.name}.pdf</strong><Menu file={file} change={change} edit={() => edit(true)} /></div>}
    <div className="demo-list" aria-live="polite">{file.copies.map(label => <span key={label}>{label}.pdf</span>)}</div>
    <CopyButton label="Copy example link" text={link} />
  </div>
}
