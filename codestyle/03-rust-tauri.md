# Portfolio route output

The site ships static Astro output. Keep public routes under [src/pages](../src/pages) and treat `dist/` as generated output. Keep route links working from both catalogue and detail pages.

`npm run validate:source` builds the site and exercises the generated routes through [smoke-pages.mjs](../scripts/smoke-pages.mjs). Update the relevant route inventories when adding a public route.
