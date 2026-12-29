import { existsSync } from "node:fs"
import { fileURLToPath } from "node:url"

const manifest = new URL("./node_modules/@aiforui/lapse/package.json", import.meta.url)

// Keep the private inspector outside both the workspace install and the build graph.
export default function inspector(installed = existsSync) {
  return {
    name: "guide-inspector",
    hooks: {
      "astro:config:setup"({ command, injectScript, updateConfig }) {
        if (command !== "dev" || process.env.NODE_ENV === "production" || !installed(manifest)) return
        // An inspector session has a different dependency graph from a plain preview.
        updateConfig({ vite: {
          cacheDir: fileURLToPath(new URL("./node_modules/.vite/", import.meta.url)),
          optimizeDeps: { include: ["motion"], exclude: ["@aiforui/lapse/install", "@aiforui/lapse/panel"] },
        } })
        injectScript("page", 'import "/lab/inspector/start.js"')
      },
    },
  }
}
