---
version: alpha
name: brAInwav
description: One set of design decisions for jscraik.com (editorial) and brainwav.io (technical).
colors:
  # Editorial: jscraik.com (light)
  editorial-canvas: "#fafaf8"
  editorial-surface: "#f0f0ed"
  editorial-title: "#141414"
  editorial-body: "#4a4a4a"
  editorial-accent: "#9a4208"
  editorial-accent-secondary: "#1d656d"
  # Technical: brainwav.io (dark)
  technical-canvas: "#0f0f0f"
  technical-surface: "#292929"
  technical-title: "#f5f5f5"
  technical-body: "#d6d6d6"
  technical-accent: "#fd7b33"
  technical-accent-secondary: "#56b4be"
  technical-on-accent: "#0f0f0f"
typography:
  heading-editorial: { fontFamily: Newsreader, fontWeight: 400, lineHeight: 1.1 }
  heading-technical: { fontFamily: Newsreader, fontWeight: 650, lineHeight: 1.1 }
  body: { fontFamily: Geist, fontWeight: 400, fontSize: 1rem, lineHeight: 1.55 }
  code: { fontFamily: Geist Mono, fontWeight: 400 }
---

# brAInwav design decisions

**Status: draft for Jamie to approve.** Read this before building any page or component.

## How to use this file

- Build from the decisions under **Decided**.
- **Proposed** lines are drafts. Use them, and say in your report that you did.
- If this file does not cover a choice, ask Jamie. Do not invent a brand decision.
- If nobody can answer, take the plainest option, keep going and list it in your report. Never guess a fact or an ownership claim: leave it out.
- Proposed: where another file in this repository disagrees, this file wins for new pages. The live portfolio does not change until Jamie asks.

## Decided

### Two sites

| | jscraik.com | brainwav.io |
|---|---|---|
| Theme | Editorial, light | Technical |
| Job | Portfolio and career story | Technical studio and business |
| Feel | Restrained, human | Vibrant, quirky, interactive |

### Type

- Newsreader for headings and personal statements. Regular on editorial pages, 650 on technical ones.
- Geist for body text, controls, navigation and dense lists.
- Geist Mono for code, commands, versions and status.
- Font files and licences are in [`assets/`](assets/). Do not load fonts from another service.

### Names and words

- Write **brAInwav** with that capitalisation. Owned products: "{product} by brAInwav" at first mention.
- Plain British English. Say what was checked and what was not.

### Libraries

Chosen by Jamie on 22 December 2026. The brand kit and guide already use shared shadcn/ui copies with React and Tailwind. Motion and Electron are not installed, and the portfolio uses none of these copies.

| For | Use |
|---|---|
| Components, websites and desktop apps | [shadcn/ui](https://ui.shadcn.com/docs) |
| Motion, websites and desktop apps | [Motion](https://motion.dev/docs/quick-start) (`motion` package), only where CSS is not enough |
| Desktop apps | [Electron](https://www.electronjs.org/docs/latest/) |

- `tw-animate-css` is allowed, for the open and close movement of shadcn/ui components only.
- In Electron, use the same React components, tokens and motion rules as the websites.
- In Astro it needs React and Tailwind. Put parts that share state in one React island, with a `client:` directive if it is interactive.
- Adding these to the live portfolio is a separate job that needs Jamie's approval.

### Surface, corners, icons and size

Chosen by Jamie on 22 December 2026.

- Editorial paper is `#fafaf8` and ink is `#141414`.
- Blocks and grids are square. Controls have an 8 px radius.
- Depth: only things that sit on top (a card object, menu or dialog) get a shadow: `--bw-shadow-raised`, or `--bw-shadow-floating` for menus and dialogs. Layout tiles stay flat, and dividers stay lines. Form fields keep a visible border.
- On dark surfaces (`.bw-dark`) the shadow tokens become a thin light ring.
- Images get a 1 px outline with `--bw-outline`.
- The brand website has a Dark mode switch. It starts light and remembers the choice. Its dark surface shades are proposed, not yet judged.
- A rounded shape inside another, with their corners close: outer radius = inner radius + the gap between them. A control inside a card keeps 8 px, so the card takes the larger radius.
- Icons are [Lucide](https://lucide.dev), with a text label.
- One opening heading per page may run up to 88 px. Other headings follow the proposed scale in [`brand.yaml`](brand.yaml): H1 40-56, H2 28-36, H3 20-24, body 16-18 px.

### Rejected

- The branching-line node diagram Jamie turned down on 22 December.
- Roboto Slab and Montserrat, replaced by the fonts above.

## Proposed

### Colour

Every pair below passes 4.5:1 for normal text.

| Role | Use |
|---|---|
| canvas | Page background |
| surface | A block or panel that needs to stand apart |
| title | Headings |
| body | Paragraphs and labels |
| accent | One action or emphasis per view |
| accent-secondary | Links and diagrams that must differ from the accent |
| technical-on-accent | Text on an orange or teal fill |

- On light pages, never use `#fd7b33` or `#56b4be` for text. Use the editorial accent roles.
- The technical theme is dark. Jamie has seen it in the prototype but has not approved it on its own.

### Layout

- Visible 1 px rules and square blocks for indexes and chapter pages.
- One strong visual moment per page, then calm.
- Show real material, not punctuation marks or line icons standing in for it.
- Show real work with its real name. Test with the longest real title.
- Spacing steps in px: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128.
- Page gutter: `clamp(24px, 5vw, 64px)`.

### Motion

These values are what the portfolio already uses.

- Durations: 150 ms for feedback, 250 ms for changes, 400 ms for larger entrances.
- Easing: `cubic-bezier(0.22, 0.61, 0.36, 1)`.
- Keep titles still on hover. Move the content inside the frame.
- With reduced motion, remove movement. Everything must work without hover.

### Components

- Use a shared shadcn/ui component from [`ui/`](ui/README.md) first. For anything interactive they do not cover, add the shadcn/ui component there. Use a plain `a` or `button` where that is all it is.
- Do not add another UI or animation library, or build a custom control, without Jamie's approval.
- Every control works by keyboard, with a visible focus outline and a 44 px touch target.

### Lines, focus and width

- Dividers and grid rules: 1 px and faint, ink at 12% (`rgb(20 20 20 / .12)`) on editorial pages. Chosen by Jamie on 22 December 2026. The technical value is not decided. A border that is the only sign of a control still needs 3:1.
- Focus outline: 2 px solid `#1d656d` on editorial pages, `#56b4be` on technical ones, offset 4 px.
- Page width: 1280 px at most. Reading text: 65 characters at most. Two columns from 900 px.

### Small text and the opening heading

- Opening heading: 40 px on phones, up to 88 px.
- Subtitle: Newsreader at the H3 size. Labels, captions and tags: 14 px, never smaller.

### Header, footer and detail

- No header, navigation or footer is decided. Do not invent their links or wording; leave them out and say so.
- Show more detail about an item in place, with an accordion. Several may be open.
- For a project, the panel is a short summary of about 100 words: what it is, what Jamie did, one piece of evidence and one limit. Use only supplied facts.
- End the panel with a "Read the full case study" link. Never put the whole case study in the panel. Until the brainwav.io page exists, link to the current jscraik.com case study.

### Products and images

- Owned products confirmed by Jamie: **Skills SDK** and **SkillsProof**. Do not add "by brAInwav" to any other name without asking.
- If a screenshot is missing, show text. Never draw a stand-in that could pass for the product's interface. Ask for the image.
- Keep supplied project text as written, and report spelling that is not British.

## Before you hand over

1. No colour, font or library that is not in this file.
2. Every control works by keyboard and touch.
3. The page works at 375 px wide with no sideways scrolling.
4. List every Proposed line you relied on and every question you had to ask.
