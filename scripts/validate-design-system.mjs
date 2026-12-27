import { contrastRatio, isHexColour } from "./lib/design-system-contrast.mjs";
import {
  requiredTokens,
  requiredCoverFields,
  requiredProvenanceLabels,
  legacyColorAliases,
  expectedFontFamilies,
  expectedSpacing,
  expectedIconSizes,
  requiredColorRoles,
} from "./lib/design-system-expectations.mjs";
import fs from "node:fs";
import path from "node:path";
import { homeProjects } from "../src/lib/home-opening.ts";
import { checkDesignSurfaces } from "./lib/design-system-surface-checks.mjs";

const repoRoot = process.cwd();

const read = (relativePath) => fs.readFileSync(path.join(repoRoot, relativePath), "utf8");

const checks = [];
const addCheck = (name, passed, detail) => {
  checks.push({ name, passed, detail });
};

let tokensCss,
  tokensJson,
  globalCss,
  brandGuide,
  readme,
  astroConfig,
  homepage;
try {
  tokensCss = read("src/styles/brand-tokens.css");
  tokensJson = JSON.parse(read("src/styles/brand-tokens.json"));
  globalCss = read("src/styles/global.css");
  brandGuide = read("BRAND_GUIDELINES.md");
  readme = read("README.md");
  astroConfig = read("astro.config.mjs");
  homepage = read("src/pages/index.astro");
} catch (error) {
  console.error(`Design system validation failed to read inputs: ${error.message}`);
  process.exit(1);
}

for (const [token, value] of Object.entries(requiredTokens)) {
  addCheck(
    `token ${token}`,
    tokensCss.includes(`${token}: ${value};`),
    `expected ${token}: ${value}; in src/styles/brand-tokens.css`
  );
}

addCheck(
  "token json names design system",
  tokensJson.system?.name === "brAInwav Design System" && tokensJson.system?.version === "1.1.0",
  "expected brand-tokens.json to name brAInwav Design System version 1.1.0"
);

addCheck(
  "token json declares canonical source",
  tokensJson.system?.canonical_source === "src/styles/brand-tokens.json",
  "expected brand-tokens.json to declare itself as the canonical machine-readable source"
);

addCheck(
  "token json defines the cross-product consumer contract",
  tokensJson.consumer_contract?.record_version === true &&
    tokensJson.consumer_contract?.record_source_commit === true &&
    tokensJson.consumer_contract?.forbidden_overrides?.includes("primitive palette") &&
    tokensJson.consumer_contract?.forbidden_overrides?.includes("icon grammar"),
  "expected consumers to record the version and source commit without forking primitives"
);

addCheck(
  "token json binds the accepted brand decision",
  tokensJson.system?.decision_contract === "jamie-brain-brand-system/v1" &&
    tokensJson.system?.decision_accepted === "2026-07-15",
  "expected the design system to bind jamie-brain-brand-system/v1 accepted on 2026-07-15"
);

addCheck(
  "positioning contract is canonical",
  tokensJson.positioning?.personal_role === "AI-native DevRel builder" &&
    tokensJson.positioning?.brand_promise === "Making AI-assisted developer work inspectable." &&
    tokensJson.positioning?.developer_benefit === "Help developers adopt emerging AI tools with confidence." &&
    tokensJson.positioning?.flagship_product === "SkillsProof",
  "expected the accepted role, promise, benefit, and flagship product"
);

addCheck(
  "canonical portfolio front door and technical depth boundary",
  astroConfig.includes('site: "https://jscraik.com"') &&
    tokensJson.positioning?.canonical_portfolio_url === "https://jscraik.com" &&
    tokensJson.positioning?.site_roles?.portfolio?.includes("Single public front door") &&
    tokensJson.positioning?.site_roles?.brAInwav?.includes("Jamie's identity and shared presentation system") &&
    tokensJson.positioning?.site_handoffs?.technical_depth?.includes("public ChatGPT Sites, GitBooks, GitHub repositories") &&
    tokensJson.positioning?.site_handoffs?.claim_boundary === "Evidence before claims; current source identity and freshness remain visible.",
  "expected jscraik.com to be the canonical front door with brAInwav identity and explicit technical-depth routing"
);

addCheck(
  "homepage shows Skills SDK as the first project",
  homepage.includes("<HomeOpening />") &&
    homepage.includes("visibleProjects(homeProjects, entries)") &&
    homepage.includes("<HomeProjects projects={projects} />") &&
    homeProjects[0].title === "Skills SDK" &&
    homeProjects[0].href === "/work/skills-sdk/",
  "expected the homepage opening to list Skills SDK first, linked to its case study"
);

addCheck(
  "identity naming and origin are explicit",
  tokensJson.identity?.written_name === "brAInwav" &&
    tokensJson.identity?.spoken_name === "brain-wave" &&
    tokensJson.identity?.technical_identifier === "brainwav" &&
    tokensJson.identity?.canonical_origin ===
      "brAInwav brings together the human perspective, AI tools, and technical wave I continue to explore and build with." &&
    tokensJson.identity?.origin_publication_status === "reviewed_public_safe" &&
    tokensJson.identity?.origin_parts?.brain === "The human perspective that shapes how Jamie works.",
  "expected the accepted written/spoken/technical names and reviewed-safe public origin"
);

addCheck(
  "wordmark and neuron boundaries are deterministic",
  tokensJson.identity?.wordmark?.family === "Geist" &&
    tokensJson.identity?.wordmark?.weight === "600" &&
    tokensJson.identity?.wordmark?.construction?.includes("same size and weight") &&
    tokensJson.identity?.neuron?.forbidden_uses?.includes("standard product-cover icon") &&
    tokensJson.identity?.neuron?.motion?.allowed?.join("|") ===
      "one optional branch reveal|one restrained signal pulse" &&
    tokensJson.identity?.neuron?.motion?.frequency === "infrequent" &&
    tokensJson.identity?.neuron?.motion?.reduced_motion === "complete static fallback" &&
    tokensJson.identity?.neuron?.motion?.static_surfaces?.join("|") === "product covers|proof objects" &&
    tokensJson.identity?.approved_lockups?.length === 4,
  "expected continuous Geist Semibold wordmark, four lockups, neuron product-mark exclusion, and static-safe motion contract"
);

addCheck(
  "product identity separates marks from interface icons",
  tokensJson.product_identity?.product_mark?.grid === "24px" &&
    tokensJson.product_identity?.product_mark?.monochrome_minimum === "16px" &&
    tokensJson.product_identity?.stock_icon_boundary?.includes("must not become a product logo") &&
    tokensJson.product_identity?.endorsement === "by brAInwav",
  "expected custom functional marks, a stock-icon boundary, and the exact endorsement"
);

addCheck(
  "product cover master and reflow are fixed",
  tokensJson.product_cover?.master?.width === 1600 &&
    tokensJson.product_cover?.master?.height === 900 &&
    tokensJson.product_cover?.master?.outer_margin === 64 &&
    tokensJson.product_cover?.master?.grid_columns === 12 &&
    tokensJson.product_cover?.master?.editorial_columns === 5 &&
    tokensJson.product_cover?.master?.technical_columns === 7 &&
    tokensJson.product_cover?.formats?.join("|") === "16:9|1.91:1|1:1|4:5" &&
    tokensJson.product_cover?.reflow_rule?.includes("not automatic crops"),
  "expected 1600x900, 5/7 two-zone grid, four formats, and deliberate portrait/square reflow"
);

addCheck(
  "product cover manifest and provenance are complete",
  tokensJson.product_cover?.required_manifest_fields?.join("|") === requiredCoverFields.join("|") &&
    tokensJson.product_cover?.optional_manifest_fields?.join("|") === "support" &&
    tokensJson.product_cover?.manifest_field_contracts?.support?.startsWith("Optional short explanation") &&
    tokensJson.product_cover?.manifest_field_contracts?.proof_source_identity?.includes("Exact source revision") &&
    tokensJson.product_cover?.manifest_field_contracts?.design_system_source_commit?.includes("Exact source commit") &&
    tokensJson.consumer_contract?.record_source_commit === true &&
    requiredProvenanceLabels.every((label) => tokensJson.product_cover?.provenance_labels?.includes(label)) &&
    tokensJson.product_cover?.invalid_inputs?.includes("missing proof source identity") &&
    tokensJson.product_cover?.invalid_inputs?.includes("missing design-system source commit") &&
    tokensJson.product_cover?.invalid_inputs?.includes("claim without proof") &&
    tokensJson.product_cover?.imagegen_boundary?.includes("must not generate final typography"),
  "expected exact required/optional manifest fields, proof/source-commit bindings, provenance labels, invalid-input rules, and the ImageGen boundary"
);

addCheck(
  "colour semantics match the accepted contract",
  tokensJson.color_rules?.includes("Blue represents current or verified technical evidence and navigation.") &&
    tokensJson.color_rules?.includes(
      "Orange represents AI in the brAInwav wordmark, inspection, attention, stale evidence, and required action."
    ) &&
    brandGuide.includes("Blue is the normal accent for current or verified technical evidence and navigation.") &&
    brandGuide.includes("inspection, attention, stale evidence, required action"),
  "expected blue=current/verified/technical evidence/navigation and orange=AI/inspection/attention/stale/required action"
);

addCheck(
  "evidence maturity and freshness lanes are separate",
  tokensJson.evidence?.maturity_levels?.map(({ id }) => id).join("|") ===
    "behavior_proven|usability_tested|adoption_evidenced" &&
    tokensJson.evidence?.ledger_fields?.join("|") ===
      "claim|evidence|scope|limitation|status|last_verified|reproduce" &&
    tokensJson.evidence?.mismatch_rule === "Source mismatch automatically makes evidence stale." &&
    tokensJson.evidence?.unknown_rule === "Unknown evidence defaults to unverified." &&
    tokensJson.evidence?.separate_lanes?.includes("developer confidence"),
  "expected three maturity levels, seven ledger fields, and explicit stale/unverified/confidence boundaries"
);

addCheck(
  "every AI-assisted case study has one role, CTA, and channel contract",
  tokensJson.case_study_contract?.applies_to === "every AI-assisted case study" &&
    tokensJson.case_study_contract?.role_boundary_placement === "near the start" &&
    tokensJson.case_study_contract?.role_boundary?.jamie?.includes("owns the claims") &&
    tokensJson.case_study_contract?.role_boundary?.codex?.includes("supports inspection and validation") &&
    tokensJson.case_study_contract?.primary_cta?.count === 1 &&
    tokensJson.case_study_contract?.primary_cta?.purpose === "evidence-seeking" &&
    tokensJson.case_study_contract?.channel_separation?.rule ===
      "Keep public technical feedback separate from private hiring or contact routes." &&
    brandGuide.includes("End every case study with one primary evidence-seeking call to action") &&
    brandGuide.includes("Keep public technical feedback separate from private hiring or contact routes."),
  "expected a cross-product Jamie/Codex boundary, one evidence-seeking CTA, and separate public-feedback/private-contact channels"
);

addCheck(
  "SkillsProof flagship proof contract is fixed",
  tokensJson.skillsbar_flagship?.hook === "When evidence goes stale." &&
    tokensJson.skillsbar_flagship?.core_sentence ===
      "A changed Skill candidate should not inherit proof that no longer belongs to it." &&
    tokensJson.skillsbar_flagship?.career_bridge?.includes("short closing bridge") &&
    tokensJson.skillsbar_flagship?.visual_proof_set?.join("|") ===
      "one static fallback|one short walkthrough|one stale-proof diagram|one implementation or test excerpt",
  "expected the accepted SkillsProof hook, core sentence, career bridge, and four-part proof set"
);

addCheck(
  "accessibility and stress-test acceptance are explicit",
  tokensJson.accessibility?.baseline === "WCAG 2.2 AA" &&
    tokensJson.accessibility?.forbidden?.includes("hover-only evidence") &&
    tokensJson.stress_test?.fixtures?.includes("short and long support copy") &&
    tokensJson.stress_test?.fixtures?.includes("light and dark proof") &&
    tokensJson.stress_test?.fixtures?.includes("technical overflow") &&
    tokensJson.stress_test?.fixtures?.includes(
      "reduced motion, no JavaScript, slow images, and complete static fallback"
    ) &&
    tokensJson.stress_test?.fixtures?.includes("rSearch and wSearch manifests") &&
    tokensJson.stress_test?.failure_classes?.join("|") ===
      "template_defect|invalid_input|unsupported|intentional_constraint" &&
    tokensJson.stress_test?.acceptance?.includes("independent QA") &&
    tokensJson.stress_test?.acceptance?.includes("Jamie taste approval"),
  "expected WCAG baseline, full cross-product fixtures, misuse fixtures, failure classes, independent QA, and Jamie approval"
);

const expectedCssJsonPairs = {
  "--bds-color-blue-glow": tokensJson.colors?.blue_glow,
  "--bds-color-orange-glow": tokensJson.colors?.orange_glow,
  "--bds-shadow-soft": tokensJson.shadow?.soft,
  "--bds-shadow-editorial": tokensJson.shadow?.editorial,
  "--bds-motion-fast": tokensJson.motion?.fast,
  "--bds-motion-normal": tokensJson.motion?.normal,
  "--bds-motion-slow": tokensJson.motion?.slow,
  "--bds-ease-out": tokensJson.motion?.ease_out,
  "--bds-icon-linecap": tokensJson.iconography?.linecap,
  "--bds-icon-linejoin": tokensJson.iconography?.linejoin
};

for (const [token, value] of Object.entries(expectedCssJsonPairs)) {
  addCheck(
    "token json coverage " + token,
    typeof value === "string" && tokensCss.includes(token + ": " + value + ";"),
    "expected " + token + " in brand-tokens.css to match brand-tokens.json value " + value
  );
}

for (const token of legacyColorAliases) {
  addCheck(
    "legacy alias removed " + token,
    !tokensCss.includes(token + ":"),
    "did not expect stale token alias " + token + " in brand-tokens.css"
  );
}

for (const [role, family] of Object.entries(expectedFontFamilies)) {
  addCheck(
    "token json typography family " + role,
    tokensJson.typography?.families?.[role] === family,
    "expected typography.families." + role + " to be " + family
  );
}

for (const role of ["display_xl", "display_lg", "heading_1", "heading_2", "heading_3", "body_lg", "body_md", "body_sm", "meta", "code"]) {
  const value = tokensJson.typography?.roles?.[role];
  addCheck(
    "token json typography role " + role,
    value && ["family", "size", "line_height", "weight", "letter_spacing"].every((key) => key in value),
    "expected typography.roles." + role + " to define family, size, line_height, weight, and letter_spacing"
  );
}

addCheck(
  "font licences are portable",
  tokensJson.typography?.licenses?.newsreader?.spdx === "OFL-1.1" &&
    tokensJson.typography?.licenses?.geist?.spdx === "OFL-1.1",
  "expected Newsreader and Geist to declare OFL-1.1 licence metadata"
);

addCheck(
  "spacing uses a 4px base unit",
  tokensJson.spacing?.base_unit === "4px",
  "expected spacing.base_unit to be 4px"
);

for (const [step, value] of Object.entries(expectedSpacing)) {
  addCheck(
    "token json spacing primitive " + step,
    tokensJson.spacing?.primitives?.[step] === value,
    "expected spacing.primitives." + step + " to be " + value
  );
}

for (const role of ["icon_text_gap", "control_gap", "content_gap", "cluster_gap", "card_padding", "section_gap", "page_gutter", "section_padding", "hero_padding"]) {
  addCheck(
    "token json spacing role " + role,
    typeof tokensJson.spacing?.roles?.[role] === "string",
    "expected spacing.roles." + role + " to be defined"
  );
}

for (const [size, value] of Object.entries(expectedIconSizes)) {
  addCheck(
    "token json icon size " + size,
    tokensJson.iconography?.sizes?.[size] === value,
    "expected iconography.sizes." + size + " to be " + value
  );
}

addCheck(
  "iconography uses the approved outline grammar",
  tokensJson.iconography?.grid === "24px" &&
    tokensJson.iconography?.style === "outline" &&
    tokensJson.iconography?.fill === "none" &&
    tokensJson.iconography?.stroke?.small === "1.5" &&
    tokensJson.iconography?.stroke?.default === "1.75" &&
    tokensJson.iconography?.stroke?.large === "2",
  "expected a 24px outline grid with no fill and 1.5/1.75/2 stroke tiers"
);

for (const [pathName, expected] of Object.entries(requiredColorRoles)) {
  const [group, role] = pathName.split(".");
  addCheck(
    "token json color role " + pathName,
    tokensJson.color_roles?.[group]?.[role] === expected,
    "expected color_roles." + pathName + " to reference colors." + expected
  );
}

for (const [foregroundKey, backgroundKey] of [
  ["portfolio_text", "portfolio_bg"],
  ["portfolio_muted", "portfolio_bg"],
  ["blue_ink", "portfolio_bg"],
  ["orange_ink", "portfolio_bg"],
  ["success_ink", "portfolio_bg"],
  ["warning_ink", "portfolio_bg"],
  ["error_ink", "portfolio_bg"],
  ["brainwav_text", "brainwav_bg"],
  ["brainwav_muted", "brainwav_bg"],
  ["blue", "brainwav_bg"],
  ["orange", "brainwav_bg"]
]) {
  const foreground = tokensJson.colors?.[foregroundKey];
  const background = tokensJson.colors?.[backgroundKey];
  const hasColours = isHexColour(foreground) && isHexColour(background);
  const ratio = hasColours ? contrastRatio(foreground, background) : 0;
  addCheck(
    "colour contrast " + foregroundKey + " on " + backgroundKey,
    hasColours && ratio >= 4.5,
    "expected " + foregroundKey + " on " + backgroundKey + " to be defined and meet 4.5:1; actual " + ratio.toFixed(2) + ":1"
  );
}

checkDesignSurfaces({ tokensJson, brandGuide, readme, globalCss }, addCheck);

const pageFiles = fs
  .readdirSync(path.join(repoRoot, "src/pages"), { recursive: true })
  .filter((file) => file.endsWith(".astro"))
  .map((file) => path.join("src/pages", file));

// The case study route only picks a component, so check those components instead.
const caseStudyFiles = fs.readdirSync(path.join(repoRoot, "src/components/work")).map((file) => path.join("src/components/work", file));
const layoutFiles = [...pageFiles.filter((file) => !file.endsWith("[slug].astro")), ...caseStudyFiles];

for (const file of layoutFiles) {
  addCheck(
    `${file} uses BaseLayout`,
    read(file).includes("<BaseLayout"),
    "expected every page to render inside BaseLayout so global design-system CSS applies"
  );
}

const failed = checks.filter((check) => !check.passed);

if (failed.length > 0) {
  console.error("Design system validation failed:");
  for (const failure of failed) {
    console.error(`- ${failure.name}: ${failure.detail}`);
  }
  process.exit(1);
}

console.log(`Design system validation passed: ${checks.length} checks.`);
