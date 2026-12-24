import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fingerprint, five, four, savedFingerprint, sitePages } from "../lab/glance.mjs";

test("the style picture matches the colours, fonts and page photographs it was made from", async () => {
  assert.equal(await savedFingerprint(), fingerprint(), "Run node apps/brand/lab/glance.mjs, then look at the new picture");
});

test("the style picture shows every page of the guide", () => {
  assert.deepEqual(["index", ...four, ...five].sort(), sitePages().sort(), "Photograph the new page into apps/brand/lab/pages, then place it in apps/brand/lab/glance.mjs");
});

test("every file an agent starts from tells it to open the style picture", () => {
  for (const file of ["AGENTS.md", ...["DESIGN.md", "SKILL.md", "taste/README.md", "taste/DIRECTION.md", "taste/DECISIONS.md"].map((name) => `packages/brand-kit/${name}`)]) {
    const text = readFileSync(new URL(`../../../${file}`, import.meta.url), "utf8");
    assert.match(text, /open[\s\S]{0,60}style-at-a-glance\.png/i, file);
  }
});

test("the style picture and the three design files all lead to each other", () => {
  const files = ["DESIGN.md", "taste/DIRECTION.md", "taste/DECISIONS.md"], kit = new URL("../../../packages/brand-kit/", import.meta.url);
  for (const file of files) {
    const here = new URL(file, kit), text = readFileSync(here, "utf8");
    const links = new Set([...text.matchAll(/\]\(([^)#\s]+)/g)].map(([, link]) => new URL(link, here).href));
    for (const other of ["taste/style-at-a-glance.png", ...files]) {
      if (other !== file) assert.ok(links.has(new URL(other, kit).href), `${file} needs a link to ${other}`);
    }
  }
});
