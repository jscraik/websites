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
3. In **Contents**, choose **Art Direction** to open the [interaction lab](#interaction-lab).
   Start with **Studies**, try [Animation and video](#animation-and-video)
   or open [Portraits](#check-the-portrait-laboratory).

## Component and colour examples

Open `/components/#product-table` to edit stock, check editions, change prices
in bulk or save a filter. The six table interactions came from the December
screen recording. Reload to restore the sample products. Saved views stay
in this browser.

Open `/components/#component-examples` for the 18 interactions suggested by
the Lumen collection. These examples use the guide’s own controls, sample
print orders and pictures. The D3 Motion reference informed the choice to
show a clear starting state and let the reader start each change. The guide
does not load either archive. File transfers and code checks are simulations.

Open `/colour/#gradients` to compare four backgrounds on a website and an app.
Choose **Adjust** on any pair and change the colours, shape or surface.
**Sample text** shows where the headline sits. Use **Colour stops and settings**
to keep the recipe. With reduced motion on, step through the loop one second
at a time.

## Interaction lab

Open `/art-direction/`. Use the study links to switch between studies, the
release print, the coded brain, type in motion, animation and video, and portraits.
Each study keeps its controls when you switch. The links also work with
JavaScript off, when the page shows all six studies in reading order.

Open **Type in motion** at `/art-direction/#kinetic-type`. Press **Play**,
pause and switch between the two versions of a treatment. The timeline
holds the frame so you can compare them. Use the arrow keys on the slider
to move by one frame. With reduced motion, **Step** advances nine frames.
Switching tabs pauses the study. Press **Replay** at the end to start over.

[StudyTimeline](src/components/StudyTimeline.tsx) owns the controls.
[Study playback](src/components/study-playback.ts) converts elapsed time
to frames and stops the demonstration when it leaves the view.

**Studies** has eight sets of six examples. Start with
**Signal**. Move over Brain waves to preview the light, then tap or click to
set it. The slider does the same job with the arrow keys. **Play** runs one
pass. With reduced motion, **Step** changes the still.

Search all sets by name. **Warm Press** finds the Riso Glow study and its
source. **Rive** finds the six [diagrams](../../packages/brand-kit/taste/DIRECTION.md#104--rive-diagrams)
at `/art-direction/#diagrams`. We drew them with the same canvas tools as
the prints. No recording, third-party animation file or player ships with them.

Open **Loops** at `/art-direction/#loops`. Search **Scroll Shaders** to see
the six [references](../../packages/brand-kit/taste/DIRECTION.md#105--scroll-shaders).
Compare two studies each of light, grain and ripples. **Play** travels once
around the loop in four seconds. Compare 0% and 100% for the same frame.
With reduced motion, **Step** advances by a tenth of a turn.

Open **Agents** at `/art-direction/#agents`. Search **AffectUI** to see the
[six starting points](../../packages/brand-kit/taste/DIRECTION.md#106--affectui).
Each drawing tells a separate part of a fictional review for the Tide cover.
In **Check the cut**, compare **Result** and **Reframe**. In **What went missing?**,
pass the proof and add the missing note. Try both decisions in **Make the call**
and reset the choice. No tool runs and no decision affects a real job.
Kept prints remember the sample state by name in the copied brief.

Open **Compare easing with Motion** under **What went missing?**. Drag the
time slider to 80 ms. Both covers travel the same distance in 320 ms, but
the spring moves further in the first quarter. Use **Replay** to watch
both together. With reduced motion, **Step** advances by 40 ms.

Press **Keep** on two prints. Open **Kept → Compare two prints**. Drag
the divider or use the arrow keys. Swap the two sides or use the arrows
beside each name to try another saved print. The divider leaves both
settings alone. Add a note and copy a brief as Markdown or JSON. This browser remembers the kept prints
and their settings when local storage is available. Notes last until you leave
the page. Press **Kept** on a print to remove it from the selection. The
original stays in its set.

The [reference index](../../packages/brand-kit/taste/DIRECTION.md#102--horizonx-textures)
links to the source examples. The [lab](src/pages/art-direction.astro) draws
its own prints locally. To check a change, try touch, keyboard, both themes
and reduced motion. Reload after keeping a print and compare the value with
the copied brief.

## Animation and video

Follow **Art Direction → Animation and video** at `/art-direction/#animation-and-video`.
Select **Identity** for Screen print, **Process** for Paper cutout or **Personal** for Blue hour.
Each opens on a still. Replay once, pause or scrub the timeline. With reduced
motion, **Step** advances through stills. Under **Compare**, change one setting.
Open **Shot notes and video prompt** to copy the selected settings and the
difference between the two versions as Markdown or JSON.

On the development server, **Compare animation treatments** opens **Pass the
signal** at `/proto/animation/`. Play one crossing in seven styles. Select
**Compare** to pin the current treatment on the left, then pick another for
the right. Drag the divider or focus it and use the arrow keys. Choosing the
pinned thumbnail swaps sides. **Escape** leaves the comparison. The two
sides share the slower frame rate. The video prompt describes the selected
treatment at its own frame rate. [Development routes](lab/dev-only.mjs) register this
[comparison](lab/relay/Relay.astro) only for `astro dev`. The private guide
build omits both the page and its link.

## Inspect motion locally

The guide works without Lapse. To use it, follow the [Lapse setup
lesson](https://aiforui.dev/learn/workflows/reviewing-animations/setting-up-lapse)
to store your token in your user-level `~/.npmrc`. The root `.npmrc` maps
the `@aiforui` scope to the private registry. Keep credentials out of the
project. From the repository root, install the inspector separately and
start or restart the guide.

```sh
npm install --prefix apps/brand/lab/inspector --globalconfig "$PWD/.npmrc" --include=dev --ignore-scripts --no-audit --no-fund
npm run dev:brand
```

The inspector manifest pins the Lapse version. npm writes its lockfile to
`apps/brand/lab/inspector/package-lock.json`. Keep that file local. The
shared OSV audit checks every tracked npm lockfile against the public
registry and cannot verify private packages.

Look for the panel at the bottom left or where you last dragged it. Click
outside the search field and press **Shift+S** to cycle playback speed.
Use **Shift+R** to record a transition. For canvas drawings, use **Shift+V**
to record video. The inspector runs only on the guide’s development server.
The portfolio and the built guide ship without it.

## Check the portrait laboratory

Return to **Art Direction → Portraits** at
`/art-direction/#portrait-lab`.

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
