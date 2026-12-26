import { useLayoutEffect, useState } from "react"
import { CircleCheck, TriangleAlert } from "lucide-react"
import { Skeleton } from "@brainwav/brand-kit/ui/skeleton"
import { StudyChoice } from "./StudyChoice"

type Roles = Record<string, { light: string; dark: string }>
const jobs: Record<string, string> = { Action: "action", Emphasis: "accent-text", Passed: "ok", Warning: "warn" }

function PaletteValue({ token }: { token: string }) {
  const [value, update] = useState("")
  useLayoutEffect(() => {
    update(getComputedStyle(document.documentElement).getPropertyValue("--bw-" + token).trim())
  }, [token])
  return <code>{token} · {value || <Skeleton>0000000</Skeleton>}</code>
}

function TokenProof({ roles, job, dark }: { roles: Roles; job: string; dark: boolean }) {
  const value = (role: string) => roles[role][dark ? "dark" : "light"].slice(1, -1)
  const colour = (role: string) => `var(--bw-${value(role)})`
  const role = jobs[job]
  return <div className="lab-proof" style={{ background: colour("bg"), color: colour("fg") }}>
    <strong>{dark ? "Dark" : "Light"} mode</strong>
    <div className="lab-line"><span className="lab-chip" style={{ background: colour(role) }} />
      <PaletteValue token={value(role)} /> → <code>--bw-{role}</code></div>
    <div style={{ color: colour(role) }} className="lab-line">
      {job === "Action" && <span className="lab-fill" style={{ background: colour(role), color: colour("on-action") }}>View results</span>}
      {job === "Emphasis" && <strong>Next step</strong>}
      {job === "Passed" && <><CircleCheck aria-hidden="true" /> Local checks passed</>}
      {job === "Warning" && <><TriangleAlert aria-hidden="true" /> Installed build untested</>}
    </div>
  </div>
}

export default function TokenStudy({ roles }: { roles: Roles }) {
  const [job, choose] = useState("Action")
  const role = jobs[job]
  return <div className="guide-lab">
    <h3 id="token-study">Where does the colour come from?</h3>
    <p>Follow a proposed colour from the palette to its job in the interface. Both samples keep their own theme.</p>
    <StudyChoice label="Colour role" items={Object.keys(jobs)} value={job} choose={choose} />
    <div className="lab-pair">
      <TokenProof roles={roles} job={job} dark={false} /><TokenProof roles={roles} job={job} dark />
    </div>
    <p role="status">{roles[role].light === roles[role].dark
      ? "The action keeps its orange fill and ink label on both pages."
      : "The role stays the same. Its shade changes to stand out against the page."} <code>{`var(--bw-${role})`}</code></p>
  </div>
}
