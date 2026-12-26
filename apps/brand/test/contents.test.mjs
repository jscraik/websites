import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";

const output = new URL("../dist/", import.meta.url);
const current = (path) => {
  const html = readFileSync(new URL(path + "index.html", output), "utf8");
  const nav = html.split('id="toc"')[1].split("</nav>")[0] + html.split('aria-labelledby="examples-title"')[1].split("</nav>")[0];
  return [...nav.matchAll(/<a\b[^>]*aria-current="page"[^>]*>/g)].map(([link]) => link.match(/href="([^"]+)"/)[1]);
};

test("Contents marks one current page on a chapter page, and none on the home page", () => {
  assert.deepEqual(current(""), []);
  const pages = readdirSync(output).filter((name) => existsSync(new URL(name + "/index.html", output)));
  assert.ok(pages.length >= 5);
  for (const name of pages) assert.deepEqual(current(name + "/"), [`/${name}/`]);
});

test("Contents numbers the chapters in order", () => {
  const page = readFileSync(new URL("index.html", output), "utf8");
  const numbers = [...page.matchAll(/<code class="chapter-no"[^>]*>(\d+)<\/code>/g)].map(match => match[1]);
  assert.deepEqual(numbers, Array.from({ length: 11 }, (_, i) => String(i + 1).padStart(2,"0")));
});
