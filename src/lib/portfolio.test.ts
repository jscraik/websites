import { describe, expect, it } from "vitest";

import { byOrder, workRoute, type WorkEntry } from "./portfolio";

function workEntry(
  id: string,
  overrides: Partial<WorkEntry["data"]> = {}
): WorkEntry {
  return {
    id,
    data: {
      title: id,
      shortTitle: id,
      subtitle: "Subtitle",
      order: 1,
      publicationState: "published",
      isFeatured: true,
      featured: {
        ctaLabel: "Open",
        previewSummary: "Summary",
        previewTitle: "Preview",
        quote: "Quote",
        quoteLabel: "Label",
        visual: "article"
      },
      ...overrides
    }
  } as WorkEntry;
}

describe("portfolio helpers", () => {
  it("prefers a declared direct route", () => {
    expect(workRoute(workEntry("skillsbar", { href: "/demos/skillsbar/" }))).toBe(
      "/demos/skillsbar/"
    );
    expect(workRoute(workEntry("case-study"))).toBe("/work/case-study/");
  });

  it("sorts by the order in each entry", () => {
    const entries = [workEntry("second", { order: 2 }), workEntry("first", { order: 1 })];
    expect(entries.sort(byOrder).map(({ id }) => id)).toEqual(["first", "second"]);
  });
});
