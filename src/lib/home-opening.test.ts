import { describe, expect, it } from "vitest";
import { homeProjects } from "./home-opening";

describe("homeProjects", () => {
  it("lists Skills SDK first", () => {
    expect(homeProjects[0].id).toBe("skills-sdk");
  });

  it("leaves only the unpublished brand guide without a link", () => {
    const unlinked = homeProjects.filter(({ href }) => !href).map(({ id }) => id);
    expect(unlinked).toEqual(["brand-guide"]);
  });
});
