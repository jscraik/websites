import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import coverLab from "./lab/dev-only.mjs";

export default defineConfig({
  integrations: [react(), coverLab()],
  vite: { plugins: [tailwindcss()] },
});
