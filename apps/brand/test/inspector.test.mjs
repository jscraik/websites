import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"
import inspector from "../lab/inspector/dev.mjs"

const read = file => readFileSync(new URL(file, import.meta.url), "utf8")

function injections(command, available) {
  const scripts = []
  const setup = inspector(() => available).hooks["astro:config:setup"]
  const configs = []
  setup({ command, updateConfig: config => configs.push(config), injectScript: (stage, code) => scripts.push([stage, code]) })
  assert.equal(configs.length, scripts.length)
  if (configs.length) assert.match(configs[0].vite.cacheDir, /inspector[/\\]node_modules[/\\]\.vite/)
  return scripts
}

test("only a development server with the private inspector installed loads its entry", () => {
  for (const mode of ["sync", "build", "preview"]) assert.deepEqual(injections(mode, true), [])
  assert.deepEqual(injections("dev", false), [])
  const entry = [["page", 'import "/lab/inspector/start.js"']]
  assert.deepEqual(injections("dev", true), process.env.NODE_ENV === "production" ? [] : entry)
  const js = read("../lab/inspector/start.js")
  assert.match(js, /^(?:\/\/[^\n]*\n)*import "@aiforui\/lapse\/install"/)
  assert.match(js, /from "@aiforui\/lapse\/panel"/)
  assert.match(js, /import "\.\/clearance\.css"/)
})

test("Lapse stays in its own development install and out of the production page", () => {
  const manifest = JSON.parse(read("../lab/inspector/package.json"))
  assert.match(manifest.devDependencies["@aiforui/lapse"], /^\d+\.\d+\.\d+$/, "Pin the local inspector to an exact release")
  assert.doesNotMatch(read("../../../package-lock.json"), /@aiforui\/lapse|aiforui\.dev\/npm/)
  assert.doesNotMatch(read("../dist/art-direction/index.html"), /@aiforui\/lapse|lab\/inspector|mountLapse/)
})
