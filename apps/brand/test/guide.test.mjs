import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { test } from "node:test";

const output = new URL("../dist/", import.meta.url);
const html = readFileSync(new URL("index.html", output), "utf8");

test("each chapter has a distinct working destination", () => {
  const nav = html.match(/<nav\b[^>]*>([\s\S]*?)<\/nav>/)[1];
  const links = [...nav.matchAll(/href="#([^"]+)"/g)].map(match => match[1]);
  assert.equal(links.length, 10);
  assert.equal(new Set(links).size, 10);
  for (const slug of links) assert.ok(html.includes(`id="${slug}"`), slug);
});

test("guide stays local and includes the supplied artwork", () => {
  assert.match(html, /noindex,nofollow/);
  const images = [...html.matchAll(/<img\b[^>]*?\bsrc="([^"]+)"/g)];
  assert.equal(images.length, 7); // The artwork twice, the tab icon and four covers.
  for (const [, src] of images) assert.ok(existsSync(new URL(src.replace(/^\//, ""), output)), src);
});
