import { demo, type ShowcaseData } from "./showcase"

/* Awkward but believable content, for finding what breaks. Development only: open the guide with ?data=worst. */
const file = "Q3 Board Deck — FINAL (revised) v12 [approved by legal].pdf"
const email = "bartholomew.fitzgerald@northwind-industries-holdings.example.com"
const url = "https://example.com/workspaces/acme/projects/q3-launch/docs/9f8e7d6c5b4a?tab=comments&filter=unresolved"

const worst: ShowcaseData = {
  buttons: {
    save: "Paramètres de confidentialité et de sécurité enregistrer",
    outline: `Change ${email}`,
    off: "Benachrichtigungseinstellungen",
    remove: `Delete “${file}”`,
    link: url,
  },
  email: {
    label: "Paramètres de confidentialité et de sécurité: adresse e-mail professionnelle",
    button: "Vérifier l’adresse e-mail professionnelle",
    hint: `We use this only for replies about ${url}.`,
    done: `We’ll write to ${email} within two working days.`,
  },
  enquiry: { name: "Aleksandra Wiśniewska-Kowalczyk", email, message: `${"The installed copy fails after the second step. ".repeat(40)}\n\n${url}`, copy: true },
  quote: { text: `${url} is where it failed, and Benachrichtigungseinstellungen is the page it named.`, label: "Copy the failing address and page name" },
  facts: [
    [`Why does ${file} show a different version from the copy that I installed on Tuesday?`, `Open ${url} and compare the two.\nThen write to ${email}.`],
    ["Đặng Thị Ngọc Hân", "Yes."],
    ["9f8e7d6c-5b4a-4c3d-8e2f-1a0b9c8d7e6f", "<b>bold</b> &amp; **stars** should show as typed."],
    ["", "This question has no title."],
  ],
  sections: ["Benachrichtigungseinstellungen", "Paramètres de confidentialité et de sécurité", "J", "customer-feedback-from-enterprise-onboarding"],
  links: [
    ["#04--colour", file, "A long file name whose version and ending matter most, followed by enough words to run well past the two lines that this description is allowed to take up on a phone or in a narrow column."],
    ["#04--colour", "IMG_20250914_183022_HDR_portrait_edited_edited_approved_by_legal.HEIC", url],
    ["#05--type-and-imagery", "J", ""],
    ["#05--type-and-imagery", "", "This link has no title"],
  ],
  chapters: [
    { slug: "04--colour", name: "Benachrichtigungseinstellungen" },
    { slug: "05--type-and-imagery", name: "Senior Product Design Engineer, Platform Infrastructure and Developer Experience" },
    { slug: "04--colour", name: "J" },
    { slug: "05--type-and-imagery", name: file },
    { slug: "04--colour", name: "Đặng Thị Ngọc Hân" },
  ],
  toast: { title: `“${file}” deleted`, description: url, undo: "Rückgängig machen" },
  statuses: {
    passed: "Passed: review-accessibility-before-publishing-a-release",
    failed: `Failed: ${file} could not be read, so nothing was installed`,
    untested: "Untested: Safari 27 on iPhone, with a screen reader and larger text",
  },
}

const none: ShowcaseData = { ...demo, facts: [], sections: [], links: [], chapters: [], quote: { text: "" } }

const one: ShowcaseData = { ...demo, facts: demo.facts.slice(0, 1), sections: ["Work"], links: demo.links.slice(0, 1), chapters: [{ slug: "04--colour", name: "Colour" }] }

const count = <T,>(length: number, make: (number: number) => T) => Array.from({ length }, (_, i) => make(i + 1))
const lots: ShowcaseData = {
  ...demo,
  facts: count(200, (n) => [`Question ${n}`, `Answer ${n}`]),
  sections: count(14, (n) => `Section ${n}`),
  links: count(1000, (n) => ["#04--colour", `Link ${n.toLocaleString("en-GB")}`, "One line of context"]),
  chapters: count(200, (n) => ({ slug: "04--colour", name: `Chapter ${n}` })),
}

export const sets: Record<string, ShowcaseData> = { demo, worst, none, one, lots }
