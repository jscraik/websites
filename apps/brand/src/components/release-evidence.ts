// Each stop owns one labelled cluster. These are sample facts, never telemetry.
const action = "Compare versions"
const instruction = "If they match, test the installed build. If they differ, record both versions before repeating the check."
export const evidence = [
  { id: "release", label: "v1.2.0", x: 362, y: 110, r: 53, kind: "Scope", detail: "The local source is v1.2.0. Start with the copy the developer checked." },
  { id: "source", label: "Source", x: 218, y: 190, r: 61, kind: "Input", detail: "The developer checked the source files in the local project." },
  { id: "checks", label: "Local|checks", x: 160, y: 360, r: 90, kind: "Check", detail: "These checks apply only to the files on this machine." },
  { id: "passed", label: "Passed", x: 214, y: 538, r: 62, kind: "Evidence", detail: "The local copy of v1.2.0 passed. What about the installed copy?" },
  { id: "version", label: "Version", x: 502, y: 190, r: 61, kind: "Dependency", detail: "Read the installed version number. Does it match v1.2.0?" },
  { id: "build", label: "Installed|build", x: 560, y: 360, r: 90, kind: "Check needed", detail: "Even if the versions match, does the installed copy pass the same checks?" },
  { id: "untested", label: "Untested", x: 506, y: 538, r: 64, kind: "Missing evidence", detail: "There’s no result for this build. Only the local copy passed its checks." },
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
