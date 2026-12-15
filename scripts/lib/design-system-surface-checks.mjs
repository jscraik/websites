import { forbiddenGlobalSnippets, requiredBlogSnippets, requiredGlobalSnippets } from "./design-system-expectations.mjs";
import { hasDensityAwareBlogDividers } from "./surface-hairline-contract.mjs";

const brandIdentitySnippets = [
  "version 1.1.0",
  "AI-native DevRel builder",
  "Making AI-assisted developer work inspectable.",
  "Help developers adopt emerging AI tools with confidence.",
  "brAInwav brings together three parts of my story",
  "one continuous `brAInwav` in Geist Semibold",
  "1600 × 900",
  "LIVE PRODUCT CAPTURE",
  "CONCEPT MOCKUP · NOT RUNTIME EVIDENCE",
  "`proof_source_identity`",
  "`design_system_source_commit`",
  "`support` is optional",
  "missing design-system source commit",
  "behavior_proven",
  "When evidence goes stale.",
];

const brandEvidenceSnippets = [
  "Every step. Every fault. One glance.",
  "A changed Skill candidate should not inherit proof that no longer belongs to it.",
  "WCAG 2.2 AA",
  "template_defect",
  "Newsreader + Geist + Geist Mono",
  "#2DA8FF",
  "#005F99",
  "#FF7A00",
  "#8F3A00",
  "4px base unit",
  "24px reference grid",
  "The neuron is a brand motif, not a UI icon"
];

const readmeSnippets = [
  "single public portfolio front door",
  "Version 1.1.0 of the brAInwav Design System",
  "Making AI-assisted developer work inspectable.",
  "The SkillsProof vertical slice is the first implementation target",
  "not proved by the contract alone"
];

function checkBrandGuide(brandGuide, flagship, addCheck) {
  for (const snippet of [...brandIdentitySnippets, "flagship " + flagship, ...brandEvidenceSnippets]) {
    addCheck(
      "brand guide documents " + snippet,
      brandGuide.includes(snippet),
      "expected BRAND_GUIDELINES.md to document " + snippet
    );
  }
  checkStaleBrandGuide(brandGuide, addCheck);
}

function checkStaleBrandGuide(brandGuide, addCheck) {
  for (const staleSnippet of ["SkillsBar", "#d8d9d2", "#2f80ff", "#ff7a1a", "#263129", "#172219", '"Iowan Old Style", "Palatino Linotype"']) {
    addCheck(
      "brand guide removes stale value " + staleSnippet,
      !brandGuide.includes(staleSnippet),
      "did not expect BRAND_GUIDELINES.md to retain stale value " + staleSnippet
    );
  }
}

function checkReadme(readme, addCheck) {
  for (const snippet of readmeSnippets) {
    addCheck(
      "README documents " + snippet,
      readme.includes(snippet),
      "expected README.md to document " + snippet
    );
  }
}

function checkRequiredGlobalCss(globalCss, addCheck) {
  addCheck(
    "global imports token layer",
    globalCss.startsWith('@import "./brand-tokens.css";'),
    "expected global.css to import brand-tokens.css first"
  );
  for (const snippet of requiredGlobalSnippets) {
    addCheck(
      `global snippet ${snippet.slice(0, 40)}`,
      globalCss.includes(snippet),
      `expected global.css to contain ${snippet}`
    );
  }
}

function checkForbiddenGlobalCss(globalCss, addCheck) {
  for (const snippet of forbiddenGlobalSnippets) {
    addCheck(
      `forbidden snippet ${snippet}`,
      !globalCss.includes(snippet),
      `did not expect global.css to contain ${snippet}`
    );
  }
}

function checkBlogCss(globalCss, blogPage, addCheck) {
  for (const snippet of requiredBlogSnippets) {
    addCheck(
      `blog snippet ${snippet.slice(0, 40)}`,
      blogPage.includes(snippet),
      `expected blog page scoped styles to contain ${snippet}`
    );
  }
  addCheck(
    "Blog dividers use a density-aware shared hairline",
    hasDensityAwareBlogDividers(globalCss, blogPage),
    "expected --border-hairline to resolve to 1px normally and 0.5px at 2dppx, with Blog dividers using it"
  );
}

export function checkDesignSurfaces({ tokensJson, brandGuide, readme, globalCss, blogPage }, addCheck) {
  checkBrandGuide(brandGuide, tokensJson.positioning.flagship_product, addCheck);
  checkReadme(readme, addCheck);
  checkRequiredGlobalCss(globalCss, addCheck);
  checkForbiddenGlobalCss(globalCss, addCheck);
  checkBlogCss(globalCss, blogPage, addCheck);
}
