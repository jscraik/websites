# Astro and TypeScript boundaries

Define collection shape in [src/content.config.ts](../src/content.config.ts). Reuse schema-derived types in renderers. Use typed component props, explicit shared boundaries and runtime checks for external inputs. Use a validating value type where it enforces a concrete portfolio invariant.

Use `npm run check` for Astro and TypeScript diagnostics. `npm run quality:docstrings`, `npm run quality:size` and `npm run test:related` retain their changed-source roles. Use [source validation](./17-testing.md) when generated HTML changes.
