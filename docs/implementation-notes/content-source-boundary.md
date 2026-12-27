# Portfolio Content Source Boundary

This note records the content-storage decision for the Jamie Scott Craik portfolio site.

## Decision

The portfolio content source of truth is the repository. Featured work, case studies, proof notes, and page metadata should be stored as file-backed content that can be reviewed, diffed, validated, and shipped with the Astro site.

Do not add a database, hosted CMS, or remote content API for portfolio content unless the editing workflow has outgrown file-backed content and the change has a written architecture decision.

## Where to edit content

The current owned model is Astro Content Collections. Check the [collection schemas](../../src/content.config.ts) for required fields. The home page and Work page also have their own introductions and project summaries.

| Change | Edit | Check in the local preview |
| --- | --- | --- |
| Home page projects and career history | [Home page data](../../src/lib/home-opening.ts) | Open `/` and check the project links and **Before software**. |
| Main projects on Work | [Work page data](../../src/lib/work-list.ts) | Open `/proof/` and check **My part**, **What you can check** and **Not yet**. |
| Case study using the shared template | The corresponding Markdown file in [work](../../src/content/work/) | Visit `/work/<entry-id>/` and check the evidence links. |
| Skills SDK case study | [Dedicated Skills SDK page](../../src/components/work/SkillsSdk.astro) | Open `/work/skills-sdk/` and compare the before and after examples. |
| SkillsProof case study | [Dedicated SkillsProof page](../../src/components/work/SkillsProof.astro) | Open `/work/skillsbar/` and compare the Runtime results before and after the fix. |
| CLI Tools case study | [Dedicated CLI Tools page](../../src/components/work/CliTools.astro) | Open `/work/cli-proof-series/` and check the command output. |
| Proof note | The corresponding Markdown file in [proof](../../src/content/proof/) | Check the [carousel selection rules](../../src/lib/portfolio.ts). Proof notes have no individual routes. |

### How entries reach the site

The [shared case study template](../../src/pages/work/%5Bslug%5D.astro) generates pages for both `published` and `unlisted` work entries. It skips drafts and entries with a separate `href`. Skills SDK, SkillsProof and CLI Tools use dedicated layouts under the same publication rules. Only published entries appear in the sitemap. An unlisted page is reachable by URL. Keep private material out of it.

The [home page](../../src/pages/index.astro) and [Work page](../../src/pages/proof/index.astro) each list published work beyond their main selections. Check both lists after changing a project link. The Work page reads the work collection. Adding a proof note does not add a project there.

### Migration history

The original decision stated “Astro Content Collections are the preferred next storage model”. The migration from `src/data/work.ts` is complete. Do not reintroduce central data arrays for durable portfolio content unless a validator-backed migration note explains the temporary route.

## Why

File-backed content fits the proof-led portfolio because:

- Git history becomes the editorial and proof record.
- Content changes can be reviewed in pull requests.
- Static rendering keeps the site portable and simple.
- Validation can catch missing metadata before publication.
- Local proof, public wording, and private source boundaries stay inspectable.

## Database Boundary

A database requires an architecture decision record before implementation. The ADR must explain:

- the editing workflow that file-backed content cannot support;
- the specific content types that need runtime storage;
- the chosen provider or database;
- privacy and public-safe boundaries;
- export and backup strategy;
- validation commands that prove the site still renders without hidden runtime state.

Valid future reasons might include authenticated editing, comments, subscribers, private user state, or a non-Git publishing workflow. They do not include case studies, proof logs, tags, or homepage curation.

## Guardrail

Run these checks from the repository root after installing dependencies as described in the [quick start](../../README.md#quick-start).

- `npm run validate:portfolio-content` checks work and proof metadata and local links. Run it after editing an entry.
- `npm run validate:content-source-boundary` checks the documentation, package script and source for known database or hosted CMS dependencies and environment variables. Run it after changing routes, dependencies or content storage.
- `npm run test:smoke` builds the portfolio and checks selected generated pages. Review the affected page in the local preview as well, especially when a listing and case study use different files.
