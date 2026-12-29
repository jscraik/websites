export const sections = [
  { id: "studio-work", name: "Studio work", examples: [
    ["sidebar", "Sidebar", "Collapse the labels, then switch projects."],
    ["views", "Views and pagination", "Change the layout and keep your page."],
    ["file-upload", "File upload", "Try a sample or drop in a file. Only its name and size are read."],
    ["team-table", "Team table", "Sort the team by name, status or last update."],
    ["avatars", "Avatars and tags", "Choose reviewers and tag the work they need to see."],
    ["control-centre", "Control centre", "Adjust the desk preview. Your device settings stay the same."],
  ] },
  { id: "studio-controls", name: "Controls and time", examples: [
    ["tint", "Tint and actions", "Try a different blue, then save it or go back to the last one."],
    ["account", "Account and code", "Choose a sample profile and try the six-digit check."],
    ["quantity", "Quantity and price", "Change the print run and check the cost per copy."],
    ["timer", "Timer", "Set a short review break. Pause it and pick up where you left off."],
    ["calendar", "Calendar", "Choose a press date. Arrow keys move a day or a week."],
    ["photo-carousel", "Photo carousel", "Swipe or use the arrows to review each cover."],
  ] },
  { id: "studio-actions", name: "Pictures and actions", examples: [
    ["photo-stack", "Photo stack and likes", "Turn the stack and keep a favourite."],
    ["travel", "Travel navigation", "Find a stop on the print tour and save it for later."],
    ["accordion", "Accordion", "Check one part of a print handover at a time."],
    ["cloud", "Cloud and notifications", "Archive a sample proof and check the storage and inbox together."],
    ["action-buttons", "Action buttons", "Check a proof before putting it in the sample queue."],
    ["menu", "Menu and copy", "Rename this proof, make a copy or copy its link."],
  ] },
] as const

export function example(index: number) {
  const [slug, name, hint] = sections[Math.floor(index / 6)].examples[index % 6]
  return { id: "component-" + slug, name, hint, label: String(index + 1).padStart(2, "0") }
}
