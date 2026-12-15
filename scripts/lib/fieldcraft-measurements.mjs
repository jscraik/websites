// Both functions run in the same page realm. Keep the DOM reads in one evaluation.
function sceneTools() {
  const rect = (element) => {
    const box = element.getBoundingClientRect();
    return { x: box.x, y: box.y, width: box.width, height: box.height };
  };
  const renderedLines = (element) => {
    const range = document.createRange();
    const lines = [];
    for (const node of element.childNodes) {
      if (node.nodeType !== Node.TEXT_NODE && node.nodeType !== Node.ELEMENT_NODE) continue;
      range.selectNodeContents(node);
      for (const box of range.getClientRects()) {
        if (box.width > 0 && box.height > 0) lines.push({ x: box.x, y: box.y, width: box.width, height: box.height });
      }
    }
    const distinct = [];
    for (const line of lines.sort((a, b) => a.y - b.y || a.x - b.x)) {
      if (!distinct.some((existing) => Math.abs(existing.y - line.y) < 2)) distinct.push(line);
    }
    return distinct;
  };
  const intersectionArea = (a, b) => {
    const width = Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x));
    const height = Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y));
    return width * height;
  };
  const visible = (element) => {
    const style = getComputedStyle(element);
    const box = element.getBoundingClientRect();
    return style.display !== "none" && style.visibility !== "hidden" && Number(style.opacity) > 0 && box.width > 0 && box.height > 0;
  };
  const rendered = (element) => {
    const style = getComputedStyle(element);
    return style.display !== "none" && style.visibility !== "hidden" && element.getClientRects().length > 0;
  };
  const focusableSelector =
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [contenteditable="true"], [tabindex]:not([tabindex="-1"])';
  const keyboardReachable = (element) =>
    rendered(element) &&
    !element.closest("[inert]") &&
    !element.hidden &&
    (element.matches(focusableSelector) ||
      [...element.querySelectorAll(focusableSelector)].some(
        (candidate) => rendered(candidate) && !candidate.closest("[inert]") && !candidate.hidden,
      ));
  function inventory() {
    const dialog = document.querySelector("[role=dialog]");
    const buttons = [...document.querySelectorAll("button")];
    const modalTitle = dialog?.querySelector("h3");
    const closeButton = dialog?.querySelector("button[aria-label=Close]") ?? null;
    const approveButton = buttons.find((button) => /^approve$/i.test(button.textContent?.trim() ?? ""));
    const initiallyHidden = (element) => Boolean(
      element && !visible(element) && !keyboardReachable(element) &&
      (!rendered(element) || getComputedStyle(element).pointerEvents === "none"),
    );
    return {
      buttonCount: buttons.length === 15,
      svgCount: document.querySelectorAll("svg").length === 10,
      roleImageCount: document.querySelectorAll("[role=img]").length === 4,
      headingInventory: document.querySelectorAll("h1").length === 1 && document.querySelectorAll("main section h2").length === 20 && document.querySelectorAll("[role=dialog] h3").length === 1,
      noLinksOrForms: document.querySelectorAll("a, form, input, select, textarea").length === 0,
      dialogSemantics: Boolean(dialog && dialog.getAttribute("aria-modal") === "true" && modalTitle?.id && dialog.getAttribute("aria-labelledby") === modalTitle.id),
      dialogInitiallyHidden: initiallyHidden(dialog),
      modalTitleInitiallyHidden: initiallyHidden(modalTitle),
      closeInitiallyHidden: initiallyHidden(closeButton),
      approveInitiallyHidden: initiallyHidden(approveButton),
    };
  }
  return { rect, renderedLines, intersectionArea, visible, rendered, keyboardReachable, inventory };
}

function readScenes({ sceneContract, tools }) {
  const { rect, renderedLines, intersectionArea, visible, rendered, keyboardReachable } = tools;
  const hiddenControlInventory = tools.inventory();
  const sections = [...document.querySelectorAll("main section")];
  const documentOverflow = Math.max(document.documentElement.scrollWidth, document.body?.scrollWidth ?? 0) > window.innerWidth;
  if (sections.length !== sceneContract.scenes.length) {
    return { sectionCount: sections.length, hiddenControlInventory, scenes: [] };
  }
  return { sectionCount: sections.length, hiddenControlInventory, scenes: sceneContract.scenes.map((expected, index) => {
    const section = sections[index];
    const heading = section?.querySelector(index === 0 ? "h1" : "h2");
    if (!section || !heading) return { index, missing: true };
    const sectionBox = rect(section);
    const headingBox = rect(heading);
    const style = getComputedStyle(heading);
    const regions = [...section.querySelectorAll("[data-scene-region]")]
      .filter(visible)
      .map((element) => {
        const box = rect(element);
        return {
          key: element.dataset.sceneRegion,
          box,
          localBox: { x: box.x - sectionBox.x, y: box.y - sectionBox.y, width: box.width, height: box.height },
        };
      });
    const allowed = new Set(
      [...section.querySelectorAll("[data-contains-region]")].flatMap((element) =>
        (element.dataset.containsRegion ?? "")
          .trim()
          .split(/\s+/)
          .filter(Boolean)
          .map((containedRegion) => `${element.dataset.sceneRegion}>${containedRegion}`),
      ),
    );
    const collisions = [];
    for (let left = 0; left < regions.length; left += 1) {
      for (let right = left + 1; right < regions.length; right += 1) {
        const a = regions[left];
        const b = regions[right];
        if (allowed.has(`${a.key}>${b.key}`) || allowed.has(`${b.key}>${a.key}`)) continue;
        const area = intersectionArea(a.box, b.box);
        if (area > 0) collisions.push({ a: a.key, b: b.key, area });
      }
    }
    const hiddenStateViolations = [...section.querySelectorAll("[data-state-hidden='true']")]
      .filter(
        (element) =>
          visible(element) ||
          (rendered(element) && getComputedStyle(element).pointerEvents !== "none") ||
          keyboardReachable(element),
      )
      .map((element) => element.id || element.dataset.sceneRegion || element.tagName);
    return {
      index,
      name: expected.name,
      sectionBox,
      heading: {
        box: headingBox,
        localY: headingBox.y - sectionBox.y,
        fontSize: parseFloat(style.fontSize),
        lineHeight: parseFloat(style.lineHeight),
        align: style.textAlign,
        color: style.color,
        lines: renderedLines(heading),
        clipped: heading.scrollWidth > heading.clientWidth || heading.scrollHeight > heading.clientHeight,
      },
      sceneOverflow: section.scrollWidth > section.clientWidth,
      documentOverflow,
      regions,
      collisions,
      hiddenStateViolations,
    };
  }) };
}

export async function measureScenes(page, sceneContract) {
  const tools = await page.evaluateHandle(sceneTools);
  try {
    return await page.evaluate(readScenes, { sceneContract, tools });
  } finally {
    await tools.dispose();
  }
}

export async function measureFixedShell(page, contract) {

  const activeSceneFixedShellOverlaps = [];
  for (const scene of contract.scenes) {
    await page.evaluate((index) => {
      const section = document.querySelectorAll("main section")[index];
      section.scrollIntoView({ behavior: "instant", block: "start" });
    }, scene.index);
    await page.waitForTimeout(50);
    activeSceneFixedShellOverlaps[scene.index] = await page.evaluate((index) => {
      const section = document.querySelectorAll("main section")[index];
      const heading = section?.querySelector(index === 0 ? "h1" : "h2");
      if (!section || !heading) return [];
      const rect = (element) => {
        const box = element.getBoundingClientRect();
        return { x: box.x, y: box.y, width: box.width, height: box.height };
      };
      const visible = (element) => {
        const style = getComputedStyle(element);
        const box = element.getBoundingClientRect();
        return style.display !== "none" && style.visibility !== "hidden" && Number(style.opacity) > 0 && box.width > 0 && box.height > 0;
      };
      const intersectionArea = (a, b) => {
        const width = Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x));
        const height = Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y));
        return width * height;
      };
      const targets = [
        { key: "heading", box: rect(heading) },
        ...[...section.querySelectorAll("[data-scene-region]")]
          .filter(visible)
          .map((element) => ({ key: element.dataset.sceneRegion, box: rect(element) })),
      ];
      return [...document.querySelectorAll("[data-fixed-shell], .site-header, .shell-header, .hud, .pager, .rail")]
        .filter(visible)
        .flatMap((element) => {
          const shell = { key: element.id || element.className || element.tagName, box: rect(element) };
          return targets
            .filter((target) => intersectionArea(shell.box, target.box) > 0)
            .map((target) => ({ shell: String(shell.key), target: target.key }));
        });
    }, scene.index);
  }
  return activeSceneFixedShellOverlaps;
}
