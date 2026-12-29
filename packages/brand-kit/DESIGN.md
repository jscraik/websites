---
version: beta
name: brAInwav
description: Shared brand foundations for jscraik.com and brainwav.io. Choose a layout for each brief. The guide’s layout belongs to the guide.
# The only place design values are written. After a change, run: npm run brand:theme
# "{name}" points at another colour in this file.
colors:
  ink: "#141414"
  paper: "#fafaf8"
  ai-orange: "#fd7b33"
  blue: "#2da8ff"
  deep: "#0f0f0f"
  slate: "#424242"
  white: "#fff"
  # Only behind the supplied artwork, which is painted on pure black. Not a brand colour.
  artwork-black: "#000"
  charcoal-1: "#1c1c1c"
  charcoal-2: "#242424"
  ink-12: "rgb(20 20 20 / .12)"
  white-12: "rgb(255 255 255 / .12)"
  ink-55: "rgb(20 20 20 / .55)"
  white-55: "rgb(255 255 255 / .55)"
# Experimental drawing inks in Art Direction. Excluded from theme, chart and roles.
printInks:
  magenta: "#e52377"
  cyan: "#56e4fe"
  plum: "#1e0c32"
  phosphor: "#caff8d"
# The six brand colours, as the guide shows them.
brand:
  - { name: Orange, token: ai-orange, on: ink, use: "AI detail, action fill" }
  - { name: Blue, token: blue, on: ink, use: "Links on Ink, diagrams" }
  - { name: Ink, token: ink, on: paper, use: "Text and dark field" }
  - { name: Deep, token: deep, on: paper, use: "Supporting dark canvas" }
  - { name: Slate, token: slate, on: paper, use: "Supporting panel with Paper text" }
  - { name: Paper, token: paper, on: ink, use: "Reading surface" }
# Variants, dark to light. 700 is the text partner on light pages; 900 is the chosen colour.
scales:
  gray:
    100: "{deep}"
    200: "{ink}"
    300: "oklch(0.235 0 0)"
    400: "#292929"
    500: "oklch(0.33 0 0)"
    600: "{slate}"
    700: "#4a4a4a"
    800: "oklch(0.54 0 0)"
    900: "#d6d6d6"
    1000: "#f0f0ed"
    1100: "#f5f5f5"
    1200: "{paper}"
  orange:
    100: "oklch(0.18 0.025 46.2)"
    200: "oklch(0.215 0.039 46.2)"
    300: "oklch(0.265 0.064 46.2)"
    400: "oklch(0.31 0.084 46.2)"
    500: "oklch(0.36 0.1 46.2)"
    600: "oklch(0.42 0.117 46.2)"
    700: "#9a4208"
    800: "oklch(0.6 0.153 46.2)"
    900: "{ai-orange}"
    1000: "oklch(0.78 0.138 46.2)"
    1100: "oklch(0.86 0.081 46.2)"
    1200: "oklch(0.94 0.032 46.2)"
  blue:
    100: "oklch(0.18 0.026 245.4)"
    200: "oklch(0.215 0.039 245.4)"
    300: "oklch(0.265 0.062 245.4)"
    400: "oklch(0.31 0.079 245.4)"
    500: "oklch(0.36 0.091 245.4)"
    600: "oklch(0.42 0.106 245.4)"
    700: "#005f99"
    800: "oklch(0.6 0.151 245.4)"
    900: "{blue}"
    1000: "oklch(0.78 0.119 245.4)"
    1100: "oklch(0.86 0.073 245.4)"
    1200: "oklch(0.94 0.030 245.4)"
  green:
    100: "oklch(0.180 0.027 155.0)"
    200: "oklch(0.225 0.041 155.0)"
    300: "oklch(0.270 0.065 155.0)"
    400: "oklch(0.315 0.078 155.0)"
    500: "oklch(0.360 0.089 155.0)"
    600: "oklch(0.405 0.100 155.0)"
    700: "#0d6638"
    800: "oklch(0.605 0.140 155.0)"
    900: "#35d07f"
    1000: "oklch(0.827 0.129 155.0)"
    1100: "oklch(0.893 0.086 155.0)"
    1200: "oklch(0.960 0.038 155.0)"
  red:
    100: "oklch(0.180 0.030 23.6)"
    200: "oklch(0.231 0.045 23.6)"
    300: "oklch(0.282 0.071 23.6)"
    400: "oklch(0.333 0.093 23.6)"
    500: "oklch(0.384 0.115 23.6)"
    600: "oklch(0.435 0.138 23.6)"
    700: "#aa2727"
    800: "oklch(0.578 0.177 23.6)"
    900: "#f25b5b"
    1000: "oklch(0.766 0.138 23.6)"
    1100: "oklch(0.863 0.073 23.6)"
    1200: "oklch(0.960 0.019 23.6)"
  yellow:
    100: "oklch(0.180 0.023 87.0)"
    200: "oklch(0.226 0.035 87.0)"
    300: "oklch(0.272 0.055 87.0)"
    400: "oklch(0.318 0.065 87.0)"
    500: "oklch(0.365 0.075 87.0)"
    600: "oklch(0.411 0.084 87.0)"
    700: "#6f5200"
    800: "oklch(0.655 0.120 87.0)"
    900: "#f8c84e"
    1000: "oklch(0.889 0.110 87.0)"
    1100: "oklch(0.925 0.073 87.0)"
    1200: "oklch(0.960 0.032 87.0)"
# Working greys that are not brand colours, so the chart leaves their codes off.
unlabelled-steps: [gray-400, gray-700, gray-900, gray-1000, gray-1100]
# What components use. Each role names a job and has a value in both themes.
roles:
  bg: { light: "{paper}", dark: "{gray-400}" }
  surface: { light: "{white}", dark: "{gray-500}" }
  surface-2: { light: "{gray-1000}", dark: "{gray-300}" }
  fg: { light: "{ink}", dark: "{paper}" }
  muted: { light: "{gray-700}", dark: "{gray-900}", light-contrast: "{ink}", dark-contrast: "{paper}" }
  line: { light: "{ink-12}", dark: "{white-12}", light-contrast: "{ink-55}", dark-contrast: "{white-55}" }
  focus: { light: "{blue-700}", dark: "{blue}" }
  action: { light: "{ai-orange}", dark: "{ai-orange}" }
  on-action: { light: "{ink}", dark: "{ink}" }
  accent-text: { light: "{orange-700}", dark: "{ai-orange}" }
  ok: { light: "{green-700}", dark: "{green-900}" }
  bad: { light: "{red-700}", dark: "{red-1000}" }
  warn: { light: "{yellow-700}", dark: "{yellow-900}" }
shadows:
  raised: { light: "0 0 0 1px rgb(0 0 0 / .05),0 2px 4px rgb(0 0 0 / .06),0 12px 24px -8px rgb(0 0 0 / .14)", dark: "0 0 0 1px rgb(255 255 255 / .09)" }
  floating: { light: "0 0 0 1px rgb(0 0 0 / .05),0 4px 8px rgb(0 0 0 / .06),0 24px 48px -12px rgb(0 0 0 / .2)", dark: "0 0 0 1px rgb(255 255 255 / .12)" }
outline: { light: "rgb(0 0 0 / .1)", dark: "rgb(255 255 255 / .1)" }
motion:
  ease-out: "cubic-bezier(.22,.61,.36,1)"
radius:
  control: 8px
  card: 16px
type:
  families:
    # tokens.css sizes Georgia, Arial and Courier New to reduce layout shifts. Check the longest heading before and after the web font loads.
    heading: 'Newsreader,"Newsreader fallback",Georgia,serif'
    sans: 'Geist,"Geist fallback",system-ui,-apple-system,"Segoe UI",Arial,sans-serif'
    mono: '"Geist Mono","Geist Mono fallback",ui-monospace,SFMono-Regular,Consolas,monospace'
  # Fluid between a phone and a wide screen.
  sizes:
    display: clamp(2.5rem, 7vw, 5.5rem)
    h1: clamp(2.5rem, 5vw, 3.5rem)
    h2: clamp(1.75rem, 3vw, 2.25rem)
    h3: clamp(1.25rem, 2vw, 1.5rem)
    body: 1rem
    label: .875rem
  weights: { heading-editorial: 400, heading-technical: 650, body: 400 }
  line-heights: { heading: 1.1, body: 1.55 }
  # The type table in BRAND-GUIDE.md and the type list on the guide are made from these.
  levels:
    - { name: Opening, size: display, family: heading, use: "The first heading on a page, once" }
    - { name: H1, size: h1, family: heading, use: One outcome }
    - { name: H2, size: h2, family: heading, use: A new task }
    - { name: H3, size: h3, family: heading, use: A step or a subtitle }
    - { name: Body, size: body, family: sans, use: Explanation }
    - { name: Label, size: label, family: sans, use: "Labels, captions and tags" }
---

# brAInwav design decisions

**Working guide.** Use the confirmed choices below. Jamie still decides which proposals to adopt.

## Choose a layout for the brief

**Jamie chose this layout for the brand guide.** Never use the guide as a default website template. Its split opening, Contents rail, ruled mosaic and numbered chapter bands help readers browse and compare eleven chapters. Those choices carry no authority over another site, product or page.

Before drawing a new screen, name the reader, the task, the essential content and the first action. Choose a structure that fits them. Reuse the agreed type, colour roles, voice, controls and accessibility rules within their scope. If a guide pattern fits, say what it helps the reader do and compare it with a simpler alternative using the same content. Respect a layout Jamie selects for a particular brief.

**Check the choice.** Remove the logo and the artwork. Can the reader still find the right project, command or result? If the only reason for the layout is that it resembles the guide, reconsider it. See [examples by task](taste/DIRECTION.md#choose-the-layout-for-the-reader) and the [scope of the decision](taste/DECISIONS.md#layout-scope).

## Look at this first

Open [style-at-a-glance.png](taste/style-at-a-glance.png) first. It captures the guide at one point in time. Check the working pages for later changes.

If you cannot view pictures, this is what it shows: a calm page of square blocks on a ruled grid, in flat orange, blue, near-black, dark grey and off-white. Neighbouring blocks never share a colour. Large Newsreader headings sit beside one detailed object: a ripple of keyboard characters, a puzzle cube carrying Jamie’s portrait, a glossy parcel, an orange “AI” made of characters, letters made of dots, or printed cards. Pages that teach a tool are quieter: one band of colour across the top, then plain controls on off-white.

- The picture gives the feeling. This file gives the exact values and wins if they differ.
- Use the picture to judge type, contrast and detail. Give each project its own subject and composition.
- Check [what Jamie chose and turned down](taste/DECISIONS.md) before suggesting a direction. [DIRECTION.md](taste/DIRECTION.md) explains the thinking.

## How to use this file

**Maintaining the guide or implementing the current brand.** Use [Decided](#decided), the kit values above and the [guide rules](#guide-rules). Label any proposals you try. Ask Jamie about missing brand decisions. If an answer is unavailable, use the plainest option and flag it. Leave unverified facts and ownership claims out.

**Editing the public portfolio.** Check the [portfolio contract](../../BRAND_GUIDELINES.md), its [versioned values](../../src/styles/brand-tokens.json) and the route you are changing. Record any conflict before changing shared values.

**Exploring a new concept for jscraik.com or brainwav.io.** Let what the visitor came to see guide the layout, lettering and colour. Both sites can explore other typefaces and palettes. Keep the experiment separate from the kit, its tokens and production until Jamie explicitly approves a change.
<!-- 2026-12-27: “Let new concepts for both sites explore other fonts and colours too. Keep current production unchanged.” -->

**Reviewing a reference.** Use [the taste library](taste/README.md#how-to-add-a-reference) to separate what the source shows from what Jamie chose. A saved example can be useful for just one detail.

**Starting another project.** Read [how agents use the design system](#how-agents-use-the-design-system) and copy the [project checklist](taste/PROJECT-BRIEF.md). The kit values above describe brAInwav. Start with the purpose, audience and constraints of the project in front of you.

## Decision scope

The “Always” and “Never” panels in Style at a glance describe the current identity of Jamie Scott Craik and brAInwav. A Brand standard in the taste catalogue has Brand scope. Keep Foundation for principles that apply across projects.

Start with the brief and the surface being changed. Use the [public contract](../../BRAND_GUIDELINES.md#canonical-system) for the portfolio and its versioned consumers. Use this file for the private kit. On other projects follow the client, platform or assessment requirements. Record any difference in the [project checklist](taste/PROJECT-BRIEF.md#record-which-decisions-carry-over).

| Scope | What it governs | Example |
| --- | --- | --- |
| Foundation | A principle to check on every project | Show the result in words so readers can understand it without colour. |
| Brand | The identity adopted for this work | Keep the spelling brAInwav and use its approved artwork. |
| Project | A decision for a named surface | The guide uses a mosaic to index its chapters. |
| Preference | A direction Jamie likes to compare | Give one intricate object room on a quiet page. |
| Experiment | A treatment being tried | Compare a textured background with a still, plain version. |
| Rejected | A choice ruled out in the recorded context | A cut-out of Jamie’s photo on a flat blue block. |

The [decision log](taste/DECISIONS.md#recording-scope) records what Jamie chose and where. An approved experiment can still have an undecided outcome. If two instructions disagree, check the named surface and its owner before applying either elsewhere.

## Decided

### What carries across projects

| Work | What sets the direction |
| --- | --- |
| Private | Start with the audience and what they need to do. Explore distinct ways to show the subject. Use the brand kit where it fits. |
| Paid | Follow the brief, client identity and design system. Use Jamie’s taste where the brief leaves room. Show larger departures separately for client approval. |
| University | Explore wherever the brief permits. Check every assessment requirement against the work and record where the assessor can find the evidence. |

Reuse components, interaction behaviour, tests and integrations where the project permits. Choose any visual signatures afresh. [The same form](taste/DIRECTION.md#one-component-three-projects) can serve three audiences without giving all three projects the same look.

### How agents use the design system

Jamie’s brand guide is also the design system. Consult it on every project. Start with the task, the project’s own rules and any existing components. Read the [component examples](ui/components.yaml) for when to use each control, when it fails and what to use instead.

Reuse the [shared components](ui/README.md), [tokens](tokens.css), behaviour and integrations where the project allows. If the client supplies a component or the platform requires a native control, use it. Map the same states and checks to that control. Record what changed and why in the [brief](taste/PROJECT-BRIEF.md). Keep proposals labelled when you try them.

| Check | What to look for in the working screen |
| --- | --- |
| [Typography](#type) | Can you tell a heading, a command and its result apart? Try the longest real title at a narrow width. Use the project’s faces for those roles. |
| [Iconography](#surface-corners-icons-and-size) | Match the set, grid, stroke and optical weight. Pair the icon with words. Check the smallest size beside its label. A product needs its own symbol. Reserve the [brAInwav mark](BRAND-GUIDE.md#at-icon-size) for brAInwav. |
| [Colour](#colour) | Map text, action, focus and status to the project’s colours. [Check contrast](BRAND-GUIDE.md#pair-by-contrast). A failed check should still make sense without the red. |
| [Spacing](#layout-1) | Keep a label closer to its value than to the next group. The guide’s Spacing example tries 4 px inside a pair and 24 px between pairs. Those figures are proposed. |
| [Shading](#surface-corners-icons-and-size) | A menu needs to stand clear of the page. A row in a list can stay flat. Check the field edge and focus ring against the actual background in each theme. |
| [Controls](#component-rules) | Try the action by keyboard and touch. Show loading, empty, error and success states where they apply. Keep the error beside the field and preserve what the person typed. |
| [Motion](#motion-rules) | Try again before the first movement finishes. The control should respond straight away. Check that the same task works with reduced motion and without hover. |

Find one detail that belongs to this subject. Try it alongside a simpler version and explain what each helps the reader do. Leave it out if it gets in the way. [Jamie’s choices](taste/DECISIONS.md#chosen) give examples of how far to take an idea.

### Comparing new concepts

For the two sites, use the same real subject and wording throughout. Elsewhere, compare what the brief leaves open. [The worked example](taste/DIRECTION.md#how-to-compare-a-new-concept) shows how to vary one thing at a time.

- **Subject.** Make the work part of the artwork. If you could swap projects by changing the title, choose a detail unique to the work. Give visitors who know what they want a direct link.
- **Physical objects.** “The object should look, move and respond like real hardware.” Check its proportions and materials at rest. Then press, turn or release a control. Does the right part move and does the result follow? See [the Codex Micro comparison](taste/DIRECTION.md#91--codex-micro).
- **Colour.** Show a restrained treatment and a bold one. Ask which brings out this subject. Jamie likes [a change of pace in either direction](taste/DIRECTION.md#my-creative-direction).
- **Motion.** Show the same opening still, moving gently on its own and under the visitor’s control. Ask Jamie each time. [Several moving pieces](taste/DIRECTION.md#82--sarah-oh) can share a simple page. Keep the [timings for controls](#motion-rules) and a usable reduced-motion version.
<!-- 2026-12-27: “The cleverness. The content itself becomes the artwork.” “Go as far as the idea needs, with a direct way to reach the work as well.” -->
<!-- 2026-12-27: “Try both restrained and bold versions. The subject decides.” -->
<!-- 2026-12-27: “Compare still, ambient and interactive versions each time. I don’t want a default yet.” -->

**Portfolio keyboard.** Introduce Jamie and his work first. The keyboard is an optional way to explore. Jamie likes [Naresh’s changing keyboard](taste/DIRECTION.md#88--naresh-khatri), [Work Louder’s art direction](taste/DIRECTION.md#90--work-louder) and [Codex Micro and its interactions](taste/DIRECTION.md#91--codex-micro). Keep the compact square, separate dial and joystick, frosted keys and interactions. Use Jamie’s brand for the case details, symbols, lighting and markings. Compare three jobs for it in private. Follow the story, explain tools through real work or open projects directly. Can a visitor ignore the keyboard and still find every project?

**Type in the private opening.** Jamie likes the modern look of the [mixed headline](taste/DIRECTION.md#the-portfolio-headline). Geist starts the sentence. Newsreader changes the emphasis on “and prove it.” Geist Mono sets the small section label. Try the change of voice on another sentence only if the words warrant it. The current brand settings stay in place.

### Layout

- The box grid (Mosaic) is the layout of the brand guide only. Jamie confirmed this on 27 December 2026.
- On both sites, arrange the page around what the visitor needs first and the real picture that shows it. The site and type choices below describe the current brand.
- Use the real photo of Jamie. Do not cut it out of its background.

### Two sites

On a first visit without a saved choice, the guide follows the device’s light or dark setting. Selecting a view sets its starting theme. Readers can then switch either view to light or dark. The guide remembers the choice when storage is available.

These previews show different uses of the kit. Check each project for its current navigation, layout and theme. The design of brainwav.io remains open.

| | jscraik.com | brainwav.io |
|---|---|---|
| When selected in the guide | Editorial switches to light | Technology switches to dark |
| Job | Portfolio and career story | Technical studio and business |
| Feel | Restrained, human | Vibrant, quirky, interactive |

### Type

- Newsreader for headings and personal statements. Use 400 for Editorial headings and 650 for Technology headings. Personal accounts use the regular weight.
- Geist for body text, controls, navigation and dense lists.
- Geist Mono for code, commands, versions and status.
- Font files and licences are in [`assets/`](assets/). Do not load fonts from another service.
- The guide preloads three core files. Extra characters load through `unicode-range`. The CSS exposes 400–650 for Newsreader and 400–700 for Geist and Geist Mono. See [the subset script](scripts/subset-fonts.py) for the source ranges retained for interpolation.

### Names and words

- Write **brAInwav** as one word. The capital **AI** sits inside **brain**. Use the exact spelling even when colour is unavailable. Read [Jamie’s account of the name](BRAND-GUIDE.md#why-i-called-it-brainwav) in the private guide. Ask Jamie before using that account for another audience.
- Use “{product} by brAInwav” on the first public mention of an owned product. Preserve literal package names and commands.
- Plain British English. Say what was checked and what was not.

### Libraries

Chosen by Jamie on 22 December 2026. The guide and the public portfolio share shadcn/ui components built with React and Tailwind. Check the [guide manifest](../../apps/brand/package.json) for Motion. The guide loads it when a reader opens the handover comparison. Electron remains a proposal.

| For | Use |
|---|---|
| Components, websites and desktop apps | [shadcn/ui](https://ui.shadcn.com/docs) |
| Toasts | [Sonner](https://sonner.emilkowal.ski), through `ui/toaster.tsx` |
| Motion, websites and desktop apps | [Motion](https://motion.dev/docs/quick-start) (`motion` package), only where CSS is not enough |
| Desktop apps | [Electron](https://www.electronjs.org/docs/latest/) |

- `tw-animate-css` is allowed, for the open and close movement of shadcn/ui components only.
- Use a toast only for something that finished away from where the reader is looking. Form errors stay beside their field, and anything important stays on the page.
- Toasts stay 4 seconds, or 6 with an Undo. Reuse an `id` so a repeated action updates one message.
- In Electron, use the same React components, tokens and motion rules as the websites.
- A link that looks like a button is `ButtonLink`, from `ui/button.tsx`. In an `.astro` file, `asChild` loses the look, so `npm run brand:check` stops it.
- In Astro it needs React and Tailwind. Put parts that share state in one React island, with a `client:` directive if it is interactive.
- Adding these to the live portfolio is a separate job that needs Jamie's approval.

### Surface, corners, icons and size

Chosen by Jamie on 22 December 2026.

- Editorial pages are ink on paper.
- Blocks and grids are square. Controls have an 8 px radius.
- Depth: only things that sit on top (a card object, menu or dialog) get a shadow: `--bw-shadow-raised`, or `--bw-shadow-floating` for menus and dialogs. Layout tiles stay flat, and dividers stay lines. Form fields keep a visible border.
- On dark surfaces (`.bw-dark`) the shadow tokens become a thin light ring.
- Images get a 1 px outline with `--bw-outline`.
- The guide’s dark page uses Grey 400, which Jamie chose in place of Ink. The raised and sunken shades remain proposals. See [how the theme switch works](#two-sites).
- A rounded shape inside another, with their corners close: outer radius = inner radius + the gap between them. A control inside a card keeps 8 px, so the card takes the larger radius.
- Icons are [Lucide](https://lucide.dev), with a text label.
- One opening heading per page may run up to 88 px. Other headings follow the `type.sizes` above.

### How to compare two designs

Jamie chose these five boundaries on 26 December 2026. See the [decision log](taste/DECISIONS.md#chosen) for scope and the [worked comparisons](taste/DIRECTION.md#approved-comparison-rules) for review questions.

| Decision | Why | Anti-pattern |
|---|---|---|
| Review Jamie Scott Craik’s navigation, opening image and illustrated project grid together at 390, 975 and 1440 px. | The first view should identify the maker, the project and the route into it even with the studio mark covered. | A generic developer headline above unrelated artwork, or a studio logo doing all the work. |
| Only the Art Direction evidence study may trace a network. Each highlighted line must name its source, destination and relationship. | Readers need to distinguish a local result from a missing installed check. | Highlighting neighbours picked by distance, or drawing a line from a pass to an unknown version. |
| Give all eleven chapter introductions a desktop minimum of 32rem (512 px at the default size). At 48rem and below, use natural height. Equalise comparable swatches. | Readers can compare like items and still enlarge the text. The illustrated index keeps its varied rhythm. | Clipping longer text to fit a fixed box or making every illustrated tile identical. |
| Hold the light and dark reference specimens fixed when the guide changes theme. Move the Current marker. Let live examples follow the theme. | A stable pair makes the difference visible in either direction. | Recolouring both specimens or freezing the working example. |
| Give each new teaching comparison a preferred example, a weaker one, a reason and an anti-pattern. Derive the screen, Markdown, JSON and exact changes from one record. | A reader can reproduce the choice and see why it matters. | Hand-copying values into a caption or exporting controls that affect only a hidden print. |

Keep the reason close to the decision. In the Colour study, reserve the strongest orange for the next action. Show both results in words with distinct symbols. In greyscale the Orange and Blue pair has almost no brightness contrast. A reassuring colour alone cannot tell a reader what passed.

**Options that expand inline.** When someone opens a control with the keyboard, make the first action available straight away. Keep focus on the trigger until they move it. Press Tab immediately and check that it reaches the first action. With reduced motion, show the final height on the first frame. Keep settings through an error and offer a retry in place.

### Rejected

- Generic branching-line diagrams, including the one Jamie turned down on 22 December. The narrow Art Direction exception above covers only named evidence paths. Large punctuation remains out.
- Roboto Slab and Montserrat, replaced by the fonts above.

### Storytelling roles

Choose the treatment by what the audience needs to recognise, follow or hear. Jamie chose these roles on 28 December 2026. See the [story examples](taste/DIRECTION.md#animation-and-video) and [decision log](taste/DECISIONS.md#chosen).

| Story | Why this treatment fits | Avoid |
| --- | --- | --- |
| brAInwav identity · Screen print | Blue and Ink dots resolve around one Orange centre. The studio ring reads even in a still. | Printing over the name or replacing the official mark with a poster. |
| A process · Paper cutout | One piece arrives per step. The reader can follow the order and read the whole handover at the end. | Moving everything at once, covering an earlier result or implying a check passed. |
| Jamie’s personal story · Blue hour | A steady horizon and a single warm light leave space for the words. | Busy scenery, invented memories or using Jamie’s private account without permission. |

Keep the meaning available without playback. Leave motion optional and use the [control timings](#motion-rules) for the interface. These choices do not prescribe a site layout, autoplay, a new mark or a palette change.

### Private Art Direction experiments

Use the [coded brain](taste/DIRECTION.md#the-coded-brain) and the ring to compare print techniques at one angle. The study may show character art and use the four experimental inks in `printInks` inside the picture. Keep those inks out of the brand palette, marks, controls and status colours. Keep the unaffected interface in the reader’s theme.

Begin with a still. Turn the model only on request, stop it off screen and leave the angle control available with reduced motion. Print settings belong to the experiment. Never apply its turn duration to a control or use the brain as a replacement for the neuron.

Art Direction is the private guide’s [interaction lab](taste/DIRECTION.md#103--interaction-lab). Jamie can compare textures, [moving diagrams](taste/DIRECTION.md#104--rive-diagrams), [loops](taste/DIRECTION.md#105--scroll-shaders) and [sample agent decisions](taste/DIRECTION.md#106--affectui), then keep drawings for a later round. Treat the [references](taste/DIRECTION.md#102--horizonx-textures) and the saved settings as options. Check the project brief before using a treatment elsewhere.

## Proposed guide styles

The colour roles, layout details and icon sizes below are proposals for the guide. The [motion and component rules](#guide-rules) apply now.

### Colour

Components use roles, never palette names or raw values. Each role is a CSS variable, `--bw-<role>`, and changes with the theme.

| Role | Use | Avoid |
|---|---|---|
| bg | Page background | |
| surface | A card, field or menu raised above the page | |
| surface-2 | A quiet or sunken block, and hover fills | |
| fg | Headings and main text | |
| muted | Labels, hints and secondary text | |
| line | Dividers and grid rules | The only edge of a control: it is too faint. Use `muted`. |
| focus | Focus outlines, and links that must differ from the text | |
| action | The fill behind one main action per view | Text on a light page: it is too faint. Use `accent-text`. |
| on-action | Text and icons on `action` | |
| accent-text | One word or short label that needs emphasis | |
| ok, bad, warn | Passed, failed and warning messages | Colour alone. Add an icon and words. |

- Tailwind class names from shadcn/ui differ in one place: `bg-accent` is the quiet hover fill (`surface-2`). The orange action fill is `bg-primary`.
- In the guide, `data-site="technical"` identifies the Technology view. Check [both views](#two-sites) in light and dark mode.

### Layout

- Visible 1 px rules and square blocks for indexes and chapter pages.
- One strong visual moment per page, then calm.
- Show real material, not punctuation marks or line icons standing in for it.
- Show real work with its real name. Test with the longest real title.
- Long text wraps and its box grows. Never cut off a button label, a status message or an error. Only the second line of context in a list may be shortened, after two lines.
- Say what is missing when a list is empty. The page writes that line, not the component.
- Spacing steps in px: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128.
- Page gutter: `clamp(24px, 5vw, 64px)`.

### Icons

- Lucide, 2 px line on a 24 px grid. 16 px in buttons, 18 px in links, 24 px on a row of its own.

## Guide rules

### Motion rules

Jamie supplied these rules on 22 December 2026. They replace the earlier 400 ms entrance and single easing curve.

**Easing: ask in this order.**

| The change | Easing |
|---|---|
| Entering or leaving the screen | `--bw-ease-out` |
| Moving or morphing on screen | `ease-in-out` |
| Hover | `ease` |
| Constant motion, such as a spinner | `linear` |
| Anything else | `--bw-ease-out` |

**Duration.**

| Element | Duration |
|---|---|
| Micro-interactions | 100-150 ms |
| Tooltips, dropdowns, other standard UI | 150-250 ms |
| Modals and drawers | 200-300 ms |

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:d230cd95dbd75a54530800b0ed9f10dc386abce320471fd37d5f027892d4df92 -->

- Keep CSS transitions at or below 300 ms throughout the guide, including in illustrations and easing demonstrations. `npm run brand:check` flags longer transitions. A 350 ms menu transition exceeds the limit.
- Illustrations and easing demonstrations may use longer timelines through CSS keyframe animations or a dedicated timeline, like the four-second [light, grain and ripple studies](taste/DIRECTION.md#105--scroll-shaders). Their controls still follow the table above, regardless of how they animate.

<!-- /coderabbit-ai-generated:v1 -->
- Larger elements and longer distances take longer. Exits are about 20% faster than entrances.

**Practical fixes.**

| Problem | Fix |
|---|---|
| A button feels unresponsive | `scale(0.97)` on `:active` |
| Something appears from nowhere | Start at `scale(0.95)`, never `scale(0)` |
| Movement shakes | `will-change: transform`, only once you see it |
| Hover flickers | Move a child, not the hovered element |
| A popover grows from the wrong place | Set `transform-origin` to its trigger |
| Tooltips flash up as the mouse passes | Wait 500 ms for the first. Open at once for the keyboard |
| Tooltips in a row feel slow | No delay or animation after the first, until 300 ms after the last closes |
| A spinner blinks on a quick reply | Show it after 150 ms, then keep it for at least 300 ms |
| A small button is hard to tap | 44 px hit area, with a pseudo-element if needed |

Pause a transition halfway through. If a label jumps or disappears, fix its position or the space around it. Repeat the action with reduced motion.

- Keep titles still on hover. Move the content inside the frame.
- With reduced motion, remove movement. Everything must work without hover.

### Component rules

- In the private guide, start with a shared shadcn/ui component from [`ui/`](ui/README.md). [`components.yaml`](ui/components.yaml) explains which one to choose. If none covers an interaction, add the matching shadcn/ui component there. Use a plain `a` for a link. In an `.astro` file the shared components work without a `client:` directive. Find them from a script by a `data-` attribute.
- Only draw your own `button` when the shared one cannot do the job, such as a menu row or a grid cell. Say why in `data-plain="…"`, or the check stops it.
- On a screen, classes on a shared component only place it: margin, width, flex or grid. To change how one looks, use a variant, or change the component in `ui/` so every screen gets it.
- `npm run brand:check` runs the shadcn lint rules and the kit’s style checks. They catch selected component overrides, literal colour values and typed font sizes. Review semantic roles, spacing and the rendered controls separately. The spacing list above is a proposal.
- Do not add another UI or animation library, or build a custom control, without Jamie's approval.
- Every control works by keyboard, with a visible focus outline and a 44 px touch target.

### Text details

Jamie supplied these on 22 December 2026.

- Body text is 65 characters wide at most.
- Prices and other number columns use `tabular-nums`.
- Truncate with `text-overflow: ellipsis`, not typed dots.
- Uppercase labels get looser letter spacing.
- Headings of 40 px and up tighten by about 0.02em; body text is not tracked.
- Large surfaces such as tiles shrink to 99% on press, not 97%.
- Check the [first visit and both view selections](#two-sites) with a light and a dark device setting.
- When the device asks for more contrast, strengthen lines and muted text.
- Choose fallbacks with a similar x-height and weight. The current fallbacks are unmeasured. At a narrow width, compare the longest heading before and after the web font loads. Check where the words wrap and whether the content below moves.
- Hold the exact space for anything that arrives late: `skeleton` for words, a width and height for pictures. Never cover content that is already there.
- Underline links only. Emphasise other text with weight or colour.
- Use bold for emphasis in the interface. Keep italic for citations and stress in prose.

## Page details

Treat these as proposals except where a [recorded choice](taste/DECISIONS.md#chosen) applies.

### Lines, focus and width

- Dividers and grid rules: 1 px and faint, `line`. Jamie chose ink at 12% for editorial pages on 22 December 2026. The dark value is proposed. A border that is the only sign of a control still needs 3:1.
- Focus outline: 2 px solid `focus`, offset 4 px.
- Page width: 1280 px at most. Reading text: 65 characters at most. Two columns from 900 px.

### Small text and the opening heading

- Opening heading: the `display` size, one per page.
- Subtitle: Newsreader at the `h3` size. Labels, captions and tags: the `label` size, never smaller.

### Length

Count the words a reader sees when the page opens. Closed details do not count.

| Page | Words, at most |
|---|---|
| Product page | 400 |
| Case study | 500 |

- Give each section one idea, in one to three short sentences.
- Put the rest in an accordion on the same page. Keep the full text there, as supplied.
- Never hide a limit, a warning or a fact that changes what the page claims.

## Site examples

### Header, footer and detail

- Jamie chose Blocks for the header and footer on 23 December 2026. Try `SiteHeader` and `SiteFooter` from [`ui/site-frame.tsx`](ui/site-frame.tsx) in site proposals. The guide has its own Contents rail. Jamie chose [Person for the portfolio opening](taste/DECISIONS.md#chosen). The studio layout remains open.
- Header: the name, then one square block for each main page, four at most. The [portfolio header](../../BRAND_GUIDELINES.md#navigation) owns its current-page treatment. In the private studio example the current navigation block is Blue on brainwav.io. Keep keyboard focus visible independently of the fill. On a phone the blocks sit in a row below the name.
- Footer: Deep, with the name in printed dots, the main pages again, then the places outside the site.
- Links on jscraik.com: Work, About and Contact. Elsewhere: GitHub, LinkedIn and X.
- Links on brainwav.io, confirmed by Jamie on 23 December 2026: Skills SDK, SkillsProof and Jamie’s work. Elsewhere: GitHub. Do not add others without asking.
- Home, Work and About use the light theme. Check each route and [BaseLayout](../../src/layouts/BaseLayout.astro) for the current choice. Light pages share the Blocks header and footer. The SkillsProof demo has its own navigation and keeps the charcoal layout. Removing the dividers between header blocks remains a [proposal](taste/DECISIONS.md#proposed-waiting-for-jamie).
- Show more detail about an item in place, with an accordion. Several may be open.
- For a project, the panel is a short summary of about 100 words: what it is, what Jamie did, one piece of evidence and one limit. Use only supplied facts.
- End the panel with a "Read the full case study" link. Never put the whole case study in the panel. Until the brainwav.io page exists, link to the current jscraik.com case study.

### Products and images

- The [product examples](BRAND-GUIDE.md#product-copy) cover **Skills SDK**, **SkillsProof**, **rSearch** and **wSearch**. Ask Jamie before extending the byline to another name. Product copy and the studio navigation are separate decisions.
- If a screenshot is missing, show text. Never draw a stand-in that could pass for the product's interface. Ask for the image.
- Keep supplied project text as written, and report spelling that is not British.

## UI critique and cleanup

After building or changing a screen, walk through one real task before presenting it. For a review, report the problem, its effect and the smallest useful change. When editing, make that change and repeat the task. Follow the brief and the project’s existing components.

### What can go?

- **Words.** Name the action on the button. Cut copy that repeats the label or explains an obvious gesture. Keep one clear field label, any hint that prevents a mistake and a recovery step beside an error. Reserve tooltips for optional detail.
- **Claims.** Remove invented figures, vague assurances and false urgency, including in promotional copy. Label sample data. Keep versions, limitations and the difference between local, installed, hosted and released results visible. Repeat a fact where it saves readers looking back to compare two items.
- **Clutter.** Question each panel, nested border, coloured stripe, badge, count and icon. Remove any that add no information or structure. Keep field edges, focus outlines and status words. Pair meaningful icons with labels. Give the main action priority without forcing a button onto a reading page.
- **Layout.** Put related controls and values together. Let tables use the available space and keep body text within 65 characters on branded pages. Reserve room for late content. Keep scrolling discoverable and preserve the platform’s scrollbar behaviour.
- **Interaction.** Make a whole row actionable only when it has one clear destination. Give separate actions their own controls. Choose how much of a list to show by trying the reader’s comparison or search. Preserve useful filters in shareable views. Avoid stacked dialogs and empty states that flash during loading.

### What earns its place?

Keep a heading, index number, caption or separator when it helps readers find their place. Use the project’s type roles. Choose chart marks that show the comparison accurately, including isolated observations. Keep names legible alongside unfamiliar marks.

Judge the artwork separately from the controls. Try removing a generic effect before simplifying the subject. Colour, texture, light and motion can reveal how the work was made. Keep a direct path past optional interaction. See [what to keep during cleanup](taste/DIRECTION.md#what-to-keep-during-cleanup).

### Check the result

Repeat the task with keyboard and touch, at a narrow width and with reduced motion. Check focus, contrast, long labels and the relevant loading, empty, error, retry and success states. If a shared component changed, check its other uses. Remove code left unused by the edit once you have checked its callers.

Stop when another cut would cost clarity, evidence, access or character. Record what changed, what stayed and what remains untested in the [project checklist](taste/PROJECT-BRIEF.md#critique-and-cleanup).

## Suggested workflow for a screen

1. **Decide.** [Choose a layout for the brief](#choose-a-layout-for-the-brief). Name one thing to leave out. If the direction is unclear, compare three layouts with the same content. Ask Jamie to choose when the decision affects the brand.
2. **Build.** Use one or two relevant skills at a time. Start with the shared component for the main task. Inspect the result before changing type, spacing or motion.
3. **Compare.** Change one variable. Record the task, alternatives, observation and reason to keep, reject or retry the change. Label the recommendation as proposed until Jamie decides.
4. **Review.** Run the [UI critique and cleanup](#ui-critique-and-cleanup). Try a slow response, then check the whole flow in both themes and on a phone. Record any checks still outstanding.
5. **Present.** Compare three stills before recording. Pick the one that shows what the reader can do. Open with that benefit, show the result and credit the work accurately. Label sample data.

### Checking the private guide

Run `npm run test:brand` from the repository root. It fails when a generated file no longer matches this one.

To change a colour, size, radius, shadow, font or type level, edit the settings at the top of this file and run `npm run brand:theme`. That updates `tokens.css`, `ui/theme.css` and the colour and type tables of `BRAND-GUIDE.md`. Never edit the parts of those files marked "from DESIGN.md".

## Before you hand over

1. For branded implementation, check colours, fonts and libraries against this file. For a concept, name the type and colour alternatives, what they show and what remains open. Existing library rules still apply.
2. Every control works by keyboard and touch.
3. The page works at 375 px wide with no sideways scrolling.
4. List the proposals you used and any questions that still need an answer.
