const REQUIRED_SECTIONS = [
  "## Summary",
  "## Release boundary",
  "## Behavior proof",
  "## Change details",
  "## Checklist",
  "## Validation",
  "## Review and closeout",
];

const REQUIRED_FIELDS = new Map([
  ["## Summary", ["Problem", "Change", "Why this approach", "Intended outcome", "Out of scope", "Reviewer focus", "Risk and rollback"]],
  ["## Release boundary", ["Release mode", "Completion condition", "Deferred work", "Stronger-proof condition"]],
  ["## Behavior proof", ["Before", "After", "Environment or operator path", "Verification steps", "Evidence after fix", "Untested paths and limitations"]],
  ["## Change details", ["Plan IDs", "Linear reference", "Linked issue relationship", "Completed work", "Affected surfaces", "Documentation impact", "SemVer impact", "Acceptance trace", "Runtime impact", "Deferred work", "Validation evidence", "Review artifacts", "Pattern scope inventory", "Meta-behavior proof", "Repeated-error research", "Durable evidence map", "Learning / reinforcement"]],
  ["## Validation", ["Regression coverage", "Untested or blocked paths"]],
  ["## Review and closeout", ["CodeRabbit", "Independent reviewer evidence", "Codex", "CodeRabbit Semgrep", "User-facing impact", "Remaining findings or waivers", "Current blockers"]],
]);

const RETIRED_SECTIONS = [
  "## What Problem This Solves",
  "## Release Boundary",
  "## Why This Change Was Made",
  "## Work performed",
  "## Testing",
  "## Review artifacts",
  "## Notes",
];

const STANDALONE_REMEDIATION_POLICY =
  /standalone review-remediation PRs may use\s+`jscraik\/<short-description>`\s+when the body records a concrete Linear `n\/a` reason/i;
const PLACEHOLDER_VALUE_PATTERNS = [
  /^(?:n\.a\.|n\/a)\s+because\s+reason[.!]?$/i,
];
const CONDITIONALLY_ADMITTED_FIELDS = new Set([
  "Validation evidence",
  "Review artifacts",
  "Pattern scope inventory",
  "Meta-behavior proof",
  "Repeated-error research",
  "Durable evidence map",
]);

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function stripHtmlComments(content) {
  return content.replace(/<!--[\s\S]*?-->/g, "");
}

function stripFencedCodeBlocks(content) {
  let fence = null;
  return content
    .split("\n")
    .map((line) => {
      if (fence === null) {
        const opening = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
        if (opening === null) return line;
        if (opening[1][0] === "`" && opening[2].includes("`")) return line;
        fence = { marker: opening[1][0], length: opening[1].length };
        return "";
      }

      const closing = line.match(/^ {0,3}(`+|~+)[ \t]*$/);
      if (closing !== null && closing[1][0] === fence.marker && closing[1].length >= fence.length) fence = null;
      return "";
    })
    .join("\n");
}

function normalizedPlaceholder(value) {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}

function sectionBody(visibleContent, heading) {
  const headingPattern = new RegExp(`^ {0,3}${escapeRegExp(heading)}[ \\t]*$`, "im");
  const match = headingPattern.exec(visibleContent);
  if (!match) return null;
  const start = match.index + match[0].length;
  const nextHeading = visibleContent.slice(start).search(/^ {0,3}##? /m);
  return visibleContent.slice(start, nextHeading < 0 ? visibleContent.length : start + nextHeading);
}

function hasField(section, label) {
  return new RegExp(`^- ${escapeRegExp(label)}:`, "m").test(section);
}

function fieldValue(section, label) {
  return fieldValues(section, label)[0] ?? null;
}

function fieldValues(section, label) {
  return [...section.matchAll(new RegExp(`^- ${escapeRegExp(label)}:[ \\t]*(.*)$`, "gm"))].map((match) => match[1].trim());
}

function collectRequiredSectionErrors(content, surface) {
  const errors = [];
  const visibleContent = stripFencedCodeBlocks(stripHtmlComments(content));
  const positions = REQUIRED_SECTIONS.map((section) =>
    visibleContent.search(new RegExp(`^ {0,3}${escapeRegExp(section)}[ \\t]*$`, "im")),
  );

  if (positions.every((position) => position >= 0)) {
    for (let index = 1; index < positions.length; index += 1) {
      if (positions[index] <= positions[index - 1]) {
        errors.push(`${surface} required sections must remain in the declared order.`);
        break;
      }
    }
  }

  for (const section of REQUIRED_SECTIONS) {
    const body = sectionBody(visibleContent, section);
    if (body === null) {
      errors.push(`${surface} is missing required section: ${section}`);
      continue;
    }
    for (const field of REQUIRED_FIELDS.get(section) ?? []) {
      if (!hasField(body, field)) errors.push(`${surface} section ${section} is missing field: ${field}`);
    }
  }

  return errors;
}

/** Return actionable contract violations for the repository PR template. */
export function collectPrTemplateContractErrors(content) {
  const errors = [];
  const visibleContent = stripHtmlComments(content);
  if (!visibleContent.startsWith("# Pull request")) errors.push("PR template must start with '# Pull request'.");
  if (!/Write for maintainers\./.test(visibleContent)) errors.push("PR template must address maintainers.");
  if (!/Use `n\.a\.` with a reason/.test(visibleContent)) errors.push("PR template must define the n.a. reason convention.");

  errors.push(...collectRequiredSectionErrors(content, "PR template"));
  checkTemplatePolicy(visibleContent, errors);
  checkTemplateChecklist(visibleContent, errors);
  checkTemplateEvidence(visibleContent, errors);
  return errors;
}

function checkTemplatePolicy(visibleContent, errors) {
  for (const section of RETIRED_SECTIONS) {
    if (new RegExp(`^${escapeRegExp(section)}[ \\t]*$`, "m").test(visibleContent)) {
      errors.push(`PR template must not retain retired section: ${section}`);
    }
  }
  checkBranchPolicy(visibleContent, errors);
}

function checkBranchPolicy(visibleContent, errors) {
  if (!/`jscraik\/<linear-key>-<short-description>`/.test(visibleContent)) {
    errors.push("PR template must use the Linear-linked branch policy.");
  }
  if (!STANDALONE_REMEDIATION_POLICY.test(visibleContent)) {
    errors.push("PR template must document the standalone remediation branch exception.");
  }
  if (/jscraik\/feature\/\*/.test(visibleContent)) {
    errors.push("PR template must not retain the retired agent branch prefix.");
  }
}

function checkTemplateChecklist(visibleContent, errors) {
  const checklist = sectionBody(visibleContent, "## Checklist") ?? "";
  for (const marker of ["**(Pending)** CodeRabbit", "**(Pending)** An independent reviewer", "**(Pending)** Codex"]) {
    if (!checklist.includes(marker)) errors.push(`PR template checklist is missing status marker: ${marker}`);
  }
  if (!/I ran the required validation for the changed surfaces/.test(checklist)) {
    errors.push("PR template checklist must require recorded validation outcomes.");
  }
  if (!/Merge is blocked until all required checks pass\./.test(checklist)) {
    errors.push("PR template checklist must keep merge blocked until required checks pass.");
  }
}

function checkTemplateEvidence(visibleContent, errors) {
  const validation = sectionBody(visibleContent, "## Validation") ?? "";
  if (!/- Command: `bash scripts\/validate-codestyle\.sh` -> pass/.test(validation)) {
    errors.push("PR template validation guidance must show codestyle command evidence.");
  }
  if (!/- Command: `npm run check` -> blocked \(reason\)/.test(validation)) {
    errors.push("PR template validation guidance must show blocked command evidence with a reason.");
  }
  if (!/\| Artifact \| Durable reference \| Schema \/ version \| Producer command \| Digest \| Replay command \| Authority \|/.test(visibleContent)) {
    errors.push("PR template must retain the durable evidence map columns.");
  }
}

/** Return actionable contract violations for a completed PR body. */
export function collectPrBodyContractErrors(content, template) {
  const errors = collectRequiredSectionErrors(content, "PR body");
  const visibleContent = stripHtmlComments(content);
  const visibleTemplate = stripHtmlComments(template);
  const structuralContent = stripFencedCodeBlocks(visibleContent);

  if (!visibleContent.startsWith("# Pull request")) errors.push("PR body must start with '# Pull request'.");

  const headings = [...structuralContent.matchAll(/^ {0,3}(## .+)$/gm)].map((match) => match[1]);
  if (headings.length !== REQUIRED_SECTIONS.length || headings.some((heading, index) => heading !== REQUIRED_SECTIONS[index])) {
    errors.push("PR body must use exactly the repository template sections in the declared order.");
  }
  checkFields(structuralContent, visibleTemplate, errors);
  checkChecklist(structuralContent, visibleTemplate, errors);
  checkCommands(structuralContent, template, errors);
  return errors;
}

function checkFields(structuralContent, visibleTemplate, errors) {
  for (const [section, fields] of REQUIRED_FIELDS) {
    const body = sectionBody(structuralContent, section);
    const templateBody = sectionBody(visibleTemplate, section);
    if (body === null) continue;
    for (const field of fields) {
      checkField(body, templateBody, field, section, errors);
    }
  }
}

function checkField(body, templateBody, field, section, errors) {
  const values = fieldValues(body, field);
  if (values.length !== 1) {
    errors.push(`PR body field ${section} / ${field} must appear exactly once.`);
    return;
  }
  const [value] = values;
  const templateValue = templateBody === null ? null : fieldValue(templateBody, field);
  checkReason(value, section, field, errors);
  checkPlaceholder(value, templateValue, section, field, errors);
}

function checkReason(value, section, field, errors) {
  if (value === "" && !CONDITIONALLY_ADMITTED_FIELDS.has(field)) {
    errors.push(`PR body field ${section} / ${field} must not be empty.`);
  }
  const notApplicable = value.match(/^(?:n\.a\.|n\/a)(?:\s+because(?:\s+(.*))?)?$/i);
  if (notApplicable !== null && (notApplicable[1] === undefined || !/[A-Za-z0-9]/.test(notApplicable[1]))) {
    errors.push(`PR body field ${section} / ${field} must give a concrete reason after n.a.`);
  }
}

function checkPlaceholder(value, templateValue, section, field, errors) {
  if (value !== null && PLACEHOLDER_VALUE_PATTERNS.some((pattern) => pattern.test(value))) {
    errors.push(`PR body field ${section} / ${field} must replace the template placeholder.`);
  }
  if (
    value !== null &&
    templateValue !== null &&
    templateValue !== "" &&
    normalizedPlaceholder(value) === normalizedPlaceholder(templateValue)
  ) {
    errors.push(`PR body field ${section} / ${field} must replace the template placeholder.`);
  }
}

function checkChecklist(structuralContent, visibleTemplate, errors) {
  const checklistItems = (value) =>
    (sectionBody(value, "## Checklist") ?? "")
      .split("\n")
      .filter((line) => /^- \[[ xX]\] /.test(line))
      .map((line) => line.replace(/^- \[[ xX]\] /, ""));
  if (
    JSON.stringify(checklistItems(structuralContent)) !==
    JSON.stringify(checklistItems(stripFencedCodeBlocks(visibleTemplate)))
  ) {
    errors.push("PR body checklist items must exactly match the repository template.");
  }
}

function checkCommands(structuralContent, template, errors) {
  const validation = sectionBody(structuralContent, "## Validation") ?? "";
  const templateCommandExamples = new Set(template.match(/^- Command: `[^`]+` -> [^\n]+$/gm) ?? []);
  const commandEvidence = validation
    .split("\n")
    .filter((line) => /^- Command: /.test(line) && !templateCommandExamples.has(line));
  if (!commandEvidence.some(hasOutcome)) {
    errors.push("PR body validation must include an exact command with a pass, fail, or blocked outcome.");
  }
}

function hasOutcome(line) {
  const completed = line.match(/^- Command: `([^`]*)` -> (?:pass|fail)(?: \([^\n]+\))?$/);
  if (completed !== null) return completed[1].trim() !== "";
  const blocked = line.match(/^- Command: `([^`]*)` -> blocked \(([^\n]*)\)$/);
  return (
    blocked !== null &&
    blocked[1].trim() !== "" &&
    blocked[2].trim() !== "" &&
    !/^reason$/i.test(blocked[2].trim())
  );
}

export { REQUIRED_FIELDS, REQUIRED_SECTIONS };
