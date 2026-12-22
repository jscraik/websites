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

const facts = [
  ["Which fonts do both sites use?", "Newsreader for headings and Geist for text."],
  ["When does something get a shadow?", "Only when it sits on top: a card, a menu or a dialog. Layout tiles stay flat."],
]

function Cell({ title, tag, use, wide, children }: { title: string; tag: "Portfolio" | "New"; use: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <div className={wide ? "cell wide" : "cell"}>
      <div className="cell-head">
        <h3>{title}</h3>
        <span className={tag === "New" ? "tag new" : "tag"}>{tag}</span>
        <p>{use}</p>
      </div>
      <div className="stage">{children}</div>
    </div>
  )
}

function Choice({ legend, options, value, onChange }: { legend: string; options: string[]; value: string; onChange: (value: string) => void }) {
  return (
    <div className="grid gap-2">
      <p className="note">{legend}</p>
      <ToggleGroup type="single" spacing={1} value={value} onValueChange={(next) => next && onChange(next)} aria-label={legend} className="flex-wrap">
        {options.map((option) => (
          <ToggleGroupItem key={option} value={option} className="cursor-pointer bg-muted text-foreground data-[state=on]:bg-foreground data-[state=on]:text-background">{option}</ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  )
}

// Each button stands for something that really happens in an app. Nothing leaves the page.
function Toasts() {
  const [deleted, setDeleted] = React.useState(false)
  const [outcome, setOutcome] = React.useState("Works")

  function remove() {
    setDeleted(true)
    toast("Draft deleted", { id: "draft", duration: 6000, action: { label: "Undo", onClick: () => setDeleted(false) } })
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
          : <Button variant="outline" onClick={remove}>Delete draft</Button>}
      </div>
      <p role="status">Draft: {deleted ? "deleted" : "Release notes"}</p>
      <Choice legend="Pretend the publishing" options={["Works", "Fails"]} value={outcome} onChange={setOutcome} />
      <div className="row">
        <Button variant="link" className="h-auto min-h-11 whitespace-normal px-0 text-left text-foreground underline" onClick={() => toast("Saved", { description: "Press again and these pile up." })}>See what not to do: a new message every press</Button>
      </div>
      <Toaster />
    </>
  )
}

export default function Showcase({ chapters }: { chapters: { slug: string; name: string }[] }) {
  const [save, setSave] = React.useState("Idle")
  const [section, setSection] = React.useState("Work")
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
      <Cell title="Type" tag="Portfolio" use="Newsreader for headings, Geist for everything you read or press." wide>
        <p className="spec"><span>Page title</span><b>Check a skill before you run it.</b><code>Newsreader 400</code></p>
        <p className="spec"><span>Body</span><em>Validate the package structure locally. The files stay unchanged.</em><code>Geist 400 · 16px</code></p>
      </Cell>

      <Cell title="Button" tag="Portfolio" use="One orange action per view. Press Save to watch it work.">
        <div className="row">
          <Button className="min-w-40" data-save aria-busy={save === "Saving"} onClick={runSave}>
            {save === "Saving" && <Loader2Icon className="motion-safe:animate-spin" />}
            {save === "Saved" && <CheckIcon className="animate-in zoom-in-95 duration-150" />}
            {{ Idle: "Save changes", Saving: "Saving…", Saved: "Saved" }[save]}
          </Button>
          <Button variant="outline">Change email</Button>
          <Button variant="secondary" disabled>Reset progress</Button>
          <Button variant="link" className="text-foreground underline" asChild><a href="#top">Back to top <ArrowRightIcon /></a></Button>
        </div>
        <Choice legend="Show the first button as" options={["Idle", "Saving", "Saved"]} value={save} onChange={show} />
      </Cell>

      <Cell title="Email field" tag="New" use="Complains only after you leave the box or press the button.">
        <EmailField hint="This is a demo. Nothing is sent." />
      </Cell>

      <Cell title="Enquiry form" tag="New" wide use="For brainwav.io. Try it empty, then filled in. Nothing is sent.">
        <Choice legend="Pretend the sending" options={["Works", "Fails"]} value={outcome} onChange={setOutcome} />
        <EnquiryForm onSubmit={pretendToSend} done="It worked. This is a demo, so nothing was sent." />
      </Cell>

      <Cell title="Copy quote" tag="Portfolio" use="Says whether the copy worked, then settles back.">
        <blockquote className="quote">Build with AI. Know what worked.</blockquote>
        <div className="row"><CopyButton text="Build with AI. Know what worked." /></div>
      </Cell>

      <Cell title="Detail in place" tag="Portfolio" use="A short answer without leaving the page.">
        <Accordion type="multiple">
          {facts.map(([question, answer]) => (
            <AccordionItem key={question} value={question}>
              <AccordionTrigger>{question}</AccordionTrigger>
              <AccordionContent className="text-base text-muted-foreground">{answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Cell>

      <Cell title="Segmented" tag="Portfolio" use="Switches the view in place. Arrow keys work too.">
        <Choice legend="Section" options={["Work", "About", "Blog"]} value={section} onChange={setSection} />
        <p role="status">Showing {section}.</p>
      </Cell>

      <Cell title="Start here links" tag="Portfolio" use="A few next steps, each with one line of context.">
        <ItemGroup>
          {[["#04--colour", "Pick a colour", "Scales and pairs"], ["#05--type-and-imagery", "Set the type", "Newsreader and Geist"]].map(([href, title, note]) => (
            <div key={href} role="listitem">
              <Item asChild className="px-0 text-foreground no-underline">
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
              <CarouselItem key={slug} className="basis-56">
                <a className="slide" href={`#${slug}`}><code>{String(index + 1).padStart(2, "0")}</code>{name}</a>
              </CarouselItem>
            ))}
          </CarouselContent>
          <div className="row end">
            <CarouselPrevious className="static translate-y-0 rounded-md" />
            <CarouselNext className="static translate-y-0 rounded-md" />
          </div>
        </Carousel>
      </Cell>

      <Cell title="Toasts" tag="New" wide use="For something that finished while you were looking elsewhere. Form errors stay beside their field. Press Save five times: still one message.">
        <Toasts />
      </Cell>

      <Cell title="Status messages" tag="New" use="Colour, icon and words together." wide>
        <div className="row">
          {/* "note", not the default "alert": static samples should not be announced on load. */}
          <Alert role="note" variant="success" className="w-auto"><CheckIcon /><AlertTitle>Passed: local checks</AlertTitle></Alert>
          <Alert role="note" variant="destructive" className="w-auto"><XIcon /><AlertTitle>Failed: installed build</AlertTitle></Alert>
          <Alert role="note" variant="warning" className="w-auto"><AlertTriangleIcon /><AlertTitle>Untested: Safari</AlertTitle></Alert>
        </div>
        <p className="note">Sample messages that show the style, not real results.</p>
      </Cell>
    </div>
  )
}
