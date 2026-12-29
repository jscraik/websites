import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fingerprint, five, four, identity, picture, savedFingerprint, scope, sitePages } from "../lab/glance.mjs";

test("the identity and client boundary have a dedicated band above the rule panels", async () => {
  assert.equal(identity, "Jamie Scott Craik and brAInwav");
  assert.match(scope, /current identity.*client’s own brief/);
  const { default: sharp } = await import("sharp");
  const { width, height } = await sharp(picture).metadata();
  for (const [left, right] of [[0, 530], [530, width]]) {
    const strip = await sharp(picture).extract({ left, top: height - 392, width: right - left, height: 76 }).greyscale().raw().toBuffer();
    const light = strip.filter(value => value > 180).length;
    assert.ok(light > 500 && light < strip.length / 3, "expected readable light lettering on a dark band");
  }
});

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
