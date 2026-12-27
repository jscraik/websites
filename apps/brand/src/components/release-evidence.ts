// Each stop owns one labelled cluster. These are sample facts, never telemetry.
const action = "Compare versions"
const instruction = "If they match, test the installed build. If they differ, record both versions before repeating the check."
export const evidence = [
  { id: "release", label: "v1.2.0", x: 362, y: 110, r: 53, kind: "Scope", detail: "The local source is v1.2.0. Start with the copy the developer checked." },
  { id: "source", label: "Source", x: 218, y: 190, r: 61, kind: "Input", detail: "The developer ran the checks in the local project. We can tie that run to a specific version." },
  { id: "checks", label: "Local|checks", x: 160, y: 360, r: 90, kind: "Check", detail: "These checks ran against the source on this machine. The result applies to this copy alone." },
  { id: "passed", label: "Passed", x: 214, y: 538, r: 62, kind: "Evidence", detail: "The local checks passed on v1.2.0. Go back to the release to follow the installed copy." },
  { id: "version", label: "Version", x: 502, y: 190, r: 61, kind: "Dependency", detail: "We don’t know the installed version. Read it from the installed copy before comparing it with v1.2.0." },
  { id: "build", label: "Installed|build", x: 560, y: 360, r: 90, kind: "Check needed", detail: "Even matching version numbers leave a question open. Does the installed copy pass the same checks?" },
  { id: "untested", label: "Untested", x: 506, y: 538, r: 64, kind: "Missing evidence", detail: "There is no result for the installed build. Keep it marked untested until someone runs the checks." },
  { id: "decision", label: "Next|step", x: 362, y: 610, r: 55, kind: "Decision", detail: action + ". " + instruction },
] as const

export const paths = [
  [0, 1, 2, 3, 7],
  [0, 4, 5, 6, 7],
] as const

const decision = evidence[paths[0].at(-1)!]

export const release = {
  name: "Skills SDK", version: evidence[paths[0][0]].label,
  local: "Local checks passed", installed: "Installed build untested",
  action, instruction,
} as const

const relations = [
  ["Identifies the local source", "Supplied the files for the run", "Returned a passing result", "Gives us the version to compare"],
  ["Needs a version to compare", "Identifies the installed files", "Has no recorded test", "Still needs a check"],
]

export const links = paths.flatMap((route: readonly number[], side) => route.slice(1).map((to, index) => ({
  start: evidence[route[index]], end: evidence[to],
  label: relations[side][index], dashed: side === 1,
})))

function branch(route: readonly number[], side: number) {
  const name = side ? "Installed copy" : "Local copy"
  return route.slice(0, -1).map((index, position) => ({
    node: evidence[index], name, restart: side > 0 && position === 0,
  }))
}

// Both copies inform one decision. Return to the release before following the second path.
export const trace = [
  ...paths.flatMap(branch),
  { node: decision, name: "Both copies", restart: false },
]

export function traceAction(step: number) {
  if (step < 0) return "Trace the evidence"
  if (step === trace.length - 1) return "Show all"
  return trace[step + 1].restart ? "Check the installed copy" : "Next step"
}
