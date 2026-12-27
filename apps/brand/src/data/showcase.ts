import type { Enquiry } from "@brainwav/brand-kit/ui/enquiry-form"

/* Everything the component examples show. Swap the whole set to see them with different content. */
export type ShowcaseData = {
  buttons: { save: string; outline: string; off: string; remove: string; link: string }
  email: { label?: string; button?: string; hint: string; done?: string }
  enquiry?: Partial<Enquiry>
  quote: { text: string; label?: string }
  facts: [question: string, answer: string][]
  sections: string[]
  links: [href: string, title: string, note: string][]
  chapters?: { href: string; name: string }[]
  toast: { title: string; description?: string; undo: string }
  statuses: { passed: string; failed: string; untested: string }
}

export const demo: ShowcaseData = {
  buttons: { save: "Save changes", outline: "Change email", off: "Reset progress", remove: "Delete project", link: "Back to top" },
  email: { hint: "This is a demo. Nothing is sent." },
  quote: { text: "Come back to work you can follow." },
  facts: [
    ["Which fonts do both sites use?", "Newsreader for headings and Geist for text."],
    ["When does something get a shadow?", "Only when it sits on top: a card, a menu or a dialog. Layout tiles stay flat."],
  ],
  sections: ["Work", "About", "Contact"],
  links: [["#04--colour", "Pick a colour", "Scales and pairs"], ["#05--type-and-imagery", "Set the type", "Newsreader and Geist"]],
  toast: { title: "Draft deleted", undo: "Undo" },
  statuses: { passed: "Passed: local checks", failed: "Failed: installed build", untested: "Untested: Safari" },
}
