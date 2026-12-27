import { describe, expect, it } from "vitest";
import { homeProjects, type HomeProject } from "./home-opening";
import { visibleProjects, workProjects, type WorkProject } from "./work-list";

describe("curated projects", () => {
  for (const list of [homeProjects, workProjects]) {
    const surface = list === homeProjects ? "Home" : "Work";
    it.each(["draft", "unlisted"] as const)("hides %s entries on " + surface, (publicationState) => {
      const visible = visibleProjects<HomeProject | WorkProject>(list, [
        { id: "skills-sdk", data: { publicationState } },
        { id: "skillsbar", data: { publicationState: "published" } }
      ]);
      expect(visible.map(({ id }) => id)).toEqual(["skillsproof", "brand-guide"]);
    });
  }
});
