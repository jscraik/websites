import { describe, expect, it } from "vitest";
import { publicProfile } from "./public-profile";

describe("publicProfile", () => {
  it("keeps the search description short enough to show in full", () => {
    expect(publicProfile.summary.length).toBeLessThanOrEqual(160);
  });

  it("shows the same email address as the one it opens", () => {
    expect(publicProfile.links.email).toBe(`mailto:${publicProfile.links.emailLabel}`);
  });
});
