# brAInwav guide preview

This private Astro workspace presents the working v0.5 field guide. Start at the repository root with `npm ci`, then `npm run dev:brand`. The default address is http://localhost:4322. Run `npm run test:brand` to build and check the chapter links and artwork.

Edit [the guide](../../packages/brand-kit/BRAND-GUIDE.md) and [design settings](../../packages/brand-kit/DESIGN.md) in the kit. After changing a setting, run `npm run brand:theme`. The source artwork and font licences travel with that package. Keep the personal origin story opt-in. The root portfolio contract still owns public identity. No deployment or new domain is configured.

## Cover lab

While `npm run dev:brand` is running, http://localhost:4322/lab/covers draws cover images. Click the cover for a new one, move the sliders, then Save or Download PNG. Saved settings go to `lab/saved-covers.json`. The page is never part of a build.

The Voice cube bends its glass with `@paper-design/shaders-react`, and `VoiceCheck.tsx` glows with `voice-glow` while someone reads aloud. On Digital, `AgentCheck.tsx` uses `bot-avatars`, `thinking-orbs`, `border-beam`, `distortion-waves` and `metal-fx`, and `PostPicture.tsx` fetches `img-fx` and `three` only when its button is pressed. `brand-colours.ts` gives them the brand colours.

`node apps/brand/lab/glance.mjs` redraws `taste/style-at-a-glance.png`, the picture agents open before designing. It shows every page of the guide, from the photographs in `lab/pages`. After a page changes, save a new photograph over the old one, then run the command. A test fails when the colours, fonts or photographs have changed since it was drawn, or a page is missing. It cannot tell that a page looks different from its photograph.

`node apps/brand/lab/ripple.mjs` redraws the ripple behind the opening words, `node apps/brand/lab/parcel.mjs` the parcel that opens Positioning, `node apps/brand/lab/print.mjs` the letterhead, cards and slide that open Print and presentations, `node apps/brand/lab/icon.mjs` the icon and the clean copy of the artwork for screens, `node apps/brand/lab/openings.mjs` the pictures that open Messaging, Motion and Handover, `node apps/brand/lab/portrait.mjs /path/to/photo` the six portrait styles and the still picture for the cube that opens Voice, which `src/components/cube.ts` draws and `PortraitCube.tsx` moves (the photo itself is not kept here), and `node apps/brand/lab/letters.mjs` the dot lettering that opens Type and imagery.

## Chapter pages

Purpose, Positioning, Artwork, Colour, Type and imagery, Voice, Messaging, Digital, Print and presentations, and Handover each have their own page at `/purpose/`, `/positioning/`, `/artwork/`, `/colour/`, `/type/`, `/voice/`, `/messaging/`, `/digital/`, `/print/` and `/handover/`. `src/guide.ts` cuts the chapter out of the guide, so the words stay in one file, and its `pages` list tells Contents and the home tiles where to go. `src/components/Page.astro` holds the shared header and menus.
