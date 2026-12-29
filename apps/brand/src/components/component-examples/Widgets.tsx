import type { ReactNode } from "react"
import { example } from "./catalogue"
import { Sidebar, Layouts, Team, Reviewers, Tour, Questions } from "./Browse"
import { Upload, Account, Cloud, Actions, FileMenu } from "./Tasks"
import { Desk, Tint, Quantity, Timer, Calendar } from "./Controls"
import { CarouselStudy, Stack } from "./Pictures"

const controls = [Sidebar, Layouts, Upload, Team, Reviewers, Desk, Tint, Account, Quantity, Timer,
  Calendar, CarouselStudy, Stack, Tour, Questions, Cloud, Actions, FileMenu]

function Example({ n, children }: { n: number, children: ReactNode }) {
  const { id, name, hint, label } = example(n)
  return <article aria-labelledby={id}>
    <div className="widget-head">
      <code>{label}</code><h3 id={id}><a href={"#" + id}>{name}</a></h3>
      <p>{hint}</p>
    </div>
    <div className="widget-frame">{children}</div>
  </article>
}

export default function Widgets({ group }: { group: number }) {
  const start = group * 6
  return <div className="widget-grid">
    {controls.slice(start, start + 6).map((Widget, i) => <Example key={i} n={start + i}><Widget /></Example>)}
  </div>
}
