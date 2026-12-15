# Astro presentation rules

Use semantic markup, native links, buttons for actions, intentional alt text and headings that follow the content hierarchy. Keep static components server-rendered and component styles scoped.

Use [brand tokens](../src/styles/brand-tokens.css) and [global styles](../src/styles/global.css) for shared primitives. Use intrinsic sizing and normal flow for content. Use named transition properties and reduced-motion handling. Avoid `!important`, `transition: all` and scrolling workarounds that conceal overflowing content.

Run `npm run validate:astro-anti-patterns` for markup and component CSS and `npm run validate:page-surfaces` for backgrounds and layout bands. Use `npm run validate:rendered` for viewport behaviour.
