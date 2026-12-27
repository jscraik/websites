import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"
import { evidence, links, paths, release, trace, traceAction } from "../src/components/release-evidence.ts"

const html = readFileSync(new URL("../dist/art-direction/index.html", import.meta.url), "utf8")
const pairs = paths.flatMap(route => route.slice(1).map((to, index) => evidence[route[index]].id + "-" + evidence[to].id))

test("two paths share a start and a decision, with labelled links for each adjacent pair only", () => {
  assert.equal(links.length, 8)
  assert.deepEqual(links.map(link => link.start.id + "-" + link.end.id), pairs)
  assert.equal(new Set(pairs).size, 8)
  assert.equal(new Set(links.map(link => link.label)).size, 8)
  assert.ok(links.every(link => link.label.length > 0))
  assert.deepEqual(links.filter(link => link.dashed).map(link => link.end.id), ["version", "build", "untested", "decision"])
  assert.equal(release.version, "v1.2.0")
})

test("a trace never invents an edge from passed to version", () => {
  assert.deepEqual(trace.map(item => item.node.id),
    ["release", "source", "checks", "passed", "release", "version", "build", "untested", "decision"])
  for (const [index, next] of trace.slice(1).entries()) {
    const edge = trace[index].node.id + "-" + next.node.id
    if (next.restart) {
      assert.equal(edge, "passed-release")
      assert.equal(traceAction(index), "Check the installed copy")
    } else assert.ok(pairs.includes(edge), edge)
  }
  assert.equal(traceAction(-1), "Trace the evidence")
  assert.equal(traceAction(trace.length - 1), "Show all")
})

test("the texture cannot be selected as evidence, and the diagram has a plain text key", () => {
  const svg = html.match(/<svg [^>]*class="release-print[^>]*>[\s\S]*?<\/svg>/)[0]
  const strokes = [...svg.matchAll(/<path data-edge="([^"]+)" data-owner="([^"]+)"/g)]
  assert.deepEqual(strokes.map(match => match[1]), pairs)
  assert.ok(strokes.every(match => match[2] === match[1].split("-")[1]))
  assert.doesNotMatch(svg, /<g class="evidence-cloud"[^>]*data-owner|>\?<\/text>/)
  for (const link of links) assert.ok(svg.includes(link.label), link.label)
  const key = html.match(/<figcaption class="art-key">([\s\S]*?)<\/figcaption>/)[1]
  // React separates adjacent text nodes in its server output.
  const results = Array.from(key.matchAll(/<p>(.*?)<\/p>/g), ([, text]) => text.replaceAll("<!-- -->", ""))
  assert.deepEqual(results, [release.local + " on " + release.version + ".", release.installed + ". Version unknown."])
})
