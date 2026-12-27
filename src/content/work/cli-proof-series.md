---
title: "CLI Tools"
shortTitle: "CLI Tools"
subtitle: "Turning small tools into developer-facing artifacts"
date: "Current"
order: 3
publicationState: "published"
isFeatured: false
overview: "wSearch queries Wikidata through explicit network and user-agent gates; rSearch searches and fetches arXiv material with structured output and documented limits."
organization: "The audience is developers evaluating whether agent-safe CLI workflows are understandable and inspectable."
work: "I defined the safety and operator experience, directed the TypeScript implementations, and used Codex to build, test, and document the command paths."
role: "Technical writer and toolmaker"
tags:
  - "CLI"
  - "Docs"
  - "Validation"
  - "TypeScript"
tone: "peach"
featured:
  eyebrow: "From the working CLI projects"
  quote: "A useful command should make its network boundary and failure mode obvious."
  cta: "Read case study"
  previewTitle: "rsearch and wsearch"
  previewMeta: "Wikidata and arXiv / typed output / explicit limits"
  visual: "terminal"
proof:
  claim: "Small TypeScript CLIs can expose useful research data with explicit safety and automation contracts."
  evidence: "Clean-revision CLI checks cover wSearch help, denied network access, and one live Wikidata retrieval, plus two fixture-backed rSearch dry-run outcomes."
  caveat: "One successful request is not a reliability benchmark. Installed releases, live rSearch retrieval or downloads, and adoption remain unverified here."
frames:
  - ["wSearch", "Wikidata", "Explicit network and user-agent gates"]
  - ["rSearch", "arXiv", "Search, fetch, and download commands"]
  - ["Boundary", "Source CLI checked", "Installed releases not verified"]
---
