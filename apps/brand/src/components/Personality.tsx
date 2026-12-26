import { useState } from "react"
import { StudyChoice } from "./StudyChoice"
import { StudySettings } from "./StudySettings"
import { differences, type StudyRecord } from "./study-record"

export type Trait = { name: string; example: string; avoid: string; why: string }

export function traitRecord(traits: Trait[], chosen: string): StudyRecord {
  const values = (key: keyof Trait) => Object.fromEntries(traits.map(row => [row.name, row[key]]))
  return {
    Study: "Personality · sample release", Selected: chosen,
    Why: "Show readers what passed, what remains open and how to act.",
    "Anti-pattern": "A reassuring phrase that leaves the reader to reconstruct the work.",
    ...Object.fromEntries(traits.map(row => [row.name + " · Why", row.why])),
    "Avoid → Use": differences(values("avoid"), values("example")),
  }
}

export default function Personality({ traits }: { traits: Trait[] }) {
  const [choice, show] = useState("Use")
  return <div className="persona">
    <StudyChoice label="Sample wording" items={["Use", "Avoid"]} value={choice} choose={show} />
    <dl className="traits">{traits.map(row => <div key={row.name}>
      <dt>{row.name}</dt>
      <dd><strong>{choice === "Use" ? row.example : row.avoid}</strong><span>{row.why}</span></dd>
    </div>)}</dl>
    <StudySettings title="Compare all five changes" fields={traitRecord(traits, choice)} />
  </div>
}
