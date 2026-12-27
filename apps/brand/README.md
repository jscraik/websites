# brAInwav guide preview

Use this local guide to read the eleven chapters, compare design choices and
try the interactive studies. The guide lives in a private npm workspace.
Its source is visible in the repository, so keep private photos and personal
notes out of it. The [public portfolio](../../README.md) has its own build
and [brand guidelines](../../BRAND_GUIDELINES.md).

## Open the guide

1. Start in the repository root with Node.js 26.15.0 and npm. For a fresh
   checkout, run `npm ci` once to install both workspaces.
2. Run `npm run dev:brand`. Open the URL Astro prints, normally
   <http://localhost:4322/>. If you see Jamie’s portfolio, check that you
   started the `dev:brand` script and opened its URL.
3. Open **Contents** and choose **Art Direction**. Select **Try the portrait
   laboratory** to jump to the study at `/art-direction/#portrait-lab`.

## Checking a study

1. Select **Compare prints**. The caption should read **50 / 50**.
2. Choose different treatments for **Left print** and **Right print**.
   Adjust **Comparison split** and compare the cover with the thumbnail.
   If one side’s controls become unavailable, move the split back towards
   the centre so both prints are visible.
3. Open **Print settings**. Check **Left share (%)** against the split, then choose **Copy Markdown**
   or **Copy JSON** if you want to keep the settings. These actions replace
   the contents of your clipboard.

For the optional WebGL 2 experiment, choose **Halftone** or **Dither** and
enable **Paper shaders**. At 48 px the halftone dots shrink with the face,
while the dither squares keep their size in CSS pixels. If the effect fails,
the selected paper, split and thumbnail size should remain. Select **Paper
shaders** again to retry. If canvas drawing fails, the original photograph
should remain visible. Reload once drawing is available.

For a KISS Flow Check, follow one action from the control to the visible
result. Record any failure, what happened on retry and what remains untested.
The [portrait tests](test/portrait.test.mjs) cover crop, marks, split and
settings. A test pass alone cannot confirm the browser interaction.

## Cover lab

While the development server is running, open `/lab/covers` on the same
server. Select the cover for a new variation or adjust the sliders.

- **Download PNG** saves the current image through your browser.
- **Save** writes the settings to `apps/brand/lab/saved-covers.json` and
  tries to copy them to the clipboard. Check the message below the controls.
  If it says “Not saved. Is the preview still running?”, check the development
  server before retrying.

The [development plugin](lab/dev-only.mjs) supplies the page and save endpoint.
Neither is available in the static build.

## Chapter pages

| What you want to change | Where to work |
| --- | --- |
| Chapter text | Edit [BRAND-GUIDE.md](../../packages/brand-kit/BRAND-GUIDE.md). Keep personal origin stories opt-in. |
| Colours, type and other shared settings | Edit [DESIGN.md](../../packages/brand-kit/DESIGN.md), then run `npm run brand:theme` from the root. Review the generated sections in the guide, `tokens.css` and `ui/theme.css`. |
| Chapter links and home tiles | Update the [guide reader](src/guide.ts) and the corresponding [page](src/pages/). Each numbered chapter needs a matching name and route. |
| Header, Contents and switches | Edit [Page.astro](src/components/Page.astro). |
| Shared React controls | Check the [component catalogue](../../packages/brand-kit/ui/components.yaml) and [usage notes](../../packages/brand-kit/ui/README.md). |

The guide reader extracts chapter text from the Markdown source. The extra
studies at `/foundations/`, `/spacing/`, `/motion/`, `/small-details/`,
`/components/` and `/accessibility/` have their own pages.

## Check a change

Run `npm run brand:check` after each screen edit. Resolve new findings at
their source. Keep the existing styles baseline intact.

Run `npm run test:brand` from the root before pushing. It runs the style checks,
Astro diagnostics, the guide build and the workspace tests. The
[structure test](test/structure.test.mjs) lists the measured files, including
portrait, colour, contrast and release studies. Check the affected page in
a browser as well. Keep `apps/brand/dist/` out of the portfolio upload.

## Refresh artwork

The scripts below write artwork. Review their inputs before running them.
Several use installed Chrome through the repository launcher. They are
operator tools subject to the [browser rules](../../AGENTS.md#browser-testing-and-playwright).

Run the relevant script from the root with Node. For example,
`node apps/brand/lab/glance.mjs` rebuilds the [visual reference](../../packages/brand-kit/taste/style-at-a-glance.png)
from [stored page captures](lab/pages/). Replace a changed page’s capture
first, using light mode, the Technology site and a 1440 × 1080 viewport.
The test can detect changed inputs and missing captures. It cannot tell
whether a stored capture still matches the current page.

| Script | Output |
| --- | --- |
| [ripple.mjs](lab/ripple.mjs) | Opening ripple |
| [parcel.mjs](lab/parcel.mjs) | Positioning parcel |
| [print.mjs](lab/print.mjs) | Letterhead, cards and slide |
| [icon.mjs](lab/icon.mjs) | Icon and screen artwork |
| [openings.mjs](lab/openings.mjs) | Messaging, Motion and Handover artwork |
| [letters.mjs](lab/letters.mjs) | Type and imagery lettering |
| [names.mjs](lab/names.mjs) | Wide and narrow footer names |
| [portrait.mjs](lab/portrait.mjs) | Portrait treatments and the still frame for the Voice cube |

The portrait script takes the path to the original photograph as its first
argument. Keep the photograph outside the repository. Its traced outlines
are specific to that image. The [shared cube code](../../packages/brand-kit/cube.ts)
draws the frame and [PortraitCube](src/components/PortraitCube.tsx) animates it.

The Voice study uses `@paper-design/shaders-react` and `voice-glow`.
On Digital, [AgentCheck](src/components/AgentCheck.tsx) uses `bot-avatars`,
`thinking-orbs`, `border-beam`, `distortion-waves` and `metal-fx`.
[PostPicture](src/components/PostPicture.tsx) loads `img-fx` and `three`
on demand.
