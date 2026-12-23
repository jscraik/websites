import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { test } from "node:test";

const output = new URL("../dist/", import.meta.url);
const html = readFileSync(new URL("index.html", output), "utf8");

test("each chapter has a distinct working destination", () => {
  const nav = html.match(/<nav\b[^>]*>([\s\S]*?)<\/nav>/)[1];
  const all = [...nav.matchAll(/href="([^"]+)"/g)].map(match => match[1]);
  const own = all.filter(href => href.startsWith("/"));
  for (const href of own) assert.ok(existsSync(new URL("." + href + "index.html", output)), href);
  const links = all.filter(href => href.startsWith("#")).map(href => href.slice(1));
  assert.equal(all.length, 10);
  assert.equal(new Set(all).size, 10);
  for (const slug of links) assert.ok(html.includes(`id="${slug}"`), slug);
});

const guide = readFileSync(new URL("../../../packages/brand-kit/BRAND-GUIDE.md", import.meta.url), "utf8");
const words = (text) => text.replace(/<!--[\s\S]*?-->|<[^>]+>|\*\*/g, " ").replace(/&#39;|[’‘]/g, "'").replace(/\s+/g, " ");

// Every sentence a chapter says in BRAND-GUIDE.md must still be on its page.
function keepsEverything(path, from, to) {
  const page = readFileSync(new URL(path + "/index.html", output), "utf8"), said = words(page);
  assert.match(page, /noindex,nofollow/);
  const chapter = guide.slice(guide.indexOf(from), guide.indexOf(to));
  const sentences = words(chapter.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/^\|.*$/gm, "").replace(/^#+.*$/gm, "")).split(/(?<=\.) /).map((s) => s.trim()).filter(Boolean);
  assert.ok(sentences.length > 12);
  for (const [, ...cells] of chapter.matchAll(/^\|(?!-)(.+?)\|(.+?)\|/gm)) for (const cell of cells) assert.ok(said.includes(words(cell).trim()), cell);
  for (const sentence of sentences) assert.ok(said.replace(/ ([.,])/g, "$1").includes(sentence), sentence);
  for (const [, href] of page.matchAll(/<a\b[^>]*?href="#([^"]+)"/g)) assert.ok(page.includes(`id="${href}"`), href);
  return page;
}

test("Type and imagery has its own page, and nothing it said is lost", () => {
  keepsEverything("type", "## 05 / ", "## 06 / ");
  assert.match(html, /id="05--type-and-imagery"/);
  assert.ok(html.includes('"#typography":"/type/#typography"'));
});

test("Voice has its own page, and nothing it said is lost", () => {
  const page = keepsEverything("voice", "## 06 / ", "## 07 / ");
  assert.match(html, /id="06--voice"/);
  assert.equal(page.match(/<ul class="ch-says">[\s\S]*?<\/ul>/)[0].match(/<li>/g).length, 5);
});

test("the sentence check finds words to leave out and long sentences, and nothing else", async () => {
  const { checkVoice } = await import("../src/components/voice-check.ts");
  const avoid = ["unlock", "seamless", "game-changing"];
  assert.deepEqual(checkVoice("Unlock a game-changing workflow.", avoid).found, ["unlock", "game-changing"]);
  assert.deepEqual(checkVoice("The unlocked file is seamlessly named.", avoid).found, []);
  assert.deepEqual(checkVoice("word ".repeat(21).trim() + ". Short one.", avoid).long, [21]);
  assert.deepEqual(checkVoice("word ".repeat(20).trim() + ".", avoid).long, []);
  assert.equal(checkVoice("  \n ", avoid).empty, true);
});

test("Colour has its own page, and nothing it said is lost", () => {
  const colour = readFileSync(new URL("colour/index.html", output), "utf8");
  assert.match(colour, /noindex,nofollow/);
  const chapter = guide.slice(guide.indexOf("## 04 / Colour"), guide.indexOf("## 05 / "));
  for (const [value] of chapter.matchAll(/#[\da-f]{6}\b|\d+\.\d+:1/g)) assert.ok(colour.includes(value), value);
  for (const words of ["Ask the printer to proof", "Keep the supplied image intact", "Never pair the accents for text", "Green means passed"]) {
    assert.ok(chapter.includes(words) && colour.includes(words), words);
  }
  // Old links to either place still arrive somewhere useful.
  assert.match(html, /id="04--colour"/);
  assert.ok(html.includes('"#colour-lab":"/colour/#colour-lab"'));
  // From here, every other chapter is a link back to the home page.
  for (const [, href] of colour.matchAll(/<a\b[^>]*?href="#([^"]+)"/g)) assert.ok(colour.includes(`id="${href}"`), href);
});

test("character pictures open three chapters and no more", () => {
  const css = readFileSync(new URL("../src/guide.css", import.meta.url), "utf8");
  for (const name of ["messaging", "motion", "handover"]) {
    const src = html.match(new RegExp(`--open-${name}:url\\(([^)]+)\\)`))?.[1];
    assert.ok(src, name);
    assert.ok(src.startsWith("data:") || existsSync(new URL(src.replace(/^\//, ""), output)), src);
    assert.match(css, new RegExp(`var\\(--open-${name}\\)`));
  }
  assert.equal(new Set(html.match(/--open-\w+/g)).size, 3);
});

test("guide stays local and includes the supplied artwork", () => {
  assert.match(html, /noindex,nofollow/);
  const images = [...html.matchAll(/<img\b[^>]*?\bsrc="([^"]+)"/g)];
  assert.equal(images.length, 6); // The artwork, the tab icon and four covers.
  for (const [, src] of images) assert.ok(existsSync(new URL(src.replace(/^\//, ""), output)), src);
});
