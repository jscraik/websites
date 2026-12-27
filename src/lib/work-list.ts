import { byOrder, workRoute, type WorkEntry } from "./portfolio";

type ProjectEntry = { id: string; data: Pick<WorkEntry["data"], "publicationState" | "href"> };

/** Select by collection identity, keeping the unlinked guide outside the collection. */
export function visibleProjects<T extends { id: WorkProject["id"] }>(projects: T[], entries: ProjectEntry[]) {
  const published = new Set(entries
    .filter(({ data }) => data.publicationState === "published" && !data.href)
    .map(({ id }) => id));
  return projects.filter(({ id }) => id === "brand-guide" || published.has(id === "skillsproof" ? "skillsbar" : id));
}

/** Links under a project on the Work page. The first one is its case study, when it has one. */
export type WorkLink = { href: string; label: string };

/** A main project, told in the same three parts so employers can compare them. */
export type WorkProject = {
  id: "skills-sdk" | "skillsproof" | "brand-guide";
  title: string;
  summary: string;
  part: string;
  evidence: string;
  limit: string;
  links: WorkLink[];
};

export const workProjects: WorkProject[] = [
  {
    id: "skills-sdk",
    title: "Skills SDK",
    summary: "Finds faults in an AI skill’s files before you share or install it.",
    part: "I decided what it should check, studied how skills fail and set the standard it must meet. I used Codex and Claude, two AI coding tools, to write the code.",
    evidence: "The code is public. On 27 December 2026 it passed a good sample skill and blocked a broken one.",
    limit: "A pass means the files are put together correctly, not that the skill gives good results. Installing and publishing skills are still being built.",
    links: [
      { href: "/work/skills-sdk/", label: "Read the Skills SDK case study" },
      { href: "https://github.com/jscraik/skills-sdk", label: "See the code" }
    ]
  },
  {
    id: "skillsproof",
    title: "SkillsProof",
    summary: "Shows which checks a skill has passed, which need attention, and what the Tessl Registry says about it.",
    part: "I found the problem: old checks could make a changed skill look safe. I designed how the app shows this, then used Codex to build and test it.",
    evidence: "The code is public, and you can try a demo in your browser. The demo uses sample data.",
    limit: "It’s a prototype for Mac. There’s no finished release to download yet.",
    links: [
      { href: "/work/skillsbar/", label: "Read the SkillsProof case study" },
      { href: "/demos/skillsbar/", label: "Try the demo" },
      { href: "https://github.com/jscraik/skillsproof", label: "See the code" }
    ]
  },
  {
    // The guide is not published, so it has no links yet.
    id: "brand-guide",
    title: "Brand guide",
    summary: "One design system for this site and brAInwav.",
    part: "I chose the type, colours and artwork, and used AI coding tools to build it as a working guide.",
    evidence: "This page and the home page are built from it.",
    limit: "The guide itself isn’t published yet.",
    links: []
  }
];

/** Plain descriptions for the smaller projects, by collection id. */
const smallerWork: Record<string, string> = {
  "cli-proof-series": "Search Wikidata and arXiv from the command line."
};

/** Published projects that the page has not already shown above, for its short list. */
export function smallerProjects(entries: WorkEntry[], shownAbove: (string | undefined)[]) {
  return entries
    .filter(({ id, data }) => data.publicationState === "published" && !shownAbove.includes(`/work/${id}/`))
    .sort(byOrder)
    .map((entry) => ({ href: workRoute(entry), title: entry.data.title, detail: smallerWork[entry.id] ?? entry.data.subtitle }));
}
