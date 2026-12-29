import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import { fileURLToPath } from "node:url";
import coverLab from "./lab/dev-only.mjs";
import inspector from "./lab/inspector/dev.mjs";

// `client:seen` is ours: an example loads when it reaches the screen. See src/client-seen.ts.
const seen = {
  name: "client-seen",
  hooks: {
    "astro:config:setup": ({ addClientDirective }) =>
      addClientDirective({ name: "seen", entrypoint: fileURLToPath(new URL("./src/client-seen.ts", import.meta.url)) }),
  },
};

export default defineConfig({
  integrations: [inspector(), react(), coverLab(), seen],
  // Pointing at a link fetches that page early. Skipped for data saver and very slow connections.
  prefetch: { prefetchAll: true, defaultStrategy: "hover" },
  vite: { plugins: [tailwindcss()] },
});
