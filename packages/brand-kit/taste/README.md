# Taste library

Open [style-at-a-glance.png](style-at-a-glance.png) before designing. It records a point in the guide’s history. [Choose the layout for the reader](DIRECTION.md#choose-the-layout-for-the-reader) on each new project.

Jamie’s selections · 73 studies, including five based on exports alone

**Jamie’s signature.** A calm editorial interface gives one intricate, computationally expressive piece of work room to draw the eye. Start with the [creative brief](DIRECTION.md#my-creative-direction). Check [what Jamie chose and turned down](DECISIONS.md) before carrying a reference into a design.

Jamie likes ASCII art, large dots, printed halftones and pictures built from words. See [Images built from the work](DIRECTION.md#images-built-from-the-work) for proposed uses and the limits on where to use them.

Use this catalogue to find a reference and check what the evidence supports. [DIRECTION.md](DIRECTION.md) explains how to apply the studies to a page or tool. The [design decisions](../DESIGN.md) record Jamie’s choices and proposals. The [brand guide](../BRAND-GUIDE.md) and [CSS tokens](../tokens.css) describe the kit.

## What Jamie has chosen

The design document is a draft. Its **Decided** section records these choices.

| Context | Direction | Type |
| --- | --- | --- |
| jscraik.com | Light editorial portfolio and career story, restrained and personal | Newsreader 400 for headings |
| brainwav.io | Technical studio and business, with more colour, play and interaction | Newsreader 650 for headings |
| Both | Square blocks and grids, 8px control corners, labelled Lucide icons | Geist for text, navigation, controls and dense lists. Geist Mono for code, commands, versions and status |

One opening heading may reach 88px. The much larger examples below illustrate proportion. Roboto Slab and Montserrat have been retired. Jamie also rejected the branching node diagram. FLORA remains useful for studying how to explain a process with actual inputs and outputs.

**Colour and scope.** The Mosaic prototype established the light editorial direction. The design draft records editorial paper `#fafaf8` and ink `#141414`. The shared CSS and brand settings use the same pair. The existing charcoal portfolio is a separate implementation. The dark technical theme and accent assignments remain proposals. Jamie supplied the motion timings in DESIGN.md. The guide treats 300 ms as the inclusive upper limit for drawers and modals.

## How to add a reference

Save the link or still as it arrives. Preserve a page ID when it identifies a particular version. A favourite can be useful for one detail even when the rest belongs to a different brand.

| Record | Example from the butterfly still, study 37 |
|---|---|
| Source and evidence | Jamie supplied a still. Creator and motion are unknown. |
| Observation | A wing made of coloured circles shares its outline with a printed wing on the other side. |
| Attraction and confidence | Jamie chose dots. The pleasure of comparing two renderings of one subject is an inference. |
| Technique | A modular grid next to a photographic halftone. |
| Relationship | Like the word portrait in study 38, the image changes as you move closer. Here the two treatments also meet at a seam. |
| Application | Compare two renderings of the same project on a cover. Hold the silhouette steady. |
| Boundary | Leave the borrowed palette and butterfly behind. Use original material and the kit colours. |

### How much weight to give a reference

Classify the *detail* worth keeping. The same image can support several judgements.

| Class | How to use it |
|---|---|
| Signature | A distinctive combination Jamie has confirmed, such as calm typography beside complex imagery. |
| Foundation | A settled default such as the Newsreader and Geist pairing. Check the [kit](../DESIGN.md) for implementation. |
| Influence | Borrow a specific decision, such as the crop in study 39. Leave the rest open. |
| Experiment | Compare an idea against the current choice on the same content. |
| Rejected | Record the context and the alternative Jamie chose in [DECISIONS.md](DECISIONS.md). |
| Unverified | Keep the source and the question. Wait for evidence before describing the result. |

Track confidence separately. **Confirmed** means Jamie chose it. **Recurring** means independent examples share a feature. **Hypothesis** means a possible explanation still needs testing. Repeated templates from one creator count as one source for that judgement. A still supports composition. Use a recording for timing and a working example for interruption or keyboard behaviour.

When a new save challenges an earlier choice, keep both and say where each works. Update the [direction](DIRECTION.md) when the comparison changes a design decision. Record Jamie’s verdict in the decision log. Only approved implementation constraints belong in the kit.

## How to read the evidence

- **Selection.** Four Mobbin screenshots identify 21 saved sites and four web apps. Mobbin and Retool each appear twice, once for the site and once for the working interface. The original selection included two portfolios and the style of two AI for UI pages. Jamie’s December update brings the [portfolio list](#personal-portfolios) to eight.
- **AI for UI.** Jamie’s desktop screenshots show how the same visual language works for browsing and reading. The accompanying page text describes the interactions. Exact CSS values, motion and mobile behaviour remain unverified for these pages.
- **Earlier notes.** The original draft drew on site thumbnails, three search results per app and separate portfolio observations. These preserve details from earlier versions. The matched public Mobbin links in each study may show a different frame.
- **Direct measurements.** The follow-up examined page structure, computed type and element positions in Safari at 1024px wide for both portfolios and 20 of the 21 sites. These samples cover individual elements at one width. They cannot establish responsive behaviour, timing or how a gesture feels.
- **Limited previews.** The Mobbin connector returned internal errors. Runner and the four app previews were blank in the public captures. Runner’s colours and lettering come from the earlier notes. Jamie’s screenshots show Mobbin’s own saved lists directly. The remaining app studies combine earlier observations, listing labels and product guides. A guide can confirm a workflow without establishing the app’s styling.

## Reference catalogue

Each study links to its source and offers a possible application. The numbers follow the [detailed studies](DIRECTION.md#reference-library) and carry no ranking.

### Personal portfolios

| Study | Detail worth revisiting |
| --- | --- |
| [01 · Jose Ocando](DIRECTION.md#01--jose-ocando--let-the-visitor-curate-the-view) | Near-white gallery, fine columns and loosely placed images. Search and filters give a second route into the work. |
| [02 · Josh Puckett](DIRECTION.md#02--josh-puckett--make-a-sentence-do-the-work-of-a-thumbnail) | A line of text can identify a project. Contrast brings linked names forward in a narrow column. |
| [68 · Jhey Tompkins](DIRECTION.md#68--jhey-tompkins) | A large name, a small hand-drawn detail and a route to working experiments. |
| [69 · Rasmus Andersson](DIRECTION.md#69--rasmus-andersson) | Projects, writing and a personal note share a quiet page. |
| [70 · Ben Leonard](DIRECTION.md#70--ben-leonard) | Sparse labels and fine rules separate current and previous work. |
| [71 · Ryo Lu](DIRECTION.md#71--ryo-lu) | A short introduction doubles as a set of links. A playful second route stays optional. |
| [72 · Justin Jay Wang](DIRECTION.md#72--justin-jay-wang) | A personal introduction leads to current work and a captioned image. |
| [73 · Raphael Schaad](DIRECTION.md#73--raphael-schaad) | Name and role stay legible alongside a detailed network. |

### Saved sites

| Study | Detail worth revisiting |
| --- | --- |
| [03 · Mobbin](DIRECTION.md#03--mobbin--mobbin--scale-through-type-then-through-evidence) | A centred introduction opens into a much wider preview of the collection. |
| [04 · Resend](DIRECTION.md#04--resend--mobbin--make-a-technical-service-feel-tangible) | A two-line serif statement shares black space with one dimensional object. |
| [05 · AI in Design Report 2026](DIRECTION.md#05--ai-in-design-report-2026--mobbin--give-a-long-document-a-memorable-spine) | Orange panel and collage in the notes. Separate numbered indexes for chapters and company studies in the live sample. |
| [06 · Shopify Design](DIRECTION.md#06--shopify-design--mobbin--treat-line-breaks-as-composition) | Large, tightly set lines above a short explanation. Staged objects give the white space scale. |
| [07 · SpaceXSI](DIRECTION.md#07--spacexsi--mobbin--let-the-subject-set-the-scale) | Earlier pale columns and a later black canvas share a restrained headline and clear text edge. |
| [08 · Taxi Studio](DIRECTION.md#08--taxi-studio--mobbin--cut-from-performance-to-explanation) | The notes show dark capitals and a mascot. The live page pairs a full opening video with a light serif statement on cream. |
| [09 · Ethiack](DIRECTION.md#09--ethiack--mobbin--use-the-corners-of-a-shared-scene) | A pixel city map in the notes. Bright green type and a pale explanation occupy opposite corners of the live canvas. |
| [10 · Akai](DIRECTION.md#10--akai--mobbin--zoom-from-atmosphere-to-procedure) | A soft ring in the notes gives way to a workflow broken into steps, systems and frequency. |
| [11 · baked.design](DIRECTION.md#11--bakeddesign--mobbin--let-uneven-work-share-a-rhythm) | A wall of work alternates with empty space. Equal widths hold images of different heights together. |
| [12 · basement.studio](DIRECTION.md#12--basementstudio--mobbin--make-the-change-of-pace-unmistakable) | An immersive room leads into a tightly set statement and a plain work index. |
| [13 · Metalab](DIRECTION.md#13--metalab--mobbin--balance-spectacle-with-a-human-detail) | An abstract glossy form and delicate lettering contrast with project names and local times. |
| [14 · Dropbox Brand Guidelines](DIRECTION.md#14--dropbox-brand-guidelines--mobbin--let-navigation-demonstrate-the-identity) | Large coloured chapter links, a side rail and a visible grid demonstrate the identity as readers browse. |
| [15 · Rox](DIRECTION.md#15--rox--mobbin--move-from-a-person-to-evidence) | A person on film, a quotation and a ruled logo table offer different kinds of evidence. |
| [16 · Taste Labs](DIRECTION.md#16--taste-labs--mobbin--change-the-emphasis-without-changing-the-type) | A fan of artefacts on dark in the notes. The live introduction changes emphasis through width and brightness. |
| [17 · Orchid](DIRECTION.md#17--orchid--mobbin--build-intimacy-through-a-familiar-situation) | Overlapping image cards, a quotation given room and examples drawn from everyday life. |
| [18 · Runner](DIRECTION.md#18--runner--make-a-dark-page-feel-warm) | Deep rust, fine serif lettering and column rules. The whole field supplies warmth. |
| [19 · Vercel](DIRECTION.md#19--vercel--mobbin--technical-precision-through-alignment) | White grid and spectrum glow in the notes. The live dark version centres the canvas and aligns tasks to the left. |
| [20 · OpenAI](DIRECTION.md#20--openai--mobbin--edit-the-collection-through-proportion) | Side navigation and gradient artwork in the notes. A wide lead image and smaller squares signal editorial priority. |
| [21 · FLORA](DIRECTION.md#21--flora--mobbin--show-the-relationship-between-artefacts) | Connected images on a dark canvas make a creative process visible. The newer introduction pairs Exposure with Geist. |
| [22 · Retool](DIRECTION.md#22--retool--mobbin--put-a-useful-starting-point-within-reach) | A working prompt in the notes and an inset video in the live sample offer different introductions to the product. |
| [23 · Chronicle](DIRECTION.md#23--chronicle--mobbin--make-the-output-the-sales-pitch) | A stable widescreen frame lets the reader compare different kinds of presentation. |

### Web apps

| Study | Detail worth revisiting |
| --- | --- |
| [24 · Mobbin](DIRECTION.md#24--mobbin--switch-from-recognition-to-retrieval) | A searchable list sits over a dimmed grid. Colour lives in the marks, with a quiet Saved control on each row. |
| [25 · Retool](DIRECTION.md#25--retool--make-dense-controls-predictable) | Compact tables, a labelled create menu and blue emphasis in the notes. The editor keeps properties beside the selected object. |
| [26 · ElevenLabs](DIRECTION.md#26--elevenlabs--give-the-preview-priority) | A light surface and black action leave room for media. Voice and model choices precede generation and listening. |
| [27 · Expensify](DIRECTION.md#27--expensify--make-a-recurring-chore-easier-to-resume) | Warm off-white, serif titles, green emphasis and drawings in the notes. Saved searches help people return to a task. |

### Technical documentation

| Study | Detail worth revisiting |
| --- | --- |
| [28 · AI for UI skills catalogue](DIRECTION.md#28--ai-for-ui-skills-catalogue) | A quiet task index, a bold opening and a faded trail of commands. Cyan line drawings glow inside dark, finely textured displays. |
| [29 · AI for UI workflow lesson](DIRECTION.md#29--ai-for-ui-workflow-lesson) | Two levels of navigation flank a narrow reading column. Wider examples give related illustrations and before-and-after comparisons room to breathe. |

### Identity, presentation and discovery

| Study | What to look for |
| --- | --- |
| [30 · Omega Yeast](DIRECTION.md#30--omega-yeast) | One characteristic of each strain gives a family of related products visual variety. |
| [31 · Mouthwash Studio](DIRECTION.md#31--mouthwash-studio) | Finished work, research and experiments have distinct places. |
| [32 · Eagle](DIRECTION.md#32--eagle) | A search, its results and a selected file explain the product together. |
| [33 · Shots](DIRECTION.md#33--shots) | Compare how much of the device a screenshot needs. |
| [34 · Awwwards](DIRECTION.md#34--awwwards) | Find examples by the design problem you are solving. |
| [35 · Entrepedia](DIRECTION.md#35--entrepedia) | Name the outcome before asking the reader to act. |

### Graphic references

| Study | What to look for |
| --- | --- |
| [36 · Air Max](DIRECTION.md#36--air-max) | One dot grid holds the lettering and the silhouette together. |
| [37 · Butterfly](DIRECTION.md#37--butterfly) | A single outline joins a geometric wing to a printed one. |
| [38 · One Stroke Dragon](DIRECTION.md#38--one-stroke-dragon) | A portrait at a distance, individual words up close. |
| [39 · Pensatori Irrazionali](DIRECTION.md#39--pensatori-irrazionali) | A generous mobile crop leaves the introduction room to breathe. |

Jamie also supplied [an X post](https://x.com/i/status/2112453063286169622) and [a video posted by @premiumtantan](https://x.com/premiumtantan/status/2110398817380315357/video/1). Neither loaded during review. They remain leads, separate from the four stills, until their contents can be checked.

### Jose Ocando across pages

The earlier notes cover more than the measured [Work gallery](https://www.joseocando.com/work). The [stored July reference](../../../docs/reference/jose-ocando/README.md) remains the portfolio’s structural baseline.

| Page | What stands out | Reuse | Do not copy |
|---|---|---|---|
| Home | Short serif statement beside a grey paragraph, then a row of tall work screenshots | State who you are once, then show the work large | The statement and layout proportions |
| About | Large serif title over two text columns | A readable personal story without decoration | His biography structure word for word |
| About | A portrait built from his own phrases | One personal, expressive moment on a calm page | The word portrait itself |
| About | Work history as ruled rows: employer, role, description, dates | Fits an experience and qualifications page | Exact column widths |
| Inspiration | A wall of clipped references with search and filters | A browsable form for this library | His references; they are his taste |
| Work | Hairline columns, images placed loosely, a floating search pill | Search and filter for projects | The drag canvas |
| Footer | Link columns and a large stacked name | End each page with a confident signature | His lockup |

### Effects, critique and feedback

| Study | What to compare |
|---|---|
| [40 · Paper Shaders](DIRECTION.md#40--paper-shaders) | Does the same portrait survive a smaller crop in halftone and dither? |
| [41 · Shift Nudge](DIRECTION.md#41--shift-nudge) | Can the reader spot the difference before reading the critique? |
| [42 · Thinking Orbs](DIRECTION.md#42--thinking-orbs) | Can someone tell what the tool is doing with motion paused? |
| [43 · William Ryan](DIRECTION.md#43--william-ryan) | Which detail tells a reader who built the tool and what it does? |
| [44 · How to Design an Animation](DIRECTION.md#44--how-to-design-an-animation) | Should a change follow time, input or the actual state of the work? |
| [45 · Good CSS](DIRECTION.md#45--good-css) | Can one small specimen teach a choice at two widths? |
| [46 · Beautiful UI](DIRECTION.md#46--beautiful-ui) | Does an expired decision explain how to recover? |
| [47 · Dithering Studio](DIRECTION.md#47--dithering-studio) | Which pattern preserves detail with only two colours? |

### Aura recordings

Jamie’s recordings from 23 December 2026 are identified by their start times. See [what carries from one opening to the next](DIRECTION.md#what-carries-from-one-opening-to-the-next).

| Study | Recording | Detail worth revisiting |
|---|---|---|
| [48 · Cantil House](DIRECTION.md#48--cantil-house) | 15:22:53 | A movable frame connects a material to its place on the building. |
| [49 · Kairo Culinary](DIRECTION.md#49--kairo-culinary) | 15:23:36 | A persistent bottle links scenes but can obscure the ingredient list. |
| [50 · Northline Creative](DIRECTION.md#50--northline-creative) | 15:24:25 | Jamie singled out “A calm route through complex work.” in the 15:25:03 still. |
| [51 · Caustic Optics](DIRECTION.md#51--caustic-optics) | 15:28:48 | The diagram appears inside the material it explains. |
| [52 · Najafdesigner Portfolio](DIRECTION.md#52--najafdesigner-portfolio) | 15:29:38 | A comparison line moves across a fixed example. |
| [53 · Futuristic Space](DIRECTION.md#53--futuristic-space) | 15:30:38 | A large scene gives way to compact specification rows. |
| [54 · Void 03 Modular](DIRECTION.md#54--void-03-modular) | 15:31:45 | A steady frame holds together radically different spreads. |

### Neuform recordings

The first two preview titles differ from their catalogue labels. Use the study name for the design on screen and the catalogue link to find the saved version. [Neuform’s listings](https://neuform.ai/templates) credit the first pair to @samnang and the other five to @vanh. These are two sources of influence across seven selections.

| Study | Catalogue | Recording | What to look for |
|---|---|---|---|
| [55 · Lull](DIRECTION.md#55--lull) | [Klapp](https://neuform.ai/template/klapp-mechanical-split-flap-displays?pageId=3b27d11e-4cc9-49bf-9cec-cf7778a80396) | 15:33:02 | A breathing cue holds still as a dotted ring changes size. |
| [56 · Dispersal](DIRECTION.md#56--dispersal) | [Sonorus](https://neuform.ai/template/sonorus-matter-frequency?pageId=129f20f6-5b56-48c0-b5ff-739beedcfd62) | 15:34:36 | A seed head scatters beside a steady reading column. |
| [57 · Rille](DIRECTION.md#57--rille) | [Rille](https://neuform.ai/template/rille-pu-u-kahu-flow-lobe-7?pageId=a1b3b242-ea50-4931-9472-781af16cb175) | 15:35:41 | Glowing seams describe a dark surface. |
| [58 · Azimuth](DIRECTION.md#58--azimuth) | [Azimuth](https://neuform.ai/template/azimuth-dark-sky-reserve-elan-valley?pageId=d329e6a8-0b0c-4807-8476-42d41d519874) | 15:37:16 | Star trails leave room for the invitation below. |
| [59 · Komorebi](DIRECTION.md#59--komorebi) | [Komorebi](https://neuform.ai/template/komorebi-garden-architects-kyoto?pageId=30a47bd1-a897-43a3-beba-a0ecaab21ac6) | 15:37:55 | Light and leaves frame a quiet patch for type. |
| [60 · Twistwerk](DIRECTION.md#60--twistwerk) | [Twistwerk](https://neuform.ai/template/twistwerk-stickerless-3x3-speedcube?pageId=75cfbfaf-bc0d-4628-b4e1-da11bfa65f6c) | 15:38:34 | One turning layer explains the whole object. |
| [61 · Particle Badge](DIRECTION.md#61--particle-badge) | [Particle Badge](https://neuform.ai/template/particle-badge?pageId=68bfc67b-6964-48f3-81c5-b0f9a961a5fd) | 15:39:06 | A burst of particles briefly competes with the number. |

See [what a repeated unit can do](DIRECTION.md#what-a-repeated-unit-can-do) for the distinction between instruction, illustration and atmosphere.

### Design exports

Jamie supplied eleven alpha Markdown exports. Six add evidence to existing recordings. The five studies below them have no matching capture yet. Keep the export names so observations can be traced back without copying the files into the guide.

| Study | Source file | What it adds |
|---|---|---|
| [55 · Lull](DIRECTION.md#55--lull) | `Klapp-Mechanical-Split-Flap-Displays-DESIGN.md` | A single type family and a short interface transition alongside the much longer breathing exercise. |
| [56 · Dispersal](DIRECTION.md#56--dispersal) | `SONORUS-Matter-Frequency-DESIGN.md` | Display and reading sizes, plus the two colours visible in the split composition. |
| [57 · Rille](DIRECTION.md#57--rille) | `RILLE-Pu-u-Kahu-flow-lobe-7-DESIGN.md` | A heavy sans title beside small monospaced readings. |
| [59 · Komorebi](DIRECTION.md#59--komorebi) | `KOMOREBI-Garden-Architects-Kyoto-DESIGN.md` | A serif changes the tone while the small labels retain the same family as Rille. |
| [60 · Twistwerk](DIRECTION.md#60--twistwerk) | `TWISTWERK-Stickerless-3x3-Speedcube-DESIGN.md` | Geometry and lighting clues for the cube. |
| [61 · Particle Badge](DIRECTION.md#61--particle-badge) | `Particle-Badge-DESIGN.md` | A circular canvas and a reduced-motion query. |

| Study from an export alone | Source file | Question for a capture |
|---|---|---|
| [62 · Infrastructure Matrix](DIRECTION.md#62--infrastructure-matrix) | `Aura---Infrastructure-Matrix-DESIGN.md` | Does the grid help someone track a value? |
| [63 · Nomadra](DIRECTION.md#63--nomadra) | `Nomadra-Travel-App-Showcase-DESIGN.md` | Can a reader tell a showcase action from one inside the product? |
| [64 · Gable and Reed](DIRECTION.md#64--gable-and-reed) | `Gable-Reed-Two-Plates-Only-DESIGN.md` | What happens to the caption when the title wraps? |
| [65 · Signal Field](DIRECTION.md#65--signal-field) | `07-Hero-Signal-Field-DESIGN.md` | Can someone find the small labels at phone width? |
| [66 · Halden Forge](DIRECTION.md#66--halden-forge) | `Halden-Forge-Hero-Assemble-DESIGN.md` | Does the opening make sense before the scene loads? |

Use the recording to describe what a reader sees. Attribute measurements to the export. A suggested reconstruction, a library import or a list of durations alone cannot establish how an interaction works.

### Architecture recording

| Study | Recording | What to look for |
|---|---|---|
| [67 · Telescope Studio](DIRECTION.md#67--telescope-studio) | 15:54:37 | At 00:09, the blue outline on the map matches the highlighted group in the index. The explanation stays in place. |

## Typography evidence

The samples below pair a specific lead element with supporting text. Each pair gives font size and line height in CSS pixels. Compare the change in emphasis within a row. The elements serve different purposes across rows.

| Study | Lead element | Supporting text |
| --- | --- | --- |
| 01 Jose Ocando · Work | Gallery title · Ashcroft 88/88 | Instruction · Geist 15/24 |
| 02 Josh Puckett | Handle · Allo 24/36 | Opening paragraph · Allo 16/26 |
| 03 Mobbin | Heading · Saans 60/60 | Explanation · Saans 20/26 |
| 04 Resend | Heading · Domaine 96/96 | Explanation · Inter 18/27 |
| 06 Shopify Design | Statement · AntiqueLegacy ≈169/118 | Supporting line · AntiqueLegacy 20/22 |
| 07 SpaceXSI | Heading · Greek Tau 32/40 | Explanation · Greek Tau 20/32 |
| 16 Taste Labs | Introduction · Matter 32/40 | Wider paragraph · Matter 32/40 |
| 21 FLORA | Heading · Exposure ≈45/46 | Explanation · Geist 19/28 |

Josh uses a modest size change. Jose makes the title nearly six times the size of the instruction. Taste Labs changes the width and brightness while keeping the size constant. These are three useful ways to establish a reading order.

### Earlier 18-site survey

The original survey sampled homepages and Jose’s About page. Its categories are preserved here so the counts cited in DIRECTION.md remain traceable. The later sample found Allo in Josh’s opening paragraph, AntiqueLegacy in Shopify’s supporting line and FK Grotesk in Ethiack’s opening heading. Use the named element above or the individual study for those observations.

| Pattern | Sites (heading / body) |
|---|---|
| One sans family (7) | Vercel (Geist), basement.studio (Geist), Chronicle (Diatype), baked.design (Inter), Mobbin (Saans), OpenAI (OpenAI Sans), Retool (Saans / system) |
| Serif or flared display with a sans (6) | Resend (Domaine / Inter), Jose (Ashcroft / Geist), Metalab (PP Eiko / Basis Grotesque), FLORA (Exposure / Geist), Rox (Season Mix / system), Expensify (New Kansas / Expensify Neue) |
| Two different sans (3) | Dropbox (Sharp Grotesk / Atlas Grotesk), ElevenLabs (Waldenburg / Inter), Ethiack (FK Raster / FK Grotesk) |
| Other (2) | Josh Puckett (Allo / Signifier), Shopify Design (AntiqueLegacy / not clear) |

## What to compare next

- **Reading.** Compare Josh’s linked prose with Jose’s image-led gallery. Which helps someone distinguish these particular projects?
- **Browsing.** Try the [six-row comparison](DIRECTION.md#the-next-comparison-worth-making) for project names. Geist remains the dense-list default. The open question concerns names acting as editorial titles.
- **Working.** Use the [interaction studies](DIRECTION.md#how-it-might-feel-in-the-hand) to judge repeated selection, interruption and returning to the same item. The Emil-inspired examples are proposals.
- **Priorities.** Jamie has yet to rank the references. A useful shortlist would identify one example each for reading, browsing and working, with a reason for each choice.
