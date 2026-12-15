export const structuredSurfaceCaptures = new Set([
  "blog-top",
  "about-top",
  "about-fun-facts",
  "about-skills",
  "about-work-history",
  "about-on-web",
]);

export function assertTopbarParity(pairName, reference, candidate) {
  const failures = [];
  const checkDelta = deltaChecker(failures);
  checkDelta("nav.x", candidate.nav.x, reference.nav.x, 2);
  checkDelta("nav.y", candidate.nav.y, reference.nav.y, 2);
  checkDelta("nav.width", candidate.nav.width, reference.nav.width, 2);
  checkDelta("nav.height", candidate.nav.height, reference.nav.height, 2);
  checkDelta("nav.paddingLeft", candidate.navPaddingLeft, reference.navPaddingLeft, 3);
  checkDelta("nav.paddingRight", candidate.navPaddingRight, reference.navPaddingRight, 3);

  for (const [index, referenceItem] of reference.items.entries()) {
    const candidateItem = candidate.items[index];
    if (!candidateItem) {
      failures.push("item[" + index + "]: missing candidate item");
      continue;
    }
    const label = "item[" + index + ":" + (referenceItem.text || referenceItem.aria || "icon") + "]";
    checkDelta(label + ".x", candidateItem.rect.x, referenceItem.rect.x, 4);
    checkDelta(label + ".y", candidateItem.rect.y, referenceItem.rect.y, 4);
    checkDelta(label + ".width", candidateItem.rect.width, referenceItem.rect.width, 4);
    checkDelta(label + ".height", candidateItem.rect.height, referenceItem.rect.height, 4);
    checkDelta(label + ".fontSize", candidateItem.fontSize, referenceItem.fontSize, 0.75);
    checkDelta(label + ".fontWeight", candidateItem.fontWeight, referenceItem.fontWeight, 125);
    checkDelta(label + ".letterSpacing", candidateItem.letterSpacing, referenceItem.letterSpacing, 0.25);
  }

  throwIfFailures("Topbar parity gate failed for " + pairName + ":", failures);
}

export function assertSurfaceParity(pairName, captureName, viewportName, reference, candidate, runner = "cdp") {
  const failures = [];
  const checkDelta = deltaChecker(failures);
  const requireRect = (label, referenceRect, candidateRect) => {
    if (!referenceRect) failures.push(label + ": missing reference measurement");
    if (!candidateRect) failures.push(label + ": missing candidate measurement");
    return Boolean(referenceRect && candidateRect);
  };
  const context = { captureName, viewportName, reference, candidate, requireRect, checkDelta, failures, runner };
  if (captureName === "blog-top") checkBlog(context);
  if (captureName === "about-top") checkAbout(context);
  if (captureName === "about-fun-facts") checkFacts(context);
  if (["about-skills", "about-work-history", "about-on-web"].includes(captureName)) checkSection(context);
  if (structuredSurfaceCaptures.has(captureName)) {
    for (const [index, expected] of reference.sampleColor.entries()) {
      checkDelta("sampleColor[" + index + "]", candidate.sampleColor[index], expected, 16);
    }
  }

  throwIfFailures("Surface parity gate failed for " + pairName + ":", failures);
}

function checkBlog(context) {
  const { viewportName, requireRect, checkDelta, reference, candidate } = context;
  if (requireRect("lead article heading", reference.lead, candidate.lead)) {
    checkDelta("lead.x", candidate.lead.x, reference.lead.x, viewportName === "mobile" ? 36 : 56);
    checkDelta("lead.y", candidate.lead.y, reference.lead.y, 96);
    checkDelta("lead.width", candidate.lead.width, reference.lead.width, 90);
    checkDelta("lead.fontSize", candidate.lead.fontSize, reference.lead.fontSize, 5);
    if (context.runner === "playwright") {
      checkDelta("lead.fontWeight", candidate.lead.fontWeight, reference.lead.fontWeight, 175);
    } else if (viewportName === "mobile") {
      checkDelta("lead.fontWeight", candidate.lead.fontWeight, reference.lead.fontWeight, 50);
    }
  }
  if (context.runner === "cdp" && viewportName === "mobile") checkMobileBlog(context);
}

function checkMobileBlog({ requireRect, checkDelta, reference, candidate, failures }) {
  if (requireRect("blog heading", reference.h1, candidate.h1)) {
    checkDelta("heading.x", candidate.h1.x, reference.h1.x, 12);
    checkDelta("heading.y", candidate.h1.y, reference.h1.y, 12);
    checkDelta("heading.width", candidate.h1.width, reference.h1.width, 12);
    checkDelta("heading.height", candidate.h1.height, reference.h1.height, 8);
  }
  checkDrafts(reference, candidate, checkDelta, failures);
  if (requireRect("blog author image", reference.authorImage, candidate.authorImage)) {
    checkDelta("authorImage.aspectRatio", candidate.authorImage.aspectRatio, reference.authorImage.aspectRatio, 0.05);
  }
}

function checkDrafts(reference, candidate, checkDelta, failures) {
  if (reference.draftRows.length < 3) failures.push("draft rows: expected at least three reference rows");
  if (candidate.draftRows.length < 3) failures.push("draft rows: expected at least three candidate rows");
  if (reference.draftRows.length >= 3 && candidate.draftRows.length >= 3) {
    for (const index of [0, 1, 2]) {
      checkDelta("draft[" + index + "].x", candidate.draftRows[index].x, reference.draftRows[index].x, 12);
      checkDelta("draft[" + index + "].width", candidate.draftRows[index].width, reference.draftRows[index].width, 16);
      checkDelta("draft[" + index + "].height", candidate.draftRows[index].height, reference.draftRows[index].height, 8);
      checkDelta("draft[" + index + "].y", candidate.draftRows[index].y, reference.draftRows[index].y, 18);
    }
  }
}

function checkAbout(context) {
  const { requireRect, checkDelta, reference, candidate, viewportName } = context;
  if (requireRect("about heading", reference.h1, candidate.h1)) {
    checkDelta("heading.x", candidate.h1.x, reference.h1.x, viewportName === "mobile" ? 12 : 72);
    checkDelta("heading.y", candidate.h1.y, reference.h1.y, viewportName === "mobile" ? 12 : 72);
    checkDelta("heading.width", candidate.h1.width, reference.h1.width, viewportName === "mobile" ? 12 : 72);
    checkDelta("heading.height", candidate.h1.height, reference.h1.height, viewportName === "mobile" ? 8 : 24);
  }
  if (requireRect("about copy", reference.copy, candidate.copy)) {
    checkDelta("copy.x", candidate.copy.x, reference.copy.x, viewportName === "mobile" ? 12 : 72);
    checkDelta("copy.y", candidate.copy.y, reference.copy.y, viewportName === "mobile" ? 12 : 72);
    checkDelta("copy.width", candidate.copy.width, reference.copy.width, viewportName === "mobile" ? 12 : 72);
  }
  checkSidebar(context);
}

function checkSidebar({ requireRect, checkDelta, reference, candidate, viewportName }) {
  if (requireRect("about sidebar", reference.aside, candidate.aside)) {
    checkDelta("aside.x", candidate.aside.x, reference.aside.x, viewportName === "mobile" ? 56 : 72);
    checkDelta("aside.width", candidate.aside.width, reference.aside.width, viewportName === "mobile" ? 72 : 40);
  }
  if (requireRect("about portrait", reference.portrait, candidate.portrait)) {
    checkDelta("portrait.x", candidate.portrait.x, reference.portrait.x, viewportName === "mobile" ? 56 : 72);
    checkDelta("portrait.width", candidate.portrait.width, reference.portrait.width, viewportName === "mobile" ? 72 : 40);
    checkDelta("portrait.height", candidate.portrait.height, reference.portrait.height, viewportName === "mobile" ? 90 : 58);
  }
}

function checkFacts(context) {
  const { requireRect, checkDelta, reference, candidate, viewportName, failures } = context;
  if (requireRect("fun facts heading", reference.h1, candidate.h1)) {
    checkDelta("heading.height", candidate.h1.height, reference.h1.height, viewportName === "mobile" ? 42 : 24);
    checkDelta("heading.width", candidate.h1.width, reference.h1.width, viewportName === "mobile" ? 90 : 70);
  }
  if (context.runner === "playwright" && requireRect("scrolled nav", reference.nav, candidate.nav)) {
    checkDelta("nav.y", candidate.nav.y, reference.nav.y, 96);
  }
  if (reference.cards.length < 2) failures.push("fun facts: expected at least two reference media cards");
  if (candidate.cards.length < 2) failures.push("fun facts: expected at least two candidate media cards");
  if (reference.identityRegions.length < 2) failures.push("fun facts: expected at least two reference identity regions");
  if (candidate.identityRegions.length < 2) failures.push("fun facts: expected at least two candidate identity regions");
  checkCards(context);
  checkRegions(context);
}

function checkCards({ reference, candidate, viewportName, checkDelta }) {
  if (reference.cards.length >= 2 && candidate.cards.length >= 2) {
    checkDelta("card[0].x", candidate.cards[0].x, reference.cards[0].x, viewportName === "mobile" ? 56 : 72);
    checkDelta("card[0].width", candidate.cards[0].width, reference.cards[0].width, 72);
    checkDelta("card[0].height", candidate.cards[0].height, reference.cards[0].height, viewportName === "mobile" ? 90 : 72);
    checkDelta("card[1].x", candidate.cards[1].x, reference.cards[1].x, 96);
    checkDelta("card[1].width", candidate.cards[1].width, reference.cards[1].width, 72);
    checkDelta("card[1].height", candidate.cards[1].height, reference.cards[1].height, viewportName === "mobile" ? 90 : 72);
  }
}

function checkRegions({ reference, candidate, viewportName, checkDelta, failures }) {
  const regions = reference.identityRegions;
  if (regions.length !== candidate.identityRegions.length) {
    failures.push("fun facts: reference and candidate must mask the same number of identity regions");
    return;
  }
  for (const [index, expected] of regions.entries()) {
    const actual = candidate.identityRegions[index];
    const label = "identityRegion[" + index + "]";
    checkDelta(label + ".height", actual.height, expected.height, viewportName === "mobile" ? 90 : 72);
    if (index < 2) {
      checkDelta(label + ".x", actual.x, expected.x, viewportName === "mobile" ? 56 : 72);
      checkDelta(label + ".width", actual.width, expected.width, 72);
    }
  }
}

function checkBlocks({ captureName, viewportName, reference, candidate, failures, checkDelta }) {
  if (reference.blocks.length < 2) failures.push(captureName + ": expected at least two reference blocks");
  if (candidate.blocks.length < 2) failures.push(captureName + ": expected at least two candidate blocks");
  if (reference.blocks.length < 2 || candidate.blocks.length < 2) return;
  checkDelta("block[0].x", candidate.blocks[0].x, reference.blocks[0].x, viewportName === "mobile" ? 96 : 140);
  checkDelta("block[0].width", candidate.blocks[0].width, reference.blocks[0].width, viewportName === "mobile" ? 180 : 220);
}

function checkSection(context) {
  const { captureName, viewportName, requireRect, reference, candidate, failures, checkDelta } = context;
  if (requireRect("section heading", reference.h1, candidate.h1)) {
    checkDelta("heading.x", candidate.h1.x, reference.h1.x, viewportName === "mobile" ? 72 : 96);
    checkDelta("heading.y", candidate.h1.y, reference.h1.y, 150);
    checkDelta("heading.width", candidate.h1.width, reference.h1.width, 180);
  }
  if (context.runner === "playwright") checkBlocks(context);
  if (candidate.topContaminationCount > reference.topContaminationCount) {
    failures.push("top contamination: expected <= " + reference.topContaminationCount + ", got " + candidate.topContaminationCount);
  }
  if (captureName === "about-on-web" && candidate.bottomContaminationCount > reference.bottomContaminationCount) {
    failures.push("bottom contamination: expected <= " + reference.bottomContaminationCount + ", got " + candidate.bottomContaminationCount);
  }
}

function deltaChecker(failures) {
  return (label, actual, expected, tolerance) => {
    const delta = Math.abs(actual - expected);
    if (delta > tolerance) {
      failures.push(label + ": expected " + expected.toFixed(2) + " +/- " + tolerance + ", got " + actual.toFixed(2) + " (delta " + delta.toFixed(2) + ")");
    }
  };
}

function throwIfFailures(prefix, failures) {
  if (failures.length > 0) {
    throw new Error([prefix, ...failures].join("\n"));
  }
}
