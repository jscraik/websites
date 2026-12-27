---
title: "Skills SDK"
shortTitle: "Skills SDK"
subtitle: "Finds faults in an AI skill’s files before you share or install it."
date: "2026"
order: 2
publicationState: "published"
isFeatured: true
overview: "Skills SDK turns package identity, validation, manifests, and receipts into explicit Python contracts that another tool can inspect without inheriting claims from a different candidate."
organization: "An independent open-source Python project for maintainers building and checking Agent Skills packages. This case study was checked against the published source on 27 December 2026."
work: "I defined the product boundary and acceptance standard, directed the contract design, inspected failure cases, and used Codex to implement the typed models, CLI, schemas, fixtures, and tests."
role: "Product direction, contract design, and AI-assisted software delivery"
tags:
  - "Python"
  - "Pydantic"
  - "CLI"
  - "Testing"
tone: "green"
featured:
  eyebrow: "From the Python contract layer"
  quote: "Find faults in an AI skill’s files before you share or install it."
  cta: "Read case study"
  previewTitle: "Two read-only checks"
  previewMeta: "validate / build · pass or blocked"
  visual: "terminal"
proof:
  claim: "A standalone skill package can be checked and described by deterministic, candidate-bound contracts."
  evidence: "Committed Python source, Pydantic models, JSON schemas, synthetic fixtures, CLI tests, and explicit pass/blocked examples at the inspected revision."
  caveat: "A pass shows that the package is put together correctly. It does not show that the skill gives good results. Registry delivery and installation are still in development."
frames:
  - ["Runtime", "Python 3.12", "Typed contract layer"]
  - ["Commands", "validate · build", "Read-only checks"]
  - ["In progress", "Registry · install", "Not finished yet"]
---
