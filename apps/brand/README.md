# brAInwav guide preview

This private Astro workspace presents the working v0.5 field guide. Start at the repository root with `npm ci`, then `npm run dev:brand`. The default address is http://localhost:4322. Run `npm run test:brand` to build and check the chapter links and artwork.

Edit [the guide](../../packages/brand-kit/BRAND-GUIDE.md) and [design settings](../../packages/brand-kit/DESIGN.md) in the kit. After changing a setting, run `npm run brand:theme`. The source artwork and font licences travel with that package. Keep the personal origin story opt-in. The root portfolio contract still owns public identity. No deployment or new domain is configured.

## Cover lab

While `npm run dev:brand` is running, http://localhost:4322/lab/covers draws cover images. Click the cover for a new one, move the sliders, then Save or Download PNG. Saved settings go to `lab/saved-covers.json`. The page is never part of a build.

The Voice cube bends its glass with `@paper-design/shaders-react`, and `VoiceCheck.tsx` glows with `voice-glow` while someone reads aloud. On Digital, `AgentCheck.tsx` uses `bot-avatars`, `thinking-orbs`, `border-beam`, `distortion-waves` and `metal-fx`, and `PostPicture.tsx` fetches `img-fx` and `three` only when its button is pressed. `brand-colours.ts` gives them the brand colours.

`node apps/brand/lab/ripple.mjs` redraws the ripple behind the opening words, `node apps/brand/lab/parcel.mjs` the parcel that opens Positioning, `node apps/brand/lab/print.mjs` the letterhead, cards and slide that open Print and presentations, `node apps/brand/lab/icon.mjs` the icon and the clean copy of the artwork for screens, `node apps/brand/lab/openings.mjs` the pictures that open Messaging, Motion and Handover, `node apps/brand/lab/portrait.mjs /path/to/photo` the six portrait styles and the still picture for the cube that opens Voice, which `src/components/cube.ts` draws and `PortraitCube.tsx` moves (the photo itself is not kept here), and `node apps/brand/lab/letters.mjs` the dot lettering that opens Type and imagery.

## Chapter pages

Purpose, Positioning, Artwork, Colour, Type and imagery, Voice, Messaging, Digital, Print and presentations, and Handover each have their own page at `/purpose/`, `/positioning/`, `/artwork/`, `/colour/`, `/type/`, `/voice/`, `/messaging/`, `/digital/`, `/print/` and `/handover/`. `src/guide.ts` cuts the chapter out of the guide, so the words stay in one file, and its `pages` list tells Contents and the home tiles where to go. `src/components/Page.astro` holds the shared header and menus.

## Interactive guide proposal

The current index links to ten sections in the existing field guide. The proposed nine chapters below reorganise those sections for an interactive edition. The Dropbox brand site inspired the navigation concept. Use brAInwav artwork, type and copy throughout.

1. **Foundation** — Introduce the working line “Build with AI. Know what worked.” Set the actions Resume, Direct and Verify in large heading type.
2. **Story** — Follow an example change from local check to installed copy. Keep illustrative scenarios separate from founder history.
3. **Voice** — Switch between vague status updates and precise, useful alternatives.
4. **Logo** — Compare backgrounds, exclusion zones and live wordmark sizes. Offer the intact PNG.
5. **Colour** — Copy HEX, RGB and CSS tokens. Compare contrast for foreground and background pairs.
6. **Typography** — Edit a sample and adjust size and leading for Newsreader and Geist.
7. **Iconography** — Test line icons with labels at 24 and 48 px.
8. **Motion** — Demonstrate the chosen timings on a real control. Provide a static equivalent for reduced motion.
9. **Applications** — Preview documentation, product listings, social graphics and slides using sample data.

## Delivery sequence

Start with a keyboard-friendly chapter grid, colour explorer and a static fallback. Add motion and the remaining interactive examples after the navigation works on small screens. Then validate the kit against generated downloads and check keyboard access, contrast and reduced motion before any separate release decision.
