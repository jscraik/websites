// The guide's chapters, read from BRAND-GUIDE.md, so no page keeps its own copy of the words.
import { compiledContent, getHeadings } from "@brainwav/brand-kit/guide";

export const chapters = getHeadings().filter(({ depth }) => depth === 2).map(({ slug, text }) => ({ slug, name: text.replace(/^\d+ \/ /, "") }));

// Chapters that have a page of their own. The rest are still on the home page.
export const pages: Record<string, string> = { Colour: "/colour/", "Type and imagery": "/type/", Voice: "/voice/" };

// What the home page says in place of a chapter that has moved.
const about: Record<string, string> = {
  Colour: "Six colours, which pairs are easy to read, and every exact value.",
  "Type and imagery": "Three fonts, six sizes, and how to choose a picture.",
  Voice: "What to say, what to leave out, and a box to test your own sentence.",
};

// Old links to a part that moved with its chapter.
export const moved = { "#colour-lab": "/colour/#colour-lab", "#typography": "/type/#typography" };

const html = await compiledContent();

// The finished text around and inside one chapter: before it, its title, what it says, and after it.
export function chapter(name: string) {
  const at = chapters.findIndex((c) => c.name === name);
  if (at < 0) throw new Error(`The guide has no chapter called ${name}`);
  const start = html.indexOf(`<h2 id="${chapters[at].slug}"`);
  const next = chapters[at + 1];
  const end = next ? html.indexOf(`<h2 id="${next.slug}"`) : html.length;
  const titleEnd = html.indexOf("</h1>", start) + "</h1>".length;
  if (start < 0 || end < titleEnd) throw new Error(`Cannot find the start and end of ${name}`);
  const opening = html.slice(start, titleEnd);
  return { ...chapters[at], next, before: html.slice(0, start), opening, title: opening.match(/<h1[^>]*>(.*)<\/h1>/s)![1], body: html.slice(titleEnd, end), after: html.slice(end) };
}

// The home page: whole chapters, or the opening and a link for those with a page of their own.
export const home = chapters.map(({ name }, index) => {
  const { before, opening, body } = chapter(name);
  const start = index === 0 ? before : "";
  return pages[name]
    ? { html: start + opening, name, href: pages[name], about: about[name] }
    : { html: start + opening + body };
});

// Cuts out a part that DESIGN.md generates, by the comments around it.
export function take(body: string, part: string) {
  const found = body.match(new RegExp(`<!-- from DESIGN\\.md: ${part} -->([\\s\\S]*?)<!-- end ${part} -->`));
  if (!found) throw new Error(`The guide has no ${part} part`);
  return { part: found[1], rest: body.replace(found[0], "") };
}
