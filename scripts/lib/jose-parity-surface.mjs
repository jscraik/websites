import { resolveEffectiveBackgroundRgb } from "../jose-parity-measurements.mjs";

function surfaceTools() {
  const toRect = (rect) => ({ x: rect.x, y: rect.y, width: rect.width, height: rect.height });
  const toNumber = (value) => Number.parseFloat(value) || 0;
  const visibleRect = (element) => {
    if (!element) return null;
    const rect = element.getBoundingClientRect();
    if (rect.width <= 1 || rect.height <= 1) return null;
    return toRect(rect);
  };
  const withType = (element) => {
    if (!element) return null;
    const style = window.getComputedStyle(element);
    return {
      ...toRect(element.getBoundingClientRect()),
      fontSize: toNumber(style.fontSize),
      fontWeight: toNumber(style.fontWeight),
      lineHeight: toNumber(style.lineHeight),
    };
  };
  const mediaPanelRect = (element) => {
    if (!(element instanceof HTMLImageElement)) return visibleRect(element);
    const imageRect = element.getBoundingClientRect();
    let parent = element.parentElement;
    while (parent) {
      const parentRect = parent.getBoundingClientRect();
      if (parentRect.width >= imageRect.width * 1.45 && parentRect.height >= imageRect.height * 1.45) {
        return visibleRect(parent);
      }
      parent = parent.parentElement;
    }
    return visibleRect(element);
  };
  const mediaRect = (element) => {
    const rect = element?.getBoundingClientRect();
    if (!rect || rect.width <= 1 || rect.height <= 1) return null;
    return { ...toRect(rect), aspectRatio: rect.width / rect.height };
  };
  const byText = (selector, text) =>
    [...document.querySelectorAll(selector)].find((element) => element.textContent?.trim() === text) ?? null;
  const containsText = (selector, text) =>
    [...document.querySelectorAll(selector)].find((element) => element.textContent?.includes(text)) ?? null;
  function heading(captureName) {
    if (captureName === "about-fun-facts") return byText("h2", "Fun Facts");
    if (captureName === "about-skills") return byText("h2, h3", "Skills");
    if (captureName === "about-work-history") return byText("h2, h3", "Work history") ?? byText("h2, h3", "Current focus");
    if (captureName === "about-on-web") return byText("h2, h3", "On the web") ?? byText("h2, h3", "Links");
    return document.querySelector("h1") ?? byText("h2, .h1, [class*='heading']", "Blog");
  }
  function backgroundLayers() {
    const sampleElement = document.elementFromPoint(20, 20) ?? document.body;
    const sampleBackgroundLayers = [];
    let backgroundElement = sampleElement;
    while (backgroundElement) {
      sampleBackgroundLayers.push(window.getComputedStyle(backgroundElement).backgroundColor);
      backgroundElement = backgroundElement.parentElement;
    }
    return sampleBackgroundLayers;
  }
  function blog(captureName) {
    if (captureName !== "blog-top") return { lead: null, draftRows: [], authorImage: null };
    return {
      lead: withType(containsText("h2, h3", "When Evidence Goes Stale") ??
        containsText("h2, h3", "creative direction") ?? document.querySelector("article h2, article h3")),
      draftRows: [...document.querySelectorAll(".icon-link-item, .draft-links span")]
        .map(visibleRect).filter(Boolean).slice(0, 3),
      authorImage: mediaRect(document.querySelector(".blog-about-card img") ?? document.querySelector(".u-img-cover")),
    };
  }
  function cardSources() {
    const cards = document.querySelectorAll(".about-object");
    return Array.from(cards.length ? cards : document.images);
  }
  return { visibleRect, mediaPanelRect, containsText, heading, backgroundLayers, blog, cardSources };
}

function measurePage({ tools, captureName }) {
  const { visibleRect, mediaPanelRect, containsText } = tools;
  const headingElement = tools.heading(captureName);
  const surfaceRoot = headingElement?.closest("section") ?? headingElement?.parentElement?.parentElement ?? document;
  const isSection = ["about-skills", "about-work-history", "about-on-web"].includes(captureName);
  const cardSources = tools.cardSources();

  return {
    nav: visibleRect(document.querySelector(".nav-inner") ?? document.querySelector("nav")),
    sampleBackgroundLayers: tools.backgroundLayers(),
    h1: visibleRect(headingElement),
    ...tools.blog(captureName),
    copy:
      captureName === "about-top"
        ? visibleRect(document.querySelector(".about-copy") ?? document.querySelector(".rich-text.text-3xl"))
        : null,
    aside:
      captureName === "about-top"
        ? visibleRect(document.querySelector(".about-sidebar") ?? containsText("aside, div, nav", "Get to know me"))
        : null,
    portrait:
      captureName === "about-top"
        ? visibleRect(document.querySelector(".about-portrait") ?? document.querySelector("img[alt*='Portrait'], img[alt*='Jamie']"))
        : null,
    cards:
      captureName === "about-fun-facts"
        ? cardSources
            .map(mediaPanelRect)
            .filter(Boolean)
            .filter((rect) => rect.width >= 100 && rect.height >= 100)
            .filter((rect) => rect.y >= -1)
            .slice(0, 4)
        : [],
    identityRegions:
      captureName === "about-top"
        ? [document.querySelector(".about-copy") ?? document.querySelector(".rich-text.text-3xl")]
            .map(visibleRect)
            .filter(Boolean)
        : captureName === "about-fun-facts"
        ? cardSources
            .map((element) => visibleRect(element.closest(".about-fact-card, .grid__2-col > div")))
            .filter(Boolean)
            .filter((rect) => rect.y < window.innerHeight && rect.y + rect.height > 0)
            .slice(0, 4)
        : [],
    blocks:
      isSection
        ? [...surfaceRoot.querySelectorAll("article, .about-skill-list article, .about-history article, .recognition-list a, li, h3")]
            .map(visibleRect)
            .filter(Boolean)
            .filter((rect) => rect.y >= -20 && rect.width >= 80 && rect.height >= 16)
            .slice(0, 8)
        : [],
    topContaminationCount:
      isSection
        ? [...document.querySelectorAll("body *")]
            .filter((element) => !surfaceRoot.contains(element))
            .filter((element) => {
              const rect = element.getBoundingClientRect();
              const text = element.textContent?.trim() ?? "";
              return text.length > 0 && rect.width > 20 && rect.height > 8 && rect.y >= -1 && rect.y < 80;
            }).length
        : 0,
    bottomContaminationCount:
      captureName === "about-on-web"
        ? [...document.querySelectorAll("body *")]
            .filter((element) => !surfaceRoot.contains(element))
            .filter((element) => {
              const rect = element.getBoundingClientRect();
              const text = element.textContent?.trim() ?? "";
              return text.length > 0 && rect.width > 20 && rect.height > 8 && rect.y > window.innerHeight * 0.72 && rect.y < window.innerHeight - 8;
            }).length
        : 0,
  };
}

export async function readSurface(page, captureName) {
  const tools = await page.evaluateHandle(surfaceTools);
  try {
    const measured = await page.evaluate(measurePage, { tools, captureName });
    return { ...measured, sampleColor: resolveEffectiveBackgroundRgb(measured.sampleBackgroundLayers) };
  } finally {
    await tools.dispose();
  }
}
