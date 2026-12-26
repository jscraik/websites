// Bugs we have already fixed in the guide, guarded with random or complete inputs. The fixing commit is in each name.
import assert from "node:assert/strict"
import { existsSync, readFileSync, readdirSync } from "node:fs"
import { test } from "node:test"
import fc from "fast-check"
import { checkVoice } from "../src/components/voice-check.ts"
import { emailError } from "../../../packages/brand-kit/ui/use-form.ts"

test("2c5286e: the email check takes ordinary addresses, refuses broken ones and never slows down", () => {
  const part = fc.stringMatching(/^[a-z0-9-]{1,12}$/)
  fc.assert(fc.property(part, fc.array(part, { minLength: 2, maxLength: 4 }), (name, site) => {
    assert.equal(emailError(`${name}@${site.join(".")}`), undefined)
    assert.ok(emailError(`${name}@${site[0]}`))
    assert.ok(emailError(`${name}@${site[0]}..${site[1]}`))
  }))
  // The old check took over a second on this. The limit is generous so a busy computer cannot fail it.
  const start = performance.now()
  assert.ok(emailError("a@" + "a.".repeat(50_000) + "@"))
  assert.ok(performance.now() - start < 500)
})

test("8bb18a1: every link inside the guide reaches a real page and a real part of it", () => {
  const output = new URL("../dist/", import.meta.url)
  const pages = Object.fromEntries(readdirSync(output, { recursive: true }).filter((file) => file.endsWith("index.html"))
    .map((file) => ["/" + file.replace(/index\.html$/, ""), readFileSync(new URL(file, output), "utf8")]))
  const guide = readFileSync(new URL("../src/guide.ts", import.meta.url), "utf8").split("const movedExamples")[1]
  let checked = 0
  for (const [at, html] of Object.entries(pages)) {
    for (const [, href] of html.matchAll(/<a\b[^>]*?href="([#/][^"]*)"/g)) {
      const [path, part] = href.split("#"), page = pages[path || at]
      assert.ok(page || existsSync(new URL("." + path, output)), `${at} links to ${href}`)
      // The home page sends old links on to the page that part moved to.
      const moved = path === "/" && new RegExp(`[" ]${part}[" ]`).test(guide)
      if (part) assert.ok(page.includes(`id="${part}"`) || moved, `${at} links to ${href}`)
      checked++
    }
  }
  assert.ok(checked > 400)
})

test("the voice check finds any avoided word, even one with symbols in it", () => {
  fc.assert(fc.property(fc.stringMatching(/^[!-~]{1,12}$/), (word) => {
    assert.deepEqual(checkVoice(`Say ${word} here`, [word]).found, [word])
  }))
})
