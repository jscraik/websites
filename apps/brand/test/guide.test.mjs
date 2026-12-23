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
const words = (text) => text.replace(/\\$|^> |`/gm, "").replace(/[“”]|&quot;/g, '"').replace(/<\/?code>/g, "").replace(/<!--[\s\S]*?-->|<[^>]+>|\*\*/g, " ").replace(/&#39;|[’‘]/g, "'").replace(/\s+/g, " ");

// Every sentence a chapter says in BRAND-GUIDE.md must still be on its page.
function keepsEverything(path, from, to) {
  const page = readFileSync(new URL(path + "/index.html", output), "utf8"), said = words(page);
  assert.match(page, /noindex,nofollow/);
  const chapter = guide.slice(guide.indexOf(from), guide.indexOf(to)).replace(/^<div class="demo">.*$/m, "");
  const sentences = words(chapter.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/^\|.*$/gm, "").replace(/^#+.*$/gm, "").replace(/^- /gm, "")).split(/(?<=\.) /).map((s) => s.trim()).filter(Boolean);
  assert.ok(sentences.length > 5, "The chapter could not be read");
  for (const [, ...cells] of chapter.matchAll(/^\|(?!-)(.+?)\|(.+?)\|/gm)) for (const cell of cells) assert.ok(said.includes(words(cell).trim()), cell);
  for (const sentence of sentences) assert.ok(said.replace(/ ([.,])/g, "$1").includes(sentence), sentence);
  for (const [, href] of page.matchAll(/<a\b[^>]*?href="#([^"]+)"/g)) assert.ok(page.includes(`id="${href}"`), href);
  return page;
}

test("Purpose has its own page, and nothing it said is lost", () => {
  const page = keepsEverything("purpose", "## 01 / ", "## 02 / ");
  assert.match(html, /id="01--purpose"/);
  assert.equal(page.match(/<ul class="ch-five">[\s\S]*?<\/ul>/)[0].match(/<li\b/g).length, 5);
});

test("Positioning has its own page, and nothing it said is lost", () => {
  const page = keepsEverything("positioning", "## 02 / ", "## 03 / ");
  assert.match(html, /id="02--positioning"/);
  assert.equal(page.match(/<ul class="ch-signs">[\s\S]*?<\/ul>/)[0].match(/<li\b/g).length, 4);
});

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

test("Messaging has its own page, and nothing it said is lost", () => {
  const page = keepsEverything("messaging", "## 07 / ", "## 08 / ");
  assert.match(html, /id="07--messaging"/);
  assert.match(page, /Skills SDK<\/strong>/);
});

test("Digital has its own page, and nothing it said is lost", () => {
  const page = keepsEverything("digital", "## 08 / ", "## 09 / ");
  assert.match(html, /id="08--digital"/);
  // The sample screen is drawn on the page in place of the old block.
  for (const said of ["Check a skill before you run it.", "The files stay unchanged.", "Read the quick start"]) assert.ok(page.includes(said), said);
  assert.equal(page.match(/id="digital-visuals"/g).length, 1);
});

test("every link to a chapter arrives at the same place", () => {
  // The carousel gets its links as data for the browser, so read them from there.
  const sent = [...html.matchAll(/props="([^"]*)"/g)].map(([, props]) => props.replace(/&quot;/g, '"')).find((props) => props.includes('"chapters"'));
  const contents = html.match(/<nav aria-label="All chapters">([\s\S]*?)<\/nav>/)[1], tiles = html.match(/<nav class="mosaic"[^>]*>([\s\S]*?)<\/nav>/)[1];
  const hrefs = (part) => [...part.matchAll(/<a\b[^>]*?href="([^"]+)"/g)].map(([, href]) => href).sort();
  const chapters = [...sent.matchAll(/"href":\[0,"([^"]+)"\]/g)].map(([, href]) => href).sort();
  assert.equal(chapters.length, 10);
  assert.deepEqual(hrefs(tiles), chapters);
  for (const href of chapters) assert.ok(hrefs(contents).includes(href), href);
});

test("links between the design and taste files work inside the guide", () => {
  const shown = html.slice(html.indexOf('<div class="source"'));
  for (const id of ["design-file", "taste-library", "taste-direction", "taste-decisions"]) assert.ok(shown.includes(`id="${id}"`), id);
  assert.doesNotMatch(shown, /href="[^"#]*\.(md|css|yaml)[#"]/);
  assert.ok([...shown.matchAll(/href="#taste-direction--/g)].length > 40);
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id);
  assert.equal(new Set(ids).size, ids.length, "Two parts of the page share an id");
});

test("the tagline opens the home page and is not a second heading in Messaging", () => {
  const opening = html.slice(html.indexOf('id="07--messaging"'), html.indexOf('id="08--digital"'));
  assert.match(opening.replace(/<\/?span>/g, ""), /<h1[^>]*>You can pick up an AI-assisted change/);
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
  for (const name of ["motion", "handover"]) {
    const src = html.match(new RegExp(`--open-${name}:url\\(([^)]+)\\)`))?.[1];
    assert.ok(src, name);
    assert.ok(src.startsWith("data:") || existsSync(new URL(src.replace(/^\//, ""), output)), src);
    assert.match(css, new RegExp(`var\\(--open-${name}\\)`));
  }
  assert.equal(new Set(html.match(/--open-\w+/g)).size, 2);
  // Messaging shows its picture twice: on its tile and in its band.
  const letters = readFileSync(new URL("messaging/index.html", output), "utf8").match(/<img class="ch-picture" src="([^"]+)"/)[1];
  assert.equal(html.split(`src="${letters}"`).length - 1, 2);
});

test("guide stays local and includes the supplied artwork", () => {
  assert.match(html, /noindex,nofollow/);
  const images = [...html.matchAll(/<img\b[^>]*?\bsrc="([^"]+)"/g)];
  assert.equal(images.length, 14); // The artwork, the tab icon, four covers, five tiles and three bands that show a picture file.
  assert.equal(html.match(/<section class="band /g).length, 7);
  for (const [, src] of images) assert.ok(src.startsWith("data:") || existsSync(new URL(src.replace(/^\//, ""), output)), src);
});
