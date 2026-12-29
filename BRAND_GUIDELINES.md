# brAInwav Portfolio Brand Guidelines

## Purpose

`jscraik.com` is Jamie Scott Craik’s public portfolio. Show what Jamie did, what someone can check and what still needs testing. brAInwav gives the work a shared name, voice and visual identity.

For each project, help a reader answer three questions.

- What did Jamie build or change?
- Which version did Jamie check, and what did that check show?
- What can I inspect next, and what remains untested?

## Using the visual reference

[Style at a glance](packages/brand-kit/taste/style-at-a-glance.png) shows the current identity of Jamie Scott Craik and brAInwav. Its “Always” and “Never” panels apply within that identity. On client work, keep the client’s approved type, palette and components. Check readability and access on every project.

## UI critique and cleanup

Before presenting a screen, try the reader’s first task. Remove anything that competes with it. Keep the detail that makes the work recognisable and give readers a direct route to the project.

For example, remove a “Verified” badge if the report already says which checks passed. Keep the version, the environment and any outstanding check beside the result. A reader should be able to judge the claim without opening a tooltip.

Use the [critique and cleanup pass](packages/brand-kit/DESIGN.md#ui-critique-and-cleanup) and [compare the result](packages/brand-kit/taste/DIRECTION.md#what-to-keep-during-cleanup) before handing over.

## Canonical System

This public contract covers version 1.1.0 of the brAInwav Design System. It records the `jamie-brain-brand-system/v1` decision of 15 July 2026. The private decision record explains the intent.

- [`brand-tokens.json`](src/styles/brand-tokens.json) holds the versioned values for the web and products.
- [`brand-tokens.css`](src/styles/brand-tokens.css) makes them available on the web and keeps temporary aliases for the portfolio.
- This document explains how to use the values and what the evidence supports. Check the page source for the current layout.

The system offers a light editorial treatment for Jamie’s story and case studies, and a dark technical treatment for product detail and evidence. A product can use either or both. Use the shared palette, fonts, spacing and icons in products that adopt this version. The [private kit](packages/brand-kit/DESIGN.md#decision-scope) owns its examples and experiments. A guide study cannot change a versioned value. Check the route and record any difference before changing the contract.

### Consumer contract

Every product records the brAInwav Design System version it consumes. Web products map from the canonical JSON into CSS custom properties; native products map the same values into platform constants. Product-specific tokens may add semantic aliases and component decisions, but they may not replace or fork the primitive palette, font families, spacing scale, radius family, or icon grammar.

Until the system has a published package, copy the versioned JSON with its source commit and generate local adapters from it. Do not hand-copy values from this prose guide. A product adopts a later version deliberately and validates the changed values rather than silently tracking the portfolio checkout.

## Positioning

**Portfolio.** Lead with Jamie Scott Craik. The [current opening](src/components/HomeOpening.astro) pairs Jamie’s photograph with “I find why developer tools fail and prove it.”

**Role in version 1.1.0.** The [contract](src/styles/brand-tokens.json) records “AI-native DevRel builder”. Jamie withdrew the [piece about that role](src/content/work/ai-native-devrel.md) and kept it as a draft. A change to the role needs its own decision.

**First association.** Making AI-assisted developer work inspectable.

**Benefit.** Help developers adopt emerging AI tools with confidence.

**Where to look.** Use `jscraik.com` for Jamie’s background, case studies, contact details and any confirmed speaking engagements. Link to verified public repositories, documentation, diagrams, tests or reports for the technical detail.

OpenAI and Tessl are relevant audiences and career bridges. They are not affiliations or the headline identity.

Primary audience:

- DevRel leaders
- AI tooling teams
- developer advocates
- engineers evaluating agentic workflows
- people assessing Jamie's transition into AI-native DevRel

## Brand Principles

### Calm Confidence

Use spare layouts, restrained accents, and clear language. The site should feel composed rather than loud. Avoid visual urgency, hype language, and decorative AI tropes.

### Visible Proof

Every proof item should show the claim, the evidence, the caveat, and the next state. Do not imply adoption, deployment, review approval, affiliation, or production use unless the evidence exists.

### Human-Owned Delivery

The site should make it clear that AI is part of the workflow, but Jamie owns the judgment, explanation, validation, and public claims.

### Public-Safe Specificity

Be specific about public work and public evidence. Keep private systems, raw source material, and sensitive personal context out of public copy.

### Restraint Over Spectacle

The visual language should support reading, trust, and inspection. Avoid dashboard panels, neon AI graphics, fake metrics, synthetic enterprise polish, and workflow diagrams above the fold.

## Visual Direction

Use the editorial spacing in the Jose Ocando reference to make Jamie’s words and work easy to scan. Follow the current portfolio layout for navigation and project order.

Use:

- warm off-white or paper-like backgrounds
- large editorial serif typography
- compact uppercase metadata
- the header and footer for the page’s theme
- sparse two-column hero layouts
- small profile chips
- narrow, deliberate proof cards
- restrained blue and orange accents
- quiet linework and soft borders

Avoid:

- AI dashboard layouts
- dark neon hero sections
- fake command panels
- fake analytics cards
- marketing-heavy hero copy
- dense SaaS feature grids
- oversized decorative diagrams
- generic AI stock imagery

## Identity System

Write the brand as `brAInwav`, pronounce it “brain-wave”, and use `brainwav` only for technical identifiers. The canonical origin sentence is:

> brAInwav brings together three parts of my story: a brain injury that changed how I work, AI tools that helped me, and the technical wave I continue to explore and build with.

This origin requires target-output review. It is personal context, not trauma marketing, a treatment claim, or the default opening for a CV, application, product cover, or case study.

Set the wordmark as one continuous `brAInwav` in Geist Semibold. Keep `AI` on the same baseline, size, and weight, using orange in the primary colour version. Maintain a one-colour variant. Approved lockups are wordmark, neuron plus wordmark, standalone neuron, and a vertical origin-story lockup.

The neuron is a simplified, asymmetric, recognisably neuronal brand signature with one signal or wave path. Reserve it for the brainwav hero, About, Visual System, favicon/app signature, and brand campaigns. Do not use it as a routine interface action, a standard product-cover mark, a photorealistic brain, a brain outline, or a generic connected-node network.

One optional branch reveal or restrained signal pulse may appear on the brainwav hero. It must be infrequent, reduced-motion safe, and backed by a complete static fallback. Product covers and evidence remain static.

## Product Cover System

Every cover is a deterministic two-zone composition generated from a structured manifest with HTML, CSS, and SVG. Image generation may explore atmosphere or decorative direction; it must not generate final typography, product UI, product logos, evidence, provenance, or status.

Use a `1600 × 900` 16:9 master, 64px outer margins, a 32–48px gutter, and a 12-column grid split into 5 editorial columns and 7 technical columns. Required formats are 16:9, 1.91:1, 1:1, and 4:5. Square and portrait variants stack editorial above technical proof; they are deliberate reflows, not automatic crops.

Cover hierarchy:

1. product mark and product name in Geist Semibold
2. one consequential hook in Newsreader
3. one authentic proof object
4. compact provenance and status in Geist Mono
5. small `by brAInwav` endorsement footer

Required manifest fields are `product_name`, `product_mark`, `hook`, `proof_object`, `proof_source_identity`, `caption`, `provenance`, `status`, `endorsement`, `design_system_version`, and `design_system_source_commit`. `support` is optional and is omitted before it causes overflow. `proof_source_identity` binds the proof to an exact revision, candidate fingerprint, artifact digest, capture URL/date, or equivalent identity. `design_system_source_commit` records the exact source commit of the consumed canonical token contract.

Approved provenance labels:

- `LIVE PRODUCT CAPTURE`
- `IMPLEMENTATION EXCERPT`
- `SYSTEM DIAGRAM`
- `CONCEPT MOCKUP · NOT RUNTIME EVIDENCE`

Omitted provenance, missing proof source identity, missing design-system source commit, or a claim without proof is invalid input. Do not add feature lists, testimonials, CTA buttons, URLs, logo strips, badge clutter, or a competing brAInwav wordmark.

Product identity comes from the product name and custom functional mark, not a unique dominant colour. Build product marks on the 24px outline grid with round caps and joins and a clear monochrome 16px form. Use coherent library or platform-native icons for standard actions; an unmodified stock icon cannot become a product logo. The neuron remains exclusive to brAInwav identity.

## Colour System

Do not change these colour values or their roles without a separate system decision.

### Surfaces and text

| Role | Token | Value | Intended use |
| --- | --- | --- | --- |
| Editorial canvas | `portfolio_bg` | `#D5D6D0` | Jose-mapped portfolio and case-study background |
| Editorial surface | `portfolio_surface` | `#FBFAF5` | Cards, navigation, and inset reading surfaces |
| Editorial ink | `portfolio_ink` | `#000B00` | Primary text and deep contrast |
| Editorial text | `portfolio_text` | `#3D403C` | Body copy |
| Editorial muted | `portfolio_muted` | `#4F564D` | Secondary copy and metadata |
| Technical canvas | `brainwav_bg` | `#0B0F17` | brAInwav and technical proof background |
| Technical surface | `brainwav_surface` | `#141A23` | Product panels and proof cards |
| Technical elevated | `brainwav_surface_elevated` | `#1B2230` | Selected or raised technical surfaces |
| Technical text | `brainwav_text` | `#F8F8F6` | Primary text on dark surfaces |
| Technical secondary | `brainwav_text_secondary` | `#C5CAD3` | Body copy on dark surfaces |
| Technical muted | `brainwav_muted` | `#8B93A4` | Secondary labels on dark surfaces |

### Accent and state

| Meaning | Dark-surface value | Light-surface ink value | Rule |
| --- | --- | --- | --- |
| Current or verified technical evidence and navigation | `#2DA8FF` | `#005F99` | Blue marks current/verified technical evidence and navigation |
| AI and action | `#FF7A00` | `#8F3A00` | Orange marks `AI`, inspection, attention, stale evidence, required action or one focal mark on a product cover |
| Passed | `#35D07F` | `#0D6638` | Use with a check and a visible label |
| Review | `#F8C84E` | `#6F5200` | Use with a review symbol and a visible label |
| Blocked or failed | `#F25B5B` | `#AA2727` | Use with a blocked/error symbol and a visible label |

The bright blue and orange meet text contrast on the technical canvas. Their darker ink variants meet text contrast on the editorial canvas. Bright accents are not body text on light surfaces. Status colours never become a product's identity colour, and colour never communicates state on its own.

Blue is the normal accent for current or verified technical evidence and navigation. Use the darker blue for technical evidence links on light surfaces. The [Blocks header](#navigation) has a site-specific current-page fill. Keep that fill separate from link text, keyboard focus and status. Keep each product recognisable by its name and mark within the shared palette.

## Typography

The target family stack is **Newsreader + Geist + Geist Mono**. Newsreader and Geist are distributed under the SIL Open Font License 1.1. Each product must self-host the official variable font files and retain their licence; a local operating-system installation is not a delivery strategy. Until those assets and licences are admitted to a product, that product must retain its currently delivered face rather than naming an unavailable target font.

- Newsreader is the editorial display face for page identity, case-study titles, major statements, and the one consequential product-cover hook.
- Geist Semibold is the product-name and brAInwav-wordmark face; Geist Regular is the default for body copy, controls, navigation, product UI, and explanatory labels.
- Geist Mono is the evidence face for commands, statuses, dates, measurements, and compact metadata.

| Role | Family | Size | Line height | Weight | Tracking |
| --- | --- | --- | --- | --- | --- |
| Display XL | Newsreader | `clamp(4.5rem, 8vw, 5.5rem)` | `0.95` | `300` | `-0.03em` |
| Display LG | Newsreader | `3.5rem` | `1` | `300` | `-0.025em` |
| Heading 1 | Newsreader | `3rem` | `1.05` | `400` | `-0.02em` |
| Heading 2 | Newsreader | `2.25rem` | `1.1` | `400` | `-0.015em` |
| Heading 3 | Geist | `1.75rem` | `1.15` | `600` | `-0.01em` |
| Body LG | Geist | `1.25rem` | `1.5` | `400` | `0` |
| Body MD | Geist | `1.125rem` | `1.55` | `400` | `0` |
| Body SM | Geist | `0.9375rem` | `1.5` | `400` | `0` |
| Meta | Geist Mono | `0.75rem` | `1.25` | `600` | `0.08em` |
| Code | Geist Mono | `0.8125rem` | `1.45` | `500` | `0` |

Let Newsreader create one clear editorial anchor. Do not use it for controls or dense product UI. Set metadata in uppercase only when it stays short, and do not set display copy in all capitals. Do not introduce a fourth typeface.

The global stylesheet consumes the self-hosted role-token stack. Legacy Stringer declarations have been removed; keep new surfaces on the Newsreader, Geist, and Geist Mono role tokens and do not reintroduce the retired face.

## Spacing

The system uses a **4px base unit** with a deliberately sparse primitive scale.

| Step | Value | Typical use |
| --- | --- | --- |
| `000` | `0px` | Reset only |
| `050` | `4px` | Optical correction and very tight grouping |
| `100` | `8px` | Icon-to-label gap |
| `150` | `12px` | Control gap |
| `200` | `16px` | Content gap |
| `300` | `24px` | Cluster gap and card padding |
| `400` | `32px` | Large component separation |
| `600` | `48px` | Section gap |
| `800` | `64px` | Wide page gutter |
| `1200` | `96px` | Section padding |
| `1600` | `128px` | Hero padding |

Use the semantic roles first: icon-text `8px`, controls `12px`, content `16px`, clusters and cards `24px`, sections `48px`, page gutter `clamp(24px, 5vw, 64px)`, section padding `96px`, and hero padding `128px`. Reach for a primitive only when no role fits. Optical exceptions must remain local and must not create a second scale.

Keep the existing geometry family: `8px` icon containers, `14px` buttons, `18px` cards, `20px` images, and fully rounded pills. Borders are `1px`; visible focus rings are `2px` and use the surface-appropriate blue.

## Iconography

Interface icons use a **24px reference grid**, an outline construction, round line caps and joins, and no default fill.

| Size | Use | Stroke |
| --- | --- | --- |
| `16px` | Dense metadata and compact controls | `1.5` |
| `20px` | Small controls and navigation | `1.75` |
| `24px` | Default interface icon | `1.75` |
| `32px` | Feature and empty-state icon | `2` |
| `48px` | Large explanatory icon | `2` |

Use one coherent outline family inside each product. Platform-native symbols are preferred inside native controls when they fit the meaning; custom icons must still match the same optical weight and rounded construction. Filled icons are reserved for selected or critical state and must retain a visible shape distinction without colour.

Product marks use no more than two brand colours, retain a recognisable monochrome silhouette at `16px`, and never bake a product name or tagline into the icon. Build app-store art on a `1024px` master and small marks on a `64px` master.

**The neuron is a brand motif, not a UI icon.** It carries the brAInwav origin story and may appear as restrained editorial linework or a wave fragment. Do not use it for routine actions, statuses, menus, or generic AI decoration.

## Layout System

### Navigation

On jscraik.com the current navigation block is Orange. The home name can carry `aria-current="page"` without a block fill. Keep a visible focus outline as the keyboard moves between links, including the current link. See the [light theme](src/styles/light-theme.css) and the [studio header example](packages/brand-kit/DESIGN.md#header-footer-and-detail) for the two contexts.

Check [BaseLayout](src/layouts/BaseLayout.astro) and the route you are editing. [Home](src/pages/index.astro), [Work](src/pages/proof/index.astro) and [About](src/pages/now.astro) use the light theme. They share the [Blocks header](src/components/BlockHeader.astro) and [footer](src/components/BlockFooter.astro). The [SkillsProof demo](src/pages/demos/skillsbar.astro) keeps the charcoal layout, its own navigation and the portfolio footer.

Keep the [main links](src/lib/navigation.ts) in order. Work opens `/proof/`, About opens `/now/` and Contact opens an email. Check the [keyboard and focus rules](#interaction-rules) on each route.

### Homepage

Start with Jamie’s photograph and sentence, then show [the projects](src/lib/home-opening.ts) in this order.

1. Skills SDK comes first because Jamie is building it now.
2. The flagship SkillsProof case study comes second. Flagship status describes the product’s role in the contract.
3. The Brand guide row shows the type, colours and artwork. Keep the private guide unlinked.

[More work](src/pages/index.astro) follows the main projects. Ask Jamie to approve the wording and audience before using the personal account of the brAInwav name in a new place.

### Product links

Jamie’s portfolio stays at `jscraik.com`. Jamie plans to use `brainwav.io` for product features, installation, commands and releases. Its layout remains open. Until a product page is available, link to verified public project material such as the repository, its README or a published guide. Check that any public ChatGPT Site, GitBook or GitHub link is current and safe to share.

### Articles

The current portfolio has no blog. For an article commissioned separately, keep the date and title easy to find, give the body room to breathe and include related links only when they help the reader.

### Work

The [Work page](src/pages/proof/index.astro) at `/proof/` gives each main project three sections. “My part” explains Jamie’s contribution. “What you can check” points to evidence. “Not yet” records what remains open. Keep smaller projects in a short list.

If you add an evidence index, give each entry a title, status, claim, supporting material, limit and next step. Keep the existing status terms of Article, Build, Planned, Published and Archived. Planned work still needs evidence.

### About

The [About page](src/pages/now.astro) at `/now/` opens with Jamie’s Army photograph and the move into software development. It describes his background and how he works. The home page’s “Now” line gives the current focus.

### Contact

**Contact** opens a new email to Jamie. Readers can also find the address under **Get in touch** on About. Both use [the public profile](src/lib/public-profile.ts). The [old contact addresses](public/_redirects) `/contact` and `/contact/` redirect to `/now/`. Keep the email link and the redirects.

## Imagery

Use real images and real artifacts when possible.

Preferred assets:

- Jamie's profile image
- screenshots of public repos
- screenshots of public docs
- clean article thumbnails
- small proof artifacts
- workshop or talk material when public

Avoid:

- fake product screenshots
- fake customer dashboards
- fake metrics
- AI-generated dashboards
- generic AI circuitry or neuron artwork that is not the owned brAInwav motif
- unreviewed private source screenshots

If a proof artifact is not public yet, label it as planned or prototype rather than dressing it up as finished work.

## Voice

The voice should be:

- plainspoken
- British but not performative
- technically careful
- evidence-aware
- curious
- reflective without being sentimental
- confident without pretending the transition is already complete

Use first-person `I` for Jamie and neutral direct statements for products. Do not invent corporate `we`. Near the start of each AI-assisted case study, state the role boundary: Jamie frames the problem, directs the work, makes product and taste decisions, inspects the result, validates the evidence, and owns the claims; Codex implements within Jamie's direction, proposes options, generates bounded artifacts, and supports inspection and validation.

End every case study with one primary evidence-seeking call to action. Name the item and the check. For example, “Open the report and compare the version numbers.”

Invite technical feedback where the reader can inspect the work. Send hiring enquiries to Jamie by email. Keep public technical feedback separate from private hiring or contact routes.

For SkillsProof, lead with the Skill maintainer's trust decision, use the hook `When evidence goes stale.`, and make the core sentence visible: `A changed Skill candidate should not inherit proof that no longer belongs to it.` Use the product tagline `Every step. Every fault. One glance.` Reserve OpenAI and Tessl relevance for a short closing bridge.

Good phrases:

- visible proof
- test report
- public record
- evidence
- caveat
- next state
- developer education
- agent workflow
- evaluation
- verification

Avoid:

- revolutionary
- game-changing
- 10x
- magic
- fully autonomous
- thought leader
- guru
- ninja
- AI-powered everything

## Public-Safe Boundaries

Do not publish:

- Jamie Brain internals
- x-writer internals
- private source maps
- raw military reports
- private testimonials without explicit approval
- medical, legal, finance, family, or care-record detail
- raw email content, private inbox detail, or private message text
- unsupported affiliation claims

A public-facing contact method may be listed only when approved for the target surface. The accepted brAInwav origin sentence may appear only after target-output review; do not expand it with medical, legal, compensation, support, diagnosis, private inbox, or raw message detail.

## Proof Content Contract

Before publishing or promoting a proof item, check:

- What is the claim?
- What evidence supports it?
- What does the evidence not prove?
- Is the artifact public-safe?
- Is the current state labelled accurately?
- Is there a clear next state?
- Does the copy avoid unsupported role, affiliation, deployment, or adoption claims?

If the evidence is private, convert it into public-safe synthesis before publishing.

Products and Lab are separated by proof maturity, not whether code exists:

1. `behavior_proven` — current implementation or test evidence supports the bounded behavior.
2. `usability_tested` — a relevant user completed the target task and the observation is recorded.
3. `adoption_evidenced` — repeated or external use is evidenced within a named scope.

A case study may publish at Level 1 when clearly versioned and bounded. It cannot imply Level 2 or 3. Every technical companion records `claim`, `evidence`, `scope`, `limitation`, `status`, `last_verified`, and `reproduce`. Evidence is current only when bound to the exact source identity or a recent valid receipt; source mismatch makes it stale and unknown defaults to unverified. Keep behavior, usability, adoption, and developer confidence as separate evidence lanes. Traffic indicates interest only.

## Interaction Rules

Keep the navigation background still. Show the current page and keyboard focus clearly. Check both as you tab through the links.

Use subtle hover feedback and restrained card motion. On the current home page, only the [Brand guide cube](src/components/HomeCube.astro) turns by itself. Keep its stop control and show the still portrait with reduced motion.

Avoid:

- decorative animation that distracts from reading
- scroll effects without evidence-bearing purpose
- flashy AI transitions
- motion that hides state changes
- interactions that only work with a mouse

WCAG 2.2 AA is the baseline. Keep navigation predictable, spacing generous and the text clear. Check keyboard access, visible focus, contrast, captions, alt text, static routes, reduced motion, narrow screens, zoom and larger text. Never hijack scrolling, advance content automatically, flash or hide evidence behind hover. Keep other decoration still on the portfolio.

## Deterministic Stress Test

Before a product presentation becomes a reusable template, test short and long names, hooks, and support copy; light/dark, dense/sparse, portrait/landscape proof; missing/stale/blocked/unverified/concept/current states; invalid metadata and missing assets; narrow mobile, zoom, increased text, font failure, one-colour, low-quality display, print, colour vision, technical overflow, reduced motion, no JavaScript, slow images, and a complete static fallback. Use rSearch and wSearch manifests as cross-product fixtures. Include misuse cases for decorative orange, a stock icon used as a logo, omitted provenance, and a claim without proof, plus visual regression across every required format.

Classify failures as `template_defect`, `invalid_input`, `unsupported`, or `intentional_constraint`. Acceptance requires automated contract checks, rendered inspection on real surfaces, independent QA, and Jamie taste approval.

## Social Profile Assets

The X and LinkedIn profile photos are listed in [Jamie's social profile photos](docs/brand/social-profile-assets.md).

The platform supplies the profile photo. Never put Jamie's portrait in a banner, and keep the lower-left corner free of important words.

## Future Page Checklist

Before adding a new page or section:

- Can readers tell what Jamie did and check the result?
- Does it have a real reader and reason to exist?
- Is the evidence public-safe?
- Is the page calmer than a dashboard?
- Is the claim bounded by what the artifact proves?
- Does the page reuse the current palette?
- Does it use the right header and footer for the route, with a still navigation background, clear focus and legible headings?
- Is there a clear route back to Work, About or Contact?

## Current Brand Guardrails

Keep:

- Jamie Scott Craik as the personal identity
- AI-native DevRel builder as the role recorded in version 1.1.0
- `Making AI-assisted developer work inspectable.` as the first association
- one portfolio at jscraik.com, with brAInwav as the identity behind Jamie’s work
- SkillsProof as the first product selected to demonstrate the system
- public evidence that readers can trace back to its source
- light editorial pages and dark technical examples where they help the reader

Do not drift into:

- brAInwav as the main personal name
- a second portfolio or a separate site just for technical evidence
- an AI product company homepage
- a dashboard demo above the fold
- a generic developer portfolio
- an unsupported authority narrative
- private second-brain disclosure

This guide and the token contract encode the accepted direction. They do not prove that the wordmark, neuron assets, cover generator, SkillsProof slice, rendered accessibility, deployment, usability, adoption, or public publication exists.
