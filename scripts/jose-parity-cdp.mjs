import { connectPatchedChrome } from "./lib/patched-chrome.mjs";
import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { writeDiff, renderRow, writeContactSheet } from "./lib/jose-parity-images.mjs";
import { assertTopbarParity, assertSurfaceParity, structuredSurfaceCaptures } from "./lib/jose-parity-checks.mjs";
import { readSurface } from "./lib/jose-parity-surface.mjs";

const referenceBaseURL = process.env.REFERENCE_BASE_URL;
const candidateBaseURL = process.env.CANDIDATE_BASE_URL ?? "http://127.0.0.1:4321";
const cdpEndpoint = process.env.CHROME_CDP_URL ?? process.env.CDP_ENDPOINT ?? "http://127.0.0.1:9223";
const outputRoot = process.env.SCREENSHOT_OUTPUT_DIR ?? "artifacts/screenshots-cdp";

const stableScreenshotStyle = [
  "*,",
  "*::before,",
  "*::after {",
  "  animation-duration: 0.001s !important;",
  "  animation-delay: 0s !important;",
  "  transition-duration: 0.001s !important;",
  "  transition-delay: 0s !important;",
  "  scroll-behavior: auto !important;",
  "}",
].join("\n");

const viewports = [
  { name: "desktop", width: 1440, height: 1000 },
  { name: "mobile", width: 393, height: 852 },
];

const captures = [
  { name: "home-top", path: "/", scrollY: 0 },
  { name: "home-work", path: "/", scrollY: 780 },
  { name: "about-top", path: "/now/", referencePath: "/about", candidatePath: "/now/", scrollY: 0 },
  { name: "about-fun-facts", path: "/now/#fun-facts", referencePath: "/about#fun-facts", candidatePath: "/now/#fun-facts" },
  { name: "about-skills", path: "/now/#skills", referencePath: "/about#skills", candidatePath: "/now/#skills" },
  { name: "about-work-history", path: "/now/#current-focus", referencePath: "/about#work-history", candidatePath: "/now/#current-focus" },
  { name: "about-on-web", path: "/now/#on-the-web", referencePath: "/about#recognition", candidatePath: "/now/#on-the-web" },
  { name: "blog-top", path: "/blog/", scrollY: 0 },
  { name: "footer", path: "/", selector: ".site-footer" },
];

const candidateSurfaceRoutes = [
  "/",
  "/now/",
  "/blog/",
  "/contact/",
  "/articles/when-evidence-goes-stale/",
  "/articles/why-ai-native-devrel/",
  "/proof/",
  "/work/ai-native-devrel/",
  "/work/brainwav-io/",
  "/work/skillsbar/",
  "/work/skills-sdk/",
  "/work/cli-proof-series/",
];

const pixelRatioBudgets = {
  "home-top-desktop": 0.34,
  "home-top-mobile": 0.3,
  "home-work-desktop": 0.72,
  "home-work-mobile": 0.79,
  "about-top-desktop": 0.26,
  "about-top-mobile": 0.11,
  "about-fun-facts-desktop": 0.17,
  "about-fun-facts-mobile": 0.23,
  "about-skills-desktop": 0.94,
  "about-skills-mobile": 0.96,
  "about-work-history-desktop": 0.98,
  "about-work-history-mobile": 0.98,
  "about-on-web-desktop": 0.96,
  "about-on-web-mobile": 0.98,
  "blog-top-desktop": 0.26,
  "blog-top-mobile": 0.17,
};


if (!referenceBaseURL) {
  console.error("REFERENCE_BASE_URL is required, for example https://www.joseocando.com.");
  process.exit(2);
}

let browser;
let context;

try {
  browser = await connectToChrome();
  context = await browser.newContext();
  const page = await context.newPage();
  const rows = [];

  for (const viewport of viewports) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await assertCandidateShellSurfaces(page, candidateBaseURL, viewport.name);
  }

  for (const viewport of viewports) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    for (const capture of captures) {
      const pairName = capture.name + "-" + viewport.name;
      const reference = await captureFrame(page, referenceBaseURL, capture, "jose/" + pairName + ".png");
      const candidate = await captureFrame(page, candidateBaseURL, capture, "jamie/" + pairName + ".png");
      let referenceSurface;
      let candidateSurface;

      if (structuredSurfaceCaptures.has(capture.name)) {
        referenceSurface = await measureSurface(page, referenceBaseURL, capture);
        candidateSurface = await measureSurface(page, candidateBaseURL, capture);
        await writeJson(path.join(outputRoot, "metrics", pairName + "-surface.json"), { reference: referenceSurface, candidate: candidateSurface });
      }

      const identityRegions =
        ["about-top", "about-fun-facts"].includes(capture.name) && referenceSurface && candidateSurface
          ? [...referenceSurface.identityRegions, ...candidateSurface.identityRegions]
          : [];
      const diff = await writeDiff(outputRoot, reference.filePath, candidate.filePath, "diff/" + pairName + ".png", identityRegions);

      if (diff) {
        await writeJson(path.join(outputRoot, "metrics", pairName + "-pixel.json"), diff.metrics);
      }

      if (capture.name === "home-top") {
        const referenceTopbar = await measureTopbar(page, referenceBaseURL, capture);
        const candidateTopbar = await measureTopbar(page, candidateBaseURL, capture);
        await writeJson(path.join(outputRoot, "metrics", pairName + "-topbar.json"), { reference: referenceTopbar, candidate: candidateTopbar });
        assertTopbarParity(pairName, referenceTopbar, candidateTopbar);
      }

      if (referenceSurface && candidateSurface) {
        assertSurfaceParity(pairName, capture.name, viewport.name, referenceSurface, candidateSurface);
      }

      if (diff) {
        assertPixelBudget(pairName, diff.metrics);
      }

      rows.push(renderRow(pairName, reference.relativePath, candidate.relativePath, diff?.relativePath));
    }
  }

  await writeContactSheet(outputRoot, rows);
  await writeJson(path.join(outputRoot, "run-summary.json"), {
    status: "pass",
    command: "npm run test:jose-parity:cdp",
    cdpEndpoint,
    referenceBaseURL,
    candidateBaseURL,
    outputRoot,
  });
  console.log("Jose CDP parity passed. Contact sheet: " + path.join(outputRoot, "compare.html"));
} catch (error) {
  await writeJson(path.join(outputRoot, "run-summary.json"), {
    status: "fail",
    command: "npm run test:jose-parity:cdp",
    cdpEndpoint,
    referenceBaseURL,
    candidateBaseURL,
    outputRoot,
    error: error?.stack ?? String(error),
  });
  console.error(error?.stack ?? error);
  process.exitCode = 1;
} finally {
  if (context) {
    await context.close().catch(() => {
      console.warn("Could not close the isolated Chrome context.");
    });
  }
}

async function connectToChrome() {
  try {
    // connectOverCDP uses noDefaults through the shared security boundary.
    return await connectPatchedChrome(chromium, cdpEndpoint);
  } catch (error) {
    throw new Error(
      [
        "Could not connect to Chrome over CDP at " + cdpEndpoint + ".",
        "Start a separate debug Chrome first, then rerun this command.",
        "Example:",
        "  profile_dir=\"$(mktemp -d \\\"${TMPDIR:-/tmp}/portfolio-chrome-cdp.XXXXXX\\\")\"",
        "  /Applications/Google\\ Chrome.app/Contents/MacOS/Google\\ Chrome --remote-debugging-port=9223 --user-data-dir=\"$profile_dir\" --no-first-run",
        "Original error: " + (error?.message ?? error),
      ].join("\n")
    );
  }
}

function routeFor(baseURL, capture) {
  if (baseURL === referenceBaseURL) {
    return "referencePath" in capture ? capture.referencePath : capture.path;
  }
  return "candidatePath" in capture ? capture.candidatePath : capture.path;
}

async function captureFrame(activePage, baseURL, capture, relativePath) {
  const url = new URL(routeFor(baseURL, capture), baseURL).toString();
  const filePath = path.join(outputRoot, relativePath);

  await mkdir(path.dirname(filePath), { recursive: true });
  await activePage.goto(url);
  await activePage.addStyleTag({ content: stableScreenshotStyle });
  await settleHashScroll(activePage, url);

  if ("scrollY" in capture) {
    await activePage.evaluate((scrollY) => window.scrollTo(0, scrollY), capture.scrollY);
  }

  if ("selector" in capture) {
    const selector = capture.selector === ".site-footer" ? ".site-footer, footer" : capture.selector;
    const target = activePage.locator(selector).first();
    if ((await target.count()) === 0) {
      throw new Error("Selector " + selector + " not found at " + url);
    }
    await target.screenshot({ path: filePath, animations: "disabled" });
    return { filePath, relativePath };
  }

  await activePage.screenshot({ path: filePath, animations: "disabled" });
  return { filePath, relativePath };
}

async function measureTopbar(activePage, baseURL, capture) {
  await activePage.goto(new URL(routeFor(baseURL, capture), baseURL).toString());
  await activePage.addStyleTag({ content: stableScreenshotStyle });

  return activePage.evaluate(() => {
    const nav = document.querySelector(".nav-inner");
    if (!nav) {
      throw new Error("Topbar parity gate could not find .nav-inner");
    }
    const toRect = (rect) => ({ x: rect.x, y: rect.y, width: rect.width, height: rect.height });
    const toNumber = (value) => Number.parseFloat(value) || 0;
    const navStyle = window.getComputedStyle(nav);
    const items = [...nav.querySelectorAll("a")].map((item) => {
      const style = window.getComputedStyle(item);
      return {
        text: item.textContent?.trim() ?? "",
        aria: item.getAttribute("aria-label"),
        rect: toRect(item.getBoundingClientRect()),
        fontSize: toNumber(style.fontSize),
        fontWeight: toNumber(style.fontWeight),
        letterSpacing: style.letterSpacing === "normal" ? 0 : toNumber(style.letterSpacing),
      };
    });

    return {
      nav: toRect(nav.getBoundingClientRect()),
      navPaddingLeft: toNumber(navStyle.paddingLeft),
      navPaddingRight: toNumber(navStyle.paddingRight),
      items,
    };
  });
}

async function assertCandidateShellSurfaces(activePage, baseURL, viewportName) {
  let reference;

  for (const route of candidateSurfaceRoutes) {
    const url = new URL(route, baseURL).toString();
    await activePage.goto(url);
    const surfaces = await activePage.evaluate(() => {
      const transparent = "rgba(0, 0, 0, 0)";
      const body = getComputedStyle(document.body);
      const main = getComputedStyle(document.querySelector("main"));
      const header = getComputedStyle(document.querySelector(".site-header"));
      const nav = getComputedStyle(document.querySelector(".site-header .nav-bg"));
      const navInner = getComputedStyle(document.querySelector(".site-header .nav-inner"));
      const footer = getComputedStyle(document.querySelector(".site-footer"));

      return {
        header: header.backgroundImage,
        nav: nav.backgroundColor,
        navInner: navInner.backgroundColor,
        footer: footer.backgroundImage,
        bodyImage: body.backgroundImage,
        bodyColor: body.backgroundColor,
        mainImage: main.backgroundImage,
        effectiveMainColor: main.backgroundColor === transparent ? body.backgroundColor : main.backgroundColor,
      };
    });

    const sharedSurfaces = {
      nav: surfaces.nav,
      navInner: surfaces.navInner,
      footer: surfaces.footer,
      bodyColor: surfaces.bodyColor,
      mainImage: surfaces.mainImage,
      effectiveMainColor: surfaces.effectiveMainColor,
    };

    reference ??= sharedSurfaces;
    if (JSON.stringify(sharedSurfaces) !== JSON.stringify(reference)) {
      throw new Error("Candidate navigation/footer surface mismatch at " + route + " for " + viewportName + ".");
    }

    const expectedFade = "linear-gradient(rgb(251, 250, 245), rgb(213, 214, 208))";
    const expectedBodyImage = route === "/" ? expectedFade : "none";
    const expectedHeaderImage = route === "/" ? "none" : expectedFade;
    if (
      surfaces.bodyImage !== expectedBodyImage ||
      surfaces.header !== expectedHeaderImage ||
      surfaces.mainImage !== "none" ||
      surfaces.bodyColor !== "rgb(213, 214, 208)" ||
      surfaces.effectiveMainColor !== "rgb(213, 214, 208)"
    ) {
      throw new Error(
        "Candidate route fade ownership is incorrect at " + route + " for " + viewportName +
        ": " + JSON.stringify(surfaces) + "."
      );
    }
  }

  console.log("Candidate shell/canvas ownership passed for " + candidateSurfaceRoutes.length + " routes at " + viewportName + ".");
}

async function measureSurface(activePage, baseURL, capture) {
  const url = new URL(routeFor(baseURL, capture), baseURL).toString();
  await activePage.goto(url);
  await activePage.addStyleTag({ content: stableScreenshotStyle });
  await settleHashScroll(activePage, url);
  return readSurface(activePage, capture.name);
}

async function settleHashScroll(activePage, url) {
  const hash = new URL(url).hash;
  if (!hash) return;
  await activePage.evaluate((rawHash) => {
    const target = document.getElementById(decodeURIComponent(rawHash.slice(1)));
    target?.scrollIntoView();
  }, hash);
}

function assertPixelBudget(pairName, metrics) {
  const budget = pixelRatioBudgets[pairName];
  if (budget === undefined) return;
  if (metrics.ratio > budget) {
    throw new Error(
      "Pixel parity budget failed for " +
        pairName +
        ": expected ratio <= " +
        budget.toFixed(4) +
        ", got " +
        metrics.ratio.toFixed(4) +
        " (" +
        metrics.mismatches +
        " mismatched pixels)"
    );
  }
}

async function writeJson(filePath, data) {
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, JSON.stringify(data, null, 2));
}


// Worker-style disconnect: do not close the runtime-owned browser connection.
process.exit(process.exitCode ?? 0);
