/** One step of the Army career, oldest first. */
export type CareerStep = { title: string; detail: string };

/** One project row. A project without a href is shown but does not link anywhere. */
export type HomeProject = {
  id: "skillsproof" | "skills-sdk" | "brand-guide";
  title: string;
  summary: string;
  href?: string;
};

export const careerPath: CareerStep[] = [
  { title: "Chef", detail: "Where my Army career began" },
  { title: "Instructor", detail: "Standards and training" },
  { title: "Warrant Officer", detail: "Class 1, after 22 years of service" }
];

export const homeProjects: HomeProject[] = [
  {
    id: "skills-sdk",
    title: "Skills SDK",
    summary: "Find faults in an AI skill’s files before you share or install it. The check never runs the skill or changes anything.",
    href: "/work/skills-sdk/"
  },
  {
    id: "skillsproof",
    title: "SkillsProof",
    summary: "See which checks a skill has passed, which need attention, and what the Tessl Registry says about it.",
    href: "/work/skillsbar/"
  },
  {
    // The guide is not published, so it has no link yet.
    id: "brand-guide",
    title: "Brand guide",
    summary: "One design system for this site and brAInwav, designed and built as a working guide."
  }
];
