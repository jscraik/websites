# Changelog

All notable changes to this project will be documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Bootstrap release/changelog pipeline scaffolding via `harness init`.
- Add publication-aware portfolio surfaces with SkillsBar as the first featured proof, clearer case-study evidence boundaries, and a keyboard skip link.
- Add a SkillsBar case study, candidate-bound evidence article, draft-aware blog entries, and a published-only RSS feed.
- Add development-only Lapse inspection and a shared FLIP motion helper for the navigation and case-study actions.

### Removed

- Remove the Contact page. Its address redirects to About, which has the email button.
- Remove the blog, both articles, the RSS feed and the parts only they used.
- Remove the Proof Log project. Its address redirects to Work. The project carousel, the shared dark case study template and the styles only they used are gone too.

### Changed

- The JavaScript check now ignores `JS_BUDGET_GZIP_BYTES`. Remove it from local scripts. Fixed gzip limits of 150,000 bytes for initial code and 175,000 bytes for optional code replace the 30,000-byte total. This keeps on-demand 3D code out of the initial allowance. Run `npm run test:ci` to check both limits.

- Explore four projects on the portfolio, try the optional keyboard and use the three shortcut keys on the missing page. The existing links still work.

- Give each case study one main button, move the not-found page to the light design and make the hobby pictures on About smaller.
- Cut the fonts most pages download from 356 KB to 72 KB, matched the stand-in fonts so less text moves while a page loads, and gave headings a little more line spacing.
- Match keyboard focus outlines on the light pages to the brand blue, and give selected text and the skip link clearer colours.
- Make every link on the light pages respond when pressed, with a gentler version for people who ask for less motion.
- Keep the home page cube stopped once someone stops it, until they press its button again, even if their motion setting changes.
- Replace vague phrases on the home, About and Skills SDK pages, and name both AI coding tools on About.
- Name each case study’s real fault in its heading, and tell the Army story once in the home page opening instead of in a separate list.
- Give shared links a wide picture with Jamie’s headline, bring the home page’s search text up to date and add an iPhone home screen icon.
- Line up the before and after panels in the case studies.
- Keep the light pages’ text clear of the notch when a phone is turned sideways.
- Keep the light pages inside a phone screen when someone doubles their text size.
- Shrink the SkillsProof picture without changing a pixel, and let browsers keep fonts and style files for a year.
- Keep the light pages’ menu in exactly the same place on every page.
- Give the SkillsProof app picture a soft shadow and corners that match its own.
- Move the home page, Work, About and the Skills SDK, SkillsProof and CLI Tools case studies to the light design, in plain words.
- Make article pullquote sharing actionable, clarify homepage entry motion, and promote SkillsBar as the first portfolio route.
- Simplify the public Blog, Proof, brAInwav, and mobile featured-work presentation while preserving the Jose-derived layout system.
- Centralize the shared header, navigation, and footer surfaces so the portfolio routes use one neutral paper canvas and consistent shell gradients.
- Refine the career direction toward customer-facing AI workflow delivery and developer experience while keeping the AI-native DevRel article as historical context.
- Bind the home gradient to one full-width body-owned surface and move existing nav/button backgrounds with native FLIP motion, including reduced-motion handling.
