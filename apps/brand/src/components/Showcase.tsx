import * as React from "react"
import { AlertTriangleIcon, ArrowRightIcon, CheckIcon, Loader2Icon, XIcon } from "lucide-react"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@brainwav/brand-kit/ui/accordion"
import { Alert, AlertTitle } from "@brainwav/brand-kit/ui/alert"
import { Button } from "@brainwav/brand-kit/ui/button"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@brainwav/brand-kit/ui/carousel"
import { CopyButton } from "@brainwav/brand-kit/ui/copy-button"
import { EmailField } from "@brainwav/brand-kit/ui/email-field"
import { EnquiryForm } from "@brainwav/brand-kit/ui/enquiry-form"
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@brainwav/brand-kit/ui/item"
import { Toaster } from "@brainwav/brand-kit/ui/toaster"
import { ToggleGroup, ToggleGroupItem } from "@brainwav/brand-kit/ui/toggle-group"
import { toast } from "sonner"
import { demo, type ShowcaseData } from "../data/showcase"

// Each card wears the colour of the chapter it opens, in chapter order.
const chapterPaint = ["ink", "blue", "slate", "ink", "orange", "slate", "blue", "blue", "ink", "orange"]

function Cell({ title, tag, use, wide, paint = "", children }: { title: string; tag: "Portfolio" | "New"; use: string; wide?: boolean; paint?: string; children: React.ReactNode }) {
  return (
    <div className={wide ? "cell wide" : "cell"}>
      <div className="cell-head">
        <h3>{title}</h3>
        <span className={tag === "New" ? "tag new" : "tag"}>{tag}</span>
        <p>{use}</p>
      </div>
      <div className={`stage ${paint}`}>{children}</div>
    </div>
  )
}

function Choice({ legend, options, value, onChange }: { legend: string; options: string[]; value: string; onChange: (value: string) => void }) {
  return (
    <div className="grid grid-cols-1 gap-2">
      <p className="note">{legend}</p>
      <ToggleGroup type="single" variant="filled" spacing={1} value={value} onValueChange={(next) => next && onChange(next)} aria-label={legend} className="flex-wrap">
        {options.map((option) => (
          <ToggleGroupItem key={option} value={option}>{option}</ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  )
}

// Each button stands for something that really happens in an app. Nothing leaves the page.
function Toasts({ data }: { data: ShowcaseData["toast"] }) {
  const [deleted, setDeleted] = React.useState(false)
  const [outcome, setOutcome] = React.useState("Works")

  function remove() {
    setDeleted(true)
    toast(data.title, { id: "draft", description: data.description, duration: 6000, action: { label: data.undo, onClick: () => setDeleted(false) } })
  }

  const publishing = React.useRef(false)

  function publish() {
    // One at a time, so an earlier result can never overwrite a newer one.
    if (publishing.current) return
    publishing.current = true
    const ending = outcome
    toast.promise(new Promise((resolve, reject) => setTimeout(ending === "Works" ? resolve : reject, 1500)), {
      id: "publish",
      loading: "Publishing…",
      success: "Published. This is a demo.",
      error: "Not published. Try again.",
      finally: () => { publishing.current = false },
    })
  }

  return (
    <>
      <div className="row">
        <Button variant="outline" onClick={() => toast.success("Settings saved", { id: "save" })}>Save settings</Button>
        <Button variant="outline" onClick={publish}>Publish</Button>
        {deleted
          ? <Button variant="outline" onClick={() => { setDeleted(false); toast.dismiss("draft") }}>Reset demo</Button>
          : <Button variant="destructive" onClick={remove}>Delete draft</Button>}
      </div>
      <p role="status">Draft: {deleted ? "deleted" : "Release notes"}</p>
      <Choice legend="Pretend the publishing" options={["Works", "Fails"]} value={outcome} onChange={setOutcome} />
      <div className="row">
        <Button variant="link" onClick={() => toast("Saved", { description: "Press again and these pile up." })}>See what not to do: a new message every press</Button>
      </div>
      <Toaster />
    </>
  )
}

type Chapters = { slug: string; name: string }[]

/* While developing, ?data=worst shows the same components with awkward content. Left out of the built guide. */
export default function Showcase({ chapters }: { chapters: Chapters }) {
  const [name, setName] = React.useState("")
  const [sets, setSets] = React.useState<Record<string, ShowcaseData>>({ demo })
  React.useEffect(() => {
    if (!import.meta.env.DEV) return
    const wanted = new URLSearchParams(location.search).get("data")
    if (wanted) import("../data/showcase-worst").then((found) => { setSets(found.sets); setName(found.sets[wanted] ? wanted : "demo") })
  }, [])

  function pick(next: string) {
    const url = new URL(location.href)
    url.searchParams.set("data", next)
    history.replaceState(null, "", url)
    setName(next)
  }

  const data = sets[name] ?? demo
  return (
    <>
      <Examples key={name} data={data} chapters={data.chapters ?? chapters} />
      {import.meta.env.DEV && name && (
        <div className="data-switch">
          <ToggleGroup type="single" variant="filled" spacing={1} value={name} onValueChange={(next) => next && pick(next)} aria-label="Content to show">
            {[["demo", "Demo"], ["worst", "Worst case"], ["none", "Empty"], ["one", "One"], ["lots", "Lots"]].map(([value, label]) => <ToggleGroupItem key={value} value={value}>{label}</ToggleGroupItem>)}
          </ToggleGroup>
        </div>
      )}
    </>
  )
}

function Examples({ data, chapters }: { data: ShowcaseData; chapters: Chapters }) {
  const [save, setSave] = React.useState("Idle")
  const [section, setSection] = React.useState(data.sections[0] ?? "")
  const [outcome, setOutcome] = React.useState("Works")
  // Stands in for a server so both endings can be seen. Nothing leaves the page.
  const pretendToSend = () => new Promise((resolve, reject) => setTimeout(outcome === "Works" ? resolve : reject, 900))
  const timers = React.useRef<number[]>([])
  const stop = () => timers.current.forEach(clearTimeout)
  React.useEffect(() => stop, [])

  function show(next: string) {
    stop()
    setSave(next)
  }

  function runSave() {
    if (save !== "Idle") return
    show("Saving")
    timers.current = [window.setTimeout(() => setSave("Saved"), 900), window.setTimeout(() => setSave("Idle"), 2600)]
  }

  return (
    <div className="show-grid">
      <Cell title="Type" tag="Portfolio" paint="paint ink" use="Newsreader for headings, Geist for everything you read or press." wide>
        <p className="spec"><span>Page title</span><b>Check a skill before you run it.</b><code>Newsreader <i className="only-editorial">400</i><i className="only-technical">650</i></code></p>
        <p className="spec"><span>Body</span><em>Validate the package structure locally. The files stay unchanged.</em><code>Geist 400 · 16px</code></p>
      </Cell>

      <Cell title="Button" tag="Portfolio" use="One orange action per view. Red is only for deleting. Press Save to watch it work.">
        <div className="row">
          <Button className="min-w-40" data-save aria-busy={save === "Saving"} onClick={runSave}>
            {save === "Saving" && <Loader2Icon className="motion-safe:animate-spin" />}
            {save === "Saved" && <CheckIcon className="animate-in zoom-in-95 duration-150" />}
            {{ Idle: data.buttons.save, Saving: "Saving…", Saved: "Saved" }[save]}
          </Button>
          <Button variant="outline">{data.buttons.outline}</Button>
          <Button variant="secondary" disabled>{data.buttons.off}</Button>
          <Button variant="destructive">{data.buttons.remove}</Button>
          <Button variant="link" asChild><a href="#top">{data.buttons.link} <ArrowRightIcon /></a></Button>
        </div>
        <Choice legend="Show the first button as" options={["Idle", "Saving", "Saved"]} value={save} onChange={show} />
      </Cell>

      <Cell title="Email field" tag="New" use="Complains only after you leave the box or press the button.">
        <EmailField {...data.email} />
      </Cell>

      <Cell title="Enquiry form" tag="New" wide use="For brainwav.io. Try it empty, then filled in. Nothing is sent.">
        <Choice legend="Pretend the sending" options={["Works", "Fails"]} value={outcome} onChange={setOutcome} />
        <EnquiryForm defaultValues={data.enquiry} onSubmit={pretendToSend} done="It worked. This is a demo, so nothing was sent." />
      </Cell>

      <Cell title="Copy quote" tag="Portfolio" paint="paint blue" use="Says whether the copy worked, then settles back.">
        <blockquote className="quote">{data.quote.text}</blockquote>
        <div className="row"><CopyButton {...data.quote} /></div>
      </Cell>

      <Cell title="Detail in place" tag="Portfolio" use="A short answer without leaving the page.">
        <Accordion type="multiple">
          {data.facts.map(([question, answer]) => (
            <AccordionItem key={question} value={question}>
              <AccordionTrigger>{question}</AccordionTrigger>
              <AccordionContent>{answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Cell>

      <Cell title="Segmented" tag="Portfolio" use="Switches the view in place. Arrow keys work too.">
        <Choice legend="Section" options={data.sections} value={section} onChange={setSection} />
        <p role="status">Showing {section}.</p>
      </Cell>

      <Cell title="Start here links" tag="Portfolio" use="A few next steps, each with one line of context.">
        <ItemGroup>
          {data.links.map(([href, title, note], index) => (
            <div key={index} role="listitem">
              <Item asChild size="flush">
                <a href={href}>
                  <ItemContent><ItemTitle>{title}</ItemTitle><ItemDescription>{note}</ItemDescription></ItemContent>
                  <ItemActions><ArrowRightIcon className="size-4" /></ItemActions>
                </a>
              </Item>
            </div>
          ))}
        </ItemGroup>
      </Cell>

      <Cell title="Carousel" tag="Portfolio" use="Drag, swipe or use the arrows." wide>
        <Carousel opts={{ align: "start", skipSnaps: true, breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } } }} aria-label="Guide chapters">
          <CarouselContent>
            {chapters.map(({ slug, name }, index) => (
              <CarouselItem key={`${slug}-${index}`} className="basis-56">
                <a className={`slide paint ${chapterPaint[index % 10]}`} href={`#${slug}`}><code>{String(index + 1).padStart(2, "0")}</code>{name}</a>
              </CarouselItem>
            ))}
          </CarouselContent>
          <div className="row end">
            <CarouselPrevious className="static translate-y-0" />
            <CarouselNext className="static translate-y-0" />
          </div>
        </Carousel>
      </Cell>

      <Cell title="Toasts" tag="New" wide use="For something that finished while you were looking elsewhere. Form errors stay beside their field. Press Save five times: still one message.">
        <Toasts data={data.toast} />
      </Cell>

      <Cell title="Status messages" tag="New" use="Colour, icon and words together." wide>
        <div className="row">
          {/* "note", not the default "alert": static samples should not be announced on load. */}
          <Alert role="note" variant="success" className="w-auto"><CheckIcon /><AlertTitle>{data.statuses.passed}</AlertTitle></Alert>
          <Alert role="note" variant="destructive" className="w-auto"><XIcon /><AlertTitle>{data.statuses.failed}</AlertTitle></Alert>
          <Alert role="note" variant="warning" className="w-auto"><AlertTriangleIcon /><AlertTitle>{data.statuses.untested}</AlertTitle></Alert>
        </div>
        <p className="note">Sample messages that show the style, not real results.</p>
      </Cell>
    </div>
  )
}
