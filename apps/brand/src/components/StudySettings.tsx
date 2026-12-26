import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@brainwav/brand-kit/ui/accordion"
import { CopyButton } from "@brainwav/brand-kit/ui/copy-button"
import { markdown, rows, type StudyRecord } from "./study-record"
import "./study-settings.css"

type Props = { title: string; fields: StudyRecord }

export function StudySettings({ title, fields }: Props) {
  return <Accordion type="single" collapsible>
    <AccordionItem value="settings">
      <AccordionTrigger>{title}</AccordionTrigger>
      <AccordionContent>
        <div className="study-copy">
          <CopyButton text={markdown(fields)} label="Copy Markdown" />
          <CopyButton text={JSON.stringify(fields, null, 2)} label="Copy JSON" />
        </div>
        <dl className="study-values">{rows(fields).map(([key, value]) =>
          <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
      </AccordionContent>
    </AccordionItem>
  </Accordion>
}
