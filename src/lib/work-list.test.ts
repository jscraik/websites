import { describe, expect, it } from "vitest";
import { homeProjects, type HomeProject } from "./home-opening";
import type { WorkEntry } from "./portfolio";
import { smallerProjects, visibleProjects, workProjects, type WorkProject } from "./work-list";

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

describe("smaller projects", () => {
  const entry = (id: string, order: number, publicationState = "published") =>
    ({ id, data: { title: id, subtitle: `About ${id}`, order, publicationState } }) as unknown as WorkEntry;

  it("lists published projects in order, without the ones shown above", () => {
    const entries = [entry("second", 2), entry("shown", 0), entry("first", 1), entry("hidden", 3, "draft")];
    expect(smallerProjects(entries, ["/work/shown/", undefined])).toEqual([
      { href: "/work/first/", title: "first", detail: "About first" },
      { href: "/work/second/", title: "second", detail: "About second" }
    ]);
  });
});
