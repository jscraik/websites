# Project design checklist

Copy this checklist into the project. Give the agent the current brief, the project’s own component library if it has one, and [Jamie’s design system](../DESIGN.md#how-agents-use-the-design-system). Keep the completed copy with the project.

## What matters here

- [ ] Project, date and decision maker — ___
- [ ] Who will use it, what they need to do and how we’ll know it worked — ___
- [ ] Brief or source of requirements, including the version — ___
- [ ] What the project should look or feel like, and why — ___

## Which rules apply

Keep the lines that fit this work.

- [ ] Private project — What suits the audience? Which parts of the kit help them? ___
- [ ] Paid work — Record the client’s identity, design system and constraints. Which departures need separate approval, and from whom? ___
- [ ] University work — List every assessment requirement below. Include format, evidence and attribution rules from the brief. ___

| Requirement and source | Where to check it | Result or gap |
| --- | --- | --- |
| ___ | ___ | ___ |

### Record which decisions carry over

For a Brand standard, name the identity that adopted it. For an Experiment, record what the trial permits and who can approve production use.

Use the [decision scopes](../DESIGN.md#decision-scope). Repeat these prompts for each choice that could change the result. Where two sources differ, explain which one governs this surface and why. Keep unapproved alternatives separate from the implementation.

- [ ] Choice, affected surface and scope — ___
- [ ] Source and version — ___
- [ ] Decision maker and status — ___
- [ ] How to verify the choice — ___

## Apply the design system

Start with the project’s requirements and existing components. Check Jamie’s UI and UX examples for what works, what fails and why. Label proposals and record any differences.

- [ ] Design system and project sources checked, with versions or links — ___
- [ ] Shared components and tokens we can use as they are — ___
- [ ] Client or native equivalents, differences and reasons — ___
- [ ] Integrations, permissions and tests we can reuse — ___

| Check | Choice for this project | Evidence or change needed |
| --- | --- | --- |
| Type and hierarchy at the narrowest width | ___ | ___ |
| Icon set, grid, stroke, size and label | ___ | ___ |
| Colour roles, contrast and status without colour | ___ | ___ |
| Spacing inside a group and between groups | ___ | ___ |
| Flat surfaces, raised objects, field edges and focus | ___ | ___ |
| Control, input method and state | ___ | ___ |
| Motion, interruption and reduced motion | ___ | ___ |

- [ ] A detail that belongs to this subject, what it adds and what to leave behind — ___
- [ ] Direct way to complete the task without discovering the extra detail — ___

## Compare two directions

Use the same task, subject and wording. Change one thing at a time. For [new concepts for jscraik.com or brainwav.io](../DESIGN.md#comparing-new-concepts), run all three comparisons with Jamie. For other projects, compare only what the brief leaves open.

| Round | Direction A | Direction B |
| --- | --- | --- |
| Colour | Restrained still | Bold version of the same still |
| Ambient motion | Still in the selected colour treatment | Same subject moving gently on its own |
| Interactive motion | Same still and colour treatment | Same subject under the visitor’s control |

For each round, record the answers below. Ask the named decision maker which version to keep. If the brief leaves colour open, choose it first. Keep the chosen colours fixed for both motion rounds.

- [ ] Round, versions compared and decision — ___

| Question | Direction A | Direction B |
| --- | --- | --- |
| What does the reader notice first? | ___ | ___ |
| How do they complete the task? | ___ | ___ |
| Which detail belongs to this project? | ___ | ___ |
| What works, and what gets in the way? | ___ | ___ |

## Critique and cleanup

Run the [UI critique and cleanup](../DESIGN.md#ui-critique-and-cleanup) on the changed flow. Use the [worked examples](DIRECTION.md#what-to-keep-during-cleanup) to decide what earns its place. For review-only work, record the proposed correction and how to check it.

- [ ] Reader’s task and the distraction or obstacle observed — ___
- [ ] Smallest change and its effect on the task — ___
- [ ] Evidence, useful hint or distinctive detail kept, and why — ___
- [ ] Direct route without hover or optional interaction — ___
- [ ] Checks repeated below, affected shared controls and remaining gaps — ___

## Record each test

Copy the table for each combination of input, state and environment you need to check. Cover keyboard and touch, loading, empty results, errors, retry and success where relevant. Check a narrow screen, interrupted motion and reduced motion separately.

| Test | Record |
| --- | --- |
| Version or build and direction | ___ |
| Environment, device, OS and browser if relevant | ___ |
| Starting state, input and action | ___ |
| Expected result | ___ |
| Actual result and evidence | ___ |
| Status | Untested |
| Failure or remaining gap and next check | ___ |

For example, choose a second item before the first settles. Check which item stays selected and where focus and scroll position end up. Record the result, then repeat with reduced motion.

For an app, keep [browser preview, Simulator and physical device results](DIRECTION.md#from-preview-to-a-tested-app) separate. A recording suggests a test. Only record a pass for the build and environment you tried. Leave each untried check marked **Untested**.

## Record the decision

- [ ] Chosen direction, reason and supporting evidence — ___
- [ ] What we ruled out and why — ___
- [ ] Open questions, next check and who will do it — ___
- [ ] Approval status, name, date and scope — ___
