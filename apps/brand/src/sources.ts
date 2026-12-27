// The files agents read, shown at the end of Foundations, with their links to each other kept working.
import { dirname, join } from "node:path/posix";
import { compiledContent as design } from "@brainwav/brand-kit/design";
import { compiledContent as direction } from "@brainwav/brand-kit/taste";
import { compiledContent as references } from "@brainwav/brand-kit/references";
import { compiledContent as decisions } from "@brainwav/brand-kit/decisions";
import { compiledContent as brief } from "@brainwav/brand-kit/project-brief";
import { guideHref } from "./guide";

const files = [
  { file: "DESIGN.md", id: "design-file", label: "All design decisions (the file agents read)", read: design },
  { file: "taste/README.md", id: "taste-library", label: "Taste library: every reference, by type", read: references },
  { file: "taste/DIRECTION.md", id: "taste-direction", label: "Taste direction: what to borrow from each reference", read: direction },
  { file: "taste/DECISIONS.md", id: "taste-decisions", label: "Taste decisions: chosen, turned down and proposed", read: decisions },
  { file: "taste/PROJECT-BRIEF.md", id: "taste-brief", label: "Project checklist for private, paid and university work", read: brief },
];

export const sources = await Promise.all(files.map(async ({ file, id, label, read }) => {
  const html = (await read())
    // A complete document starts two levels below the page title, under Source files.
    .replace(/<(\/?)h([1-4])(?=[\s>])/g, (_, slash, depth) => '<' + slash + 'h' + (Number(depth) + 2))
    // Each file's headings get its own prefix, so no two on the page share a name.
    .replace(/ id="([^"]+)"/g, (_, heading) => ` id="${id}--${heading}"`)
    .replace(/<a href="([^"]*)"([^>]*)>([\s\S]*?)<\/a>/g, (link, href, rest, text) => {
      if (/^https?:/.test(href)) return link;
      const [path, heading] = href.split("#");
      // Resolve from the referring document so taste/README.md and ui/README.md stay distinct.
      const name = path ? join(dirname(file), path) : file;
      if (name === "BRAND-GUIDE.md") return `<a href="${guideHref(heading)}"${rest}>${text}</a>`;
      const target = files.find((other) => other.file === name)?.id;
      return target ? `<a href="#${target}${heading ? `--${heading}` : ""}"${rest}>${text}</a>` : `${text} (a file in the repository)`;
    });
  return { id, label, html };
}));
