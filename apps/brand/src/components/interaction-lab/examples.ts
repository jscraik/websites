// The Tide cover, crop results and clock are a self-contained example.
type Step = [choice: string, result: string]

function example(family: string, title: string, action: string, path: string, start: number, steps: Step[]) {
  const source = "https://www.affectui.com/components/" + path
  return { set: "Agents" as const, family, title, action, source, start, steps, dial: "Sample" }
}

const seconds = Array.from({ length: 9 }, (_, n): Step => {
  if (n === 8) return ["8 s", "All three steps finished. The crop took five of the eight seconds."]
  if (n < 2) return [n + " s", "Reading the cover. The crop starts at two seconds."]
  if (n < 7) return [n + " s", "Cropping the cover. The export waits until seven seconds."]
  return ["7 s", "Exporting the proof. One second left."]
})

export const examples = {
  inbox: example("Task inbox", "Which job needs you?", "Choose a job to see what the agent needs next.", "agent-inbox", 1, [
    ["Cover", "Ready. The wide cover fits inside the print margins."],
    ["Phone", "Blocked. The phone crop cuts off part of the sun and title. Check the frame before export."],
    ["Poster", "Waiting for a paper size. The agent has both A3 and A4 on file."],
  ]),
  crop: example("Crop check", "Check the cut", "Inspect the tool’s input and result, then try a different frame.", "tool-call-card", 1, [
    ["Input", "The tool starts with a 480 × 300 cover and a centred 180 × 300 frame."],
    ["Result", "The right edge cuts 24 pixels off the sun and clips the title."],
    ["Reframe", "Moving the frame 60 pixels right leaves 36 pixels on each side of the sun."],
  ]),
  trace: example("Run time", "Find the wait", "Scrub through eight seconds of work. Which step takes the longest?", "trace-waterfall", 5, seconds),
  pack: example("Context", "Pack the brief", "Choose what the reviewer gets alongside the cover.", "context-map", 1, [
    ["Cover only", "1 of 3 items. The reviewer has the artwork alone."],
    ["Cover and note", "2 of 3 items. The note asks for the whole sun to stay in frame."],
    ["Cover and inks", "2 of 3 items. The reviewer has the colours but the crop instruction is missing."],
    ["All three", "3 of 3 items. The proof includes the crop instruction and the ink swatches."],
  ]),
  handover: example("Handover", "What went missing?", "Follow the proof from the designer to the reviewer.", "agent-handoff", 0, [
    ["At design", "The design desk has the cover and a note about the crop."],
    ["Note missing", "The review desk received the cover alone. The crop note stayed behind."],
    ["Note restored", "The review desk now has both pieces. Keep the whole sun in frame."],
  ]),
  verdict: example("Decision", "Make the call", "Try a decision on the revised phone cover. Nothing gets published.", "decision-inbox", 0, [
    ["Undecided", "The whole sun fits. The designer is waiting for your decision."],
    ["Revise", "Returned in this example. The designer will try more space above the sun."],
    ["Accept", "Accepted in this example. Only the phone crop is marked ready."],
  ]),
}

export type ExampleId = keyof typeof examples
