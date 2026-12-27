import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { test } from "node:test";

const output = new URL("../dist/", import.meta.url);
const html = readFileSync(new URL("index.html", output), "utf8");
const foundations = readFileSync(new URL("foundations/index.html", output), "utf8");

test("each chapter has a distinct working destination", () => {
  const nav = html.match(/<nav\b[^>]*>([\s\S]*?)<\/nav>/)[1];
  const all = [...nav.matchAll(/href="([^"]+)"/g)].map(match => match[1]);
  const own = all.filter(href => href.startsWith("/"));
  for (const href of own) assert.ok(existsSync(new URL("." + href + "index.html", output)), href);
  const links = all.filter(href => href.startsWith("#")).map(href => href.slice(1));
  assert.equal(all.length, 11);
  assert.equal(new Set(all).size, 11);
  assert.ok(own.includes("/art-direction/"));
  for (const slug of links) assert.ok(html.includes(`id="${slug}"`), slug);
});

test("Art Direction keeps the evidence and the limits in the print", () => {
  const page = readFileSync(new URL("art-direction/index.html", output), "utf8");
  assert.match(html, /id="11--art-direction"[\s\S]*?Open Art Direction/);
  assert.match(page, /class="ch-next" href="\/foundations\/"/);
  assert.match(page, /data-view="Whole"/);
  assert.match(page, /data-network="true"/);
  for (const label of ["01 · Print", "02 · Network", "Compare versions"]) assert.ok(page.includes(label), label);
  const network = page.split('class="thread-print"')[1].split('data-side=')[0];
  assert.equal(network.match(/class="evidence-cloud"/g).length, 8);
  assert.ok(page.includes("Trace the evidence"));
  assert.ok(network.match(/<circle /g).length > 300);
  assert.ok(network.match(/M\d+ \d+L/g).length > 300);
  assert.ok(network.includes('stroke-dasharray="10 6"'));
  assert.match(page, /<title id="print-title"/);
  for (const word of ["Local", "Installed", "Passed", "Untested"]) assert.ok(page.includes(">" + word + "</tspan>"));
  assert.ok(page.includes("Their size and number carry no data."));
  assert.ok(readFileSync(new URL("type/index.html", output), "utf8").includes('class="ch-next" href="/art-direction/"'));
});

const guide = readFileSync(new URL("../../../packages/brand-kit/BRAND-GUIDE.md", import.meta.url), "utf8");
const words = (text) => text.replace(/\\$|^> |`/gm, "").replace(/[“”]|&quot;/g, '"').replaceAll('<span class="bw-ai">AI</span>', "AI").replace(/<\/?code>/g, "").replace(/<!--[\s\S]*?-->|<[^>]+>|\*\*/g, " ").replace(/&#39;|[’‘]/g, "'").replace(/\s+/g, " ");

test("Purpose quotes the chapter and reserves space for Start here in both states", () => {
  const tile = html.match(/<a [^>]*href="\/purpose\/"[^>]*>\s*<span class="t">Purpose[\s\S]*?<\/a>/)?.[0];
  assert.ok(tile);
  assert.doesNotMatch(tile, /<details|<button/);
  const quotes = [...tile.matchAll(/>“([^”]+)”<\/text>/g)];
  assert.equal(quotes.length, 5);
  const purpose = guide.slice(guide.indexOf("## 01 /"), guide.indexOf("## 02 /"));
  for (const [, quote] of quotes) assert.ok(purpose.includes(quote), quote);
  assert.match(html, /Show a sample handover[\s\S]*?0\.4\.2 passed locally\.[\s\S]*?<\/details>/);
  const labels = [...html.matchAll(/<text ([^>]+)>Start here<\/text>/g)];
  assert.equal(labels.length, 3);
  for (const [, attributes] of labels) assert.match(attributes, /x="500".*text-anchor="middle" textLength="910" lengthAdjust="spacingAndGlyphs"/);
});

// Every sentence a chapter says in BRAND-GUIDE.md must still be on its page.
function keepsEverything(path, from, to) {
  const page = readFileSync(new URL(path + "/index.html", output), "utf8"), said = words(page);
  assert.match(page, /noindex,nofollow/);
  const chapter = guide.slice(guide.indexOf(from), to ? guide.indexOf(to) : undefined).replace(/^<div class="(demo|prints)">.*$/gm, "").replace(/^!\[.*$/gm, "");
  const sentences = words(chapter.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/^\|.*$/gm, "").replace(/^#+.*$/gm, "").replace(/^- /gm, "")).split(/(?<=\.) /).map((s) => s.trim()).filter(Boolean);
  assert.ok(sentences.length > 5, "The chapter could not be read");
  for (const [, ...cells] of chapter.matchAll(/^\|(?!-)(.+?)\|(.+?)\|/gm)) for (const cell of cells) assert.ok(said.includes(words(cell).trim()), cell);
  for (const sentence of sentences) assert.ok(said.replace(/ ([.,])/g, "$1").includes(sentence.replace(/ ([.,])/g, "$1")), sentence);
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

test("Artwork has its own page, and nothing it said is lost", () => {
  const page = keepsEverything("artwork", "## 03 / ", "## 04 / ");
  assert.match(html, /id="03--artwork"/);
  for (const [, alt] of guide.slice(guide.indexOf("## 03 / "), guide.indexOf("## 04 / ")).matchAll(/^!\[([^\]]+)\]/gm)) assert.ok(page.includes(`alt="${alt}"`), alt);
  assert.equal(page.match(/<ul class="ch-wrong">[\s\S]*?<\/ul>/)[0].match(/<li\b/g).length, 6);
});

test("Type and imagery has its own page, and nothing it said is lost", () => {
  keepsEverything("type", "## 05 / ", "## 06 / ");
  assert.match(html, /id="05--type-and-imagery"/);
  assert.ok(html.includes('"#typography":"/type/#typography"'));
});

test("Print and presentations has its own page, and nothing it said is lost", () => {
  const page = keepsEverything("print", "## 09 / ", "## 10 / ");
  assert.match(html, /id="09--print-and-presentations"/);
  assert.equal(page.match(/<div class="prints">/g).length, 3);
});

test("Handover has its own page, and nothing it said is lost", () => {
  const page = keepsEverything("handover", "## 10 / ", "## 11 / ");
  assert.match(page, /class="ch-next[^"]*" href="\/art-direction\/"/);
  assert.match(html, /id="10--handover"/);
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
  const components = readFileSync(new URL("components/index.html", output), "utf8");
  const sent = [...components.matchAll(/props="([^"]*)"/g)].map(([, props]) => props.replace(/&quot;/g, '"')).find((props) => props.includes('"chapters"'));
  const contents = html.match(/<nav aria-label="All chapters">([\s\S]*?)<\/nav>/)[1], tiles = html.match(/<nav class="mosaic"[^>]*>([\s\S]*?)<\/nav>/)[1];
  const hrefs = (part) => [...part.matchAll(/<a\b[^>]*?href="([^"]+)"/g)].map(([, href]) => href).sort();
  const chapters = [...sent.matchAll(/"href":\[0,"([^"]+)"\]/g)].map(([, href]) => href).sort();
  assert.equal(chapters.length, 11);
  assert.deepEqual(hrefs(tiles), chapters);
  for (const href of chapters) assert.ok(hrefs(contents).includes(href), href);
});

test("links between the design and taste files work inside the guide", () => {
  const shown = foundations.slice(foundations.indexOf('<div class="source"'));
  for (const id of ["design-file", "taste-library", "taste-direction", "taste-decisions"]) assert.ok(shown.includes(`id="${id}"`), id);
  assert.doesNotMatch(shown, /href="[^"#]*\.(md|css|yaml)[#"]/);
  assert.ok([...shown.matchAll(/href="#taste-direction--/g)].length > 40);
  // A rule the home page doesn't show is linked on the chapter page that does.
  assert.ok(shown.includes('href="/artwork/#cover-images"'));
  assert.ok(readFileSync(new URL("artwork/index.html", output), "utf8").includes('id="cover-images"'));
  const ids = [...foundations.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id);
  assert.equal(new Set(ids).size, ids.length, "Two parts of the page share an id");
});

test("DESIGN.md links into taste files without treating ui/README.md as the catalogue", () => {
  const page = readFileSync(new URL("foundations/index.html", output), "utf8");
  const design = page.split('id="design-file"')[1].split("</details>")[0];
  for (const target of ["taste-decisions", "taste-direction--approved-comparison-rules", "taste-library--how-to-add-a-reference", "taste-brief"]) {
    assert.ok(design.includes(`href="#${target}"`), `Missing link from DESIGN.md to ${target}`);
    assert.ok(page.includes(`id="${target}"`), `Missing destination for ${target}`);
  }
  assert.ok(design.includes("<code>ui/</code> (a file in the repository)"));
  const ids = new Set([...page.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id));
  for (const [, id] of page.matchAll(/href="#((?:taste-|design-file)[^"]*)"/g)) {
    assert.ok(ids.has(id), `No destination for #${id} in Foundations`);
  }
});

test("the tagline opens the home page and is not a second heading in Messaging", () => {
  const opening = html.slice(html.indexOf('id="07--messaging"'), html.indexOf('id="08--digital"'));
  assert.match(opening.replace(/<\/?span>/g, ""), /<h3[^>]*>You can pick up an AI-assisted change/);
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

test("Contents describes all six interactive examples on home and chapter pages", () => {
  const colour = readFileSync(new URL("colour/index.html", output), "utf8");
  for (const page of [html, colour]) {
    const examples = page.match(/<nav[^>]*aria-labelledby="examples-title"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
    assert.ok(examples);
    const links = [...examples.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(([, href]) => href);
    assert.deepEqual(links, ["foundations", "spacing", "motion", "small-details", "components", "accessibility"].map(id => "/" + id + "/"));
    assert.equal(examples.match(/<small>[^<]+<\/small>/g)?.length, 6);
  }
});

test("Motion opens with a replayable ASCII wave alongside Messaging and Handover artwork", () => {
  const motion = readFileSync(new URL("motion/index.html", output), "utf8");
  assert.equal(motion.split('id="ascii-wave"').length - 1, 1);
  assert.match(motion, /<use[^>]+href="#ascii-wave"[^>]+data-pulse/);
  assert.match(motion, /<button[^>]+data-replay[^>]*>Replay/);
  assert.match(motion, /<button(?=[^>]*aria-pressed="false")[^>]+data-slow/);
  assert.doesNotMatch(motion, /--open-motion/);
  // The other two show their picture twice on the home page: on the tile and in the band.
  for (const name of ["messaging", "handover"]) {
    const src = readFileSync(new URL(name + "/index.html", output), "utf8").match(/<img class="ch-picture" src="([^"]+)"/)[1];
    assert.equal(html.split(`src="${src}"`).length - 1, 2, name);
  }
});

test("guide stays local and includes the supplied artwork", () => {
  assert.match(html, /noindex,nofollow/);
  const images = [...html.matchAll(/<img\b[^>]*?\bsrc="([^"]+)"/g)];
  assert.equal(images.length, 14); // The opening neuron, six tiles and seven bands that show a picture file. The rest are drawn on the page.
  assert.equal(html.match(/<section class="band /g).length, 11);
  for (const [, src] of images) assert.ok(src.startsWith("data:") || existsSync(new URL(src.replace(/^\//, ""), output)), src);
});

test("a link to the brand guide as a whole opens its home page", () => {
  const shown = readFileSync(new URL("foundations/index.html", output), "utf8");
  const files = shown.slice(shown.indexOf('<div class="source"'));
  assert.ok(files.includes('href="/">'), "no link to the guide's home page");
  assert.doesNotMatch(files, /href="#top"/);
});

test("late content holds its space: pictures by shape, words by skeleton", () => {
  const bands = [...html.matchAll(/<div class="picture"[^>]*>\s*(<img[^>]*>)/g)].map(([, img]) => img);
  assert.equal(bands.length, 6);
  for (const img of bands) {
    const [, w] = img.match(/width="(\d+)"/), [, h] = img.match(/height="(\d+)"/);
    assert.equal(Number(img.match(/--shape:\s*([\d.]+)/)?.[1]).toFixed(3), (w / h).toFixed(3), img);
  }
  for (const page of ["accessibility", "foundations"]) {
    const shown = readFileSync(new URL(`${page}/index.html`, output), "utf8");
    assert.match(shown, /data-slot="skeleton" aria-hidden="true"/, page);
  }
});

test("every Messaging product signature keeps the orange AI and the full name", () => {
  const messaging = readFileSync(new URL("messaging/index.html", output), "utf8");
  const listings = messaging.match(/<ul class="ch-listings">([\s\S]*?)<\/ul>/)[1];
  const signatures = [...listings.matchAll(/<li>\s*<strong>(.*?)<\/strong>\s*<span>(.*?)<\/span>\s*<p/g)];
  assert.deepEqual(signatures.map(([, product]) => product), ["Skills SDK", "SkillsProof", "rSearch", "wSearch"]);
  for (const [, product, byline] of signatures) {
    assert.equal(byline, 'by br<span class="bw-ai">AI</span>nwav');
    assert.ok(messaging.includes("<strong>" + product + " " + byline + "</strong>"));
  }
});

test("every guide route starts with one native page title before scripts run", () => {
  const routes = readdirSync(output, { recursive: true }).filter((path) => path.endsWith("index.html"));
  assert.ok(routes.length >= 18);
  for (const route of routes) {
    const page = readFileSync(new URL(route, output), "utf8");
    const main = page.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
    const levels = Array.from(main.matchAll(/<h([1-6])\b/g), ([, n]) => Number(n));
    assert.equal(levels[0], 1, route);
    assert.equal((page.match(/<h1\b/g) ?? []).length, 1, route);
    assert.ok(levels.every((level, i) => !i || level <= levels[i - 1] + 1), route + " skips a heading level");
  }
  assert.equal((html.match(/<h2 id="\d+--[^>]*>[^<]*<\/h2>\s*<h3 /g) ?? []).length, 11);
});

test("the homepage picks out AI in the tagline, introduction and Purpose copy", () => {
  const ai = '<span class="bw-ai">AI</span>';
  assert.ok(html.includes('<h1 id="build-with-ai-know-what-worked">Build with ' + ai + '.'));
  assert.ok(html.includes("and the br" + ai + "nwav studio."));
  assert.ok(html.includes("the name br" + ai + "nwav,"));
});

test("Handover links to the three design documents where the guide renders them", () => {
  const handover = readFileSync(new URL("handover/index.html", output), "utf8");
  const cards = handover.match(/<ul class="ch-files">([\s\S]*?)<\/ul>/)[1];
  for (const [file, anchor] of [["DESIGN.md", "design-file"], ["taste/DIRECTION.md", "taste-direction"], ["taste/DECISIONS.md", "taste-decisions"]]) {
    assert.ok(existsSync(new URL("../../../packages/brand-kit/" + file, import.meta.url)), file);
    assert.ok(cards.includes('href="/foundations/#' + anchor + '">' + file + '</a>'), file);
    assert.ok(foundations.includes('id="' + anchor + '"'), anchor);
  }
});
