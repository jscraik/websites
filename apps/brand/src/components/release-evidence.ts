// Each stop owns one labelled cluster. These are sample facts, never telemetry.
export const evidence = [
  { id: "release", label: "v1.2.0", x: 362, y: 110, r: 53, kind: "Scope", detail: "The sample names a release. Which copy of v1.2.0 did the checks cover?" },
  { id: "source", label: "Source", x: 218, y: 190, r: 61, kind: "Input", detail: "The local source is the copy available for this run. Its version identifies what was checked." },
  { id: "checks", label: "Local|checks", x: 160, y: 360, r: 90, kind: "Check", detail: "The checks ran against the local source. They tell us about that environment alone." },
  { id: "passed", label: "Passed", x: 214, y: 538, r: 62, kind: "Evidence", detail: "The local run passed. That result cannot establish whether the installed copy works." },
  { id: "version", label: "Version", x: 502, y: 190, r: 61, kind: "Dependency", detail: "The installed version is unknown. Read it from the installed copy before comparing it with v1.2.0." },
  { id: "build", label: "Installed|build", x: 560, y: 360, r: 90, kind: "Check needed", detail: "Even matching version numbers leave a question open. Does the installed copy pass the same checks?" },
  { id: "untested", label: "Untested", x: 506, y: 538, r: 64, kind: "Missing evidence", detail: "There is no result for the installed build. Keep it marked untested until someone runs the checks." },
  { id: "decision", label: "Next|step", x: 362, y: 610, r: 55, kind: "Decision", detail: "Compare versions. If they match, test the installed copy. If they differ, record both versions before repeating the check." },
] as const

export const paths = [
  [0, 1, 2, 3, 7],
  [0, 4, 5, 6, 7],
] as const
