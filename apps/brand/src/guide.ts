// The guide's chapters, read from BRAND-GUIDE.md, so no page keeps its own copy of the words.
import { compiledContent, getHeadings } from "@brainwav/brand-kit/guide";

// The page each chapter has.
export const pages: Record<string, string> = { Purpose: "/purpose/", Positioning: "/positioning/", Artwork: "/artwork/", Colour: "/colour/", "Type and imagery": "/type/", Voice: "/voice/", Messaging: "/messaging/", Digital: "/digital/", "Print and presentations": "/print/", Handover: "/handover/", "Art Direction": "/art-direction/" };

// Every link to a chapter uses this href, so the tiles, Contents and the carousel all arrive at the same place.
export const chapters = getHeadings().filter(({ depth }) => depth === 2).map(({ slug, text }) => {
  const name = text.replace(/^\d+ \/ /, "");
  if (!pages[name]) throw new Error(`${name} needs a page in src/pages, and a line in this list`);
  return { slug, name, href: pages[name] };
});

// What the home page says about each chapter.
const about: Record<string, string> = {
  Purpose: "Why Jamie chose the name brAInwav, who the tools help and the five principles behind them.",
  Positioning: "Which products belong, and how to sign each one.",
  Artwork: "The neuron, the name and the ring, and how much room each one needs.",
  Colour: "Six colours, which pairs are easy to read, and every exact value.",
  "Type and imagery": "Three fonts, six sizes, and how to choose a picture.",
  Voice: "What to say, what to leave out, and a box to test your own sentence.",
  Messaging: "The tagline, the promise behind it, and how to describe a product.",
  Digital: "Websites, social posts and email, and the words to use when you ask for a change.",
  "Print and presentations": "Cards, letters and slides to scale, and how large the artwork can print.",
  "Art Direction": "Try a texture, follow an agent’s work or turn the coded brain. Keep your favourite prints to compare.",
  Handover: "How to finish a piece of work: what changed, what passed and what comes next.",
};

// Old links to a part that moved with its chapter.
const movedExamples = Object.entries({
  "foundations": "foundations icon-sizes icon-library icon-filter token-study surface-depth proportion simplicity guide-sources",
  "spacing": "spacing-lab spacing-title scale-title",
  "motion": "motion compare-easing menu-origin press-feedback tap-area motion-groups",
  "small-details": "details reach quick-flick steady-numbers keyboard-speed change-direction phone-height",
  "components": "components families result-study product-table component-examples studio-work studio-controls studio-actions release-states input-examples button-states sample-version sample-result",
  "accessibility": "accessibility access-title",
}).flatMap(([path, ids]) => ids.split(" ").map(id => ["#" + id, "/" + path + "/#" + id]));
export const moved = { ...Object.fromEntries(movedExamples), "#colour-lab": "/colour/#colour-lab", "#gradients": "/colour/#gradients", "#typography": "/type/#typography" };

const html = await compiledContent();

// Where a link to one of the guide's headings goes: the page of the chapter that holds it.
export function guideHref(heading?: string) {
  if (!heading) return "/";
  const at = html.indexOf(`id="${heading}"`);
  if (at < 0) throw new Error(`The guide has no heading called ${heading}`);
  const owner = chapters.filter(({ slug }) => html.indexOf(`<h2 id="${slug}"`) <= at).at(-1);
  return owner ? `${owner.href}#${heading}` : `#${heading}`;
}

// Split one chapter into its opening, title and body.
export function chapter(name: string) {
  const at = chapters.findIndex((c) => c.name === name);
  if (at < 0) throw new Error(`The guide has no chapter called ${name}`);
  const start = html.indexOf(`<h2 id="${chapters[at].slug}"`);
  const next = chapters[at + 1];
  const end = next ? html.indexOf(`<h2 id="${next.slug}"`) : html.length;
  if (start < 0 || end <= start) throw new Error(`Cannot find the start and end of ${name}`);
  const section = html.slice(start, end);
  const heading = /<h1\b[^>]*>(.*?)<\/h1>/s.exec(section);
  if (!heading || !heading[1].trim()) throw new Error(`Missing title for the ${name} chapter`);
  const titleEnd = heading.index + heading[0].length;
  return { ...chapters[at], next, opening: section.slice(0, titleEnd), title: heading[1], body: section.slice(titleEnd) };
}

// The core message. The home page shows it for Messaging, because the tagline is already at the top of that page.
export function promise(body: string) {
  const found = body.match(/Core message<\/h3>\s*<p>(.*?)<\/p>/s);
  if (!found) throw new Error("Messaging has no core message");
  return found[1];
}

export const wordmark = 'br<span class="bw-ai">AI</span>nwav';

// The home page: the opening of each chapter, and a link to its page.
export const taglineId = getHeadings()[0].slug;
export const home = chapters.map(({ name, href }) => {
  const { opening, body } = chapter(name);
  // On the homepage the chapter number is h2. Keep the title and its anchor underneath it.
  const html = opening.replace(/<h1([^>]*)>(.*)<\/h1>/s, (_, attributes, title) => {
    const text = name === "Messaging"
      ? '<span>' + promise(body).replace("AI-assisted", "<span>AI-assisted</span>") + '</span>'
      : title;
    return '<h3' + attributes + '>' + text + '</h3>';
  });
  return { html, name, href, about: about[name].replaceAll("brAInwav", wordmark) };
});

// Cuts out a part that DESIGN.md generates, by the comments around it.
export function take(body: string, part: string) {
  const found = body.match(new RegExp(`<!-- from DESIGN\\.md: ${part} -->([\\s\\S]*?)<!-- end ${part} -->`));
  if (!found) throw new Error(`The guide has no ${part} part`);
  return { part: found[1], rest: body.replace(found[0], "") };
}
