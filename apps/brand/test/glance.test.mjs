import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fingerprint, savedFingerprint } from "../lab/glance.mjs";

test("the style picture matches the colours, fonts and artwork it was made from", async () => {
  assert.equal(await savedFingerprint(), fingerprint(), "Run node apps/brand/lab/glance.mjs, then look at the new picture");
});

test("every file an agent starts from tells it to open the style picture", () => {
  for (const file of ["AGENTS.md", ...["DESIGN.md", "SKILL.md", "taste/README.md", "taste/DIRECTION.md", "taste/DECISIONS.md"].map((name) => `packages/brand-kit/${name}`)]) {
    const text = readFileSync(new URL(`../../../${file}`, import.meta.url), "utf8");
    assert.match(text, /open[\s\S]{0,60}style-at-a-glance\.png/i, file);
  }
});
