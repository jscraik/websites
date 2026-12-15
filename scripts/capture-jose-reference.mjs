import { launchPatchedChrome } from "./lib/patched-chrome.mjs";
import { mkdir, readdir, writeFile } from "node:fs/promises";
import path from "node:path";

import {
  urlsFromAttributes, urlsFromSrcset, urlsFromMetaContent, urlsFromCSS, extractInlineStyles,
  extractPageTitle, extractBodyClasses, summarizeInlineSVG, summarizeCSS, mergeSummaries,
  classifyAsset, captureStyles, renderMarkdown,
} from "./lib/jose-reference-report.mjs";
const baseURL = new URL(process.env.JOSE_REFERENCE_BASE_URL ?? "https://www.joseocando.com/");
const outputRoot = path.resolve(process.env.JOSE_REFERENCE_OUTPUT_DIR ?? "docs/reference/jose-ocando");
const maxPages = Number.parseInt(process.env.JOSE_REFERENCE_MAX_PAGES ?? "32", 10);
const userAgent =
  "jscraik.com Jose reference capture (+https://jscraik.com; design parity documentation)";
const shouldCaptureRenderedArtifacts = process.env.JOSE_REFERENCE_RENDERED_ARTIFACTS !== "0";
const renderNavigationTimeoutMs = Number.parseInt(
  process.env.JOSE_REFERENCE_RENDER_TIMEOUT_MS ?? "60000",
  10
);
const renderStepTimeoutMs = Number.parseInt(
  process.env.JOSE_REFERENCE_RENDER_STEP_TIMEOUT_MS ?? "15000",
  10
);

const renderViewports = [
  { name: "desktop", width: 1440, height: 1000 },
  { name: "mobile", width: 393, height: 852 },
];

const fetched = new Map();
const pages = new Map();
const stylesheets = new Map();
const assets = new Map();

function sameOrigin(url) {
  return url.origin === baseURL.origin;
}

function normalizePagePath(url) {
  const pathname = url.pathname.endsWith("/") ? `${url.pathname}index` : url.pathname;
  const clean = pathname.replace(/^\/+/, "").replace(/\/+$/, "") || "index";
  return `${clean.replace(/[^a-z0-9/_-]/gi, "_")}.html`;
}

function normalizeAssetPath(url, prefix) {
  const hostPrefix = url.hostname.replace(/[^a-z0-9.-]/gi, "_");
  const ext = path.extname(url.pathname) || ".txt";
  const body = url.pathname.replace(/^\/+/, "").replace(/\/+$/, "") || "asset";
  return path.join(prefix, hostPrefix, body.replace(/[^a-z0-9/_.-]/gi, "_") + (path.extname(body) ? "" : ext));
}

async function fetchText(url) {
  const href = url.toString();
  if (fetched.has(href)) return fetched.get(href);

  const response = await fetch(href, {
    headers: {
      "user-agent": userAgent,
      accept: "text/html,application/xhtml+xml,text/css,image/svg+xml,*/*;q=0.8",
    },
  });

  if (!response.ok) {
    throw new Error(`${response.status} ${response.statusText} for ${href}`);
  }

  const text = await response.text();
  fetched.set(href, text);
  return text;
}

async function fetchBinary(url) {
  const href = url.toString();
  const response = await fetch(href, {
    headers: {
      "user-agent": userAgent,
      accept: "image/*,*/*;q=0.8",
    },
  });

  if (!response.ok) {
    throw new Error(`${response.status} ${response.statusText} for ${href}`);
  }

  return Buffer.from(await response.arrayBuffer());
}


function recordAsset(url) {
  const type = classifyAsset(url);
  if (type === "other") return;
  const href = url.toString();
  const existing = assets.get(href);
  if (existing) return existing;
  const entry = { url: href, type };
  assets.set(href, entry);
  if (type === "stylesheet") stylesheets.set(href, { url: href });
  return entry;
}

async function listFilesIfPresent(directory) {
  try {
    const entries = await readdir(directory, { recursive: true, withFileTypes: true });
    return entries
      .filter((entry) => entry.isFile())
      .map((entry) => path.join(path.relative(outputRoot, directory), entry.name).replace(/\\/g, "/"))
      .sort();
  } catch (error) {
    if (error?.code === "ENOENT") return [];
    throw error;
  }
}

function classifyRenderedFile(file) {
  const name = path.basename(file);
  const viewport = name.includes("-mobile.") ? "mobile" : name.includes("-desktop.") ? "desktop" : "unknown";
  const page = name.replace(/-(desktop|mobile)\.(computed\.json|a11y\.txt|png)$/i, "");
  const type = file.endsWith(".computed.json")
    ? "computed-style"
    : file.endsWith(".a11y.txt")
      ? "accessibility-tree"
      : file.endsWith(".png")
        ? "full-page-screenshot"
        : "unknown";

  return { page, viewport, type, file };
}

async function withTimeout(promise, label, timeoutMs) {
  let timeout;
  try {
    return await Promise.race([
      promise,
      new Promise((_, reject) => {
        timeout = setTimeout(() => reject(new Error(`${label} timed out after ${timeoutMs}ms`)), timeoutMs);
      }),
    ]);
  } finally {
    clearTimeout(timeout);
  }
}

function renderedPageName(pageFile) {
  const pageName = pageFile
    .replace(/\.html$/i, "")
    .replace(/\/index$/i, "")
    .replace(/\//g, "-");

  return pageName === "index" || pageName === "" ? "home" : pageName;
}

function expectedRenderedArtifactFiles() {
  if (!shouldCaptureRenderedArtifacts) return [];

  return [...pages.values()].flatMap((pageEntry) => {
    const pageName = renderedPageName(pageEntry.file);
    return renderViewports.flatMap((viewport) => {
      const artifactName = `${pageName}-${viewport.name}`;
      return [
        `devtools/${artifactName}.a11y.txt`,
        `devtools/${artifactName}.computed.json`,
        `screenshots/${artifactName}.png`,
      ];
    });
  });
}

async function captureRenderedArtifacts() {
  if (!shouldCaptureRenderedArtifacts) return;

  const { chromium } = await import("@playwright/test");
  const browser = await withTimeout(
    launchPatchedChrome(chromium),
    "chromium launch",
    renderStepTimeoutMs
  );

  try {
    for (const pageEntry of pages.values()) {
      const pageName = renderedPageName(pageEntry.file);

      for (const viewport of renderViewports) {
        const page = await browser.newPage({
          viewport: { width: viewport.width, height: viewport.height },
          userAgent,
        });
        const artifactName = `${pageName}-${viewport.name}`;

        try {
          await page.goto(pageEntry.url, {
            waitUntil: "domcontentloaded",
            timeout: renderNavigationTimeoutMs,
          });
          await page.waitForLoadState("networkidle", { timeout: 5000 }).catch(() => {});
          await page.addStyleTag({
            content: `
              *, *::before, *::after {
                animation-duration: 0s !important;
                animation-delay: 0s !important;
                transition-duration: 0s !important;
                transition-delay: 0s !important;
                scroll-behavior: auto !important;
              }
            `,
          });

          const screenshotPath = path.join(outputRoot, "screenshots", `${artifactName}.png`);
          await mkdir(path.dirname(screenshotPath), { recursive: true });
          await page.screenshot({
            path: screenshotPath,
            animations: "disabled",
            fullPage: true,
            timeout: renderStepTimeoutMs,
          });

          const computedPath = path.join(outputRoot, "devtools", `${artifactName}.computed.json`);
          await mkdir(path.dirname(computedPath), { recursive: true });
          const computed = await withTimeout(page.evaluate(captureStyles), `${artifactName} computed-style capture`, renderStepTimeoutMs);
          await writeFile(computedPath, JSON.stringify(computed, null, 2));

          const accessibilityPath = path.join(outputRoot, "devtools", `${artifactName}.a11y.txt`);
          const accessibility = await withTimeout(
            page.accessibility.snapshot({ interestingOnly: false }),
            `${artifactName} accessibility capture`,
            renderStepTimeoutMs
          );
          await writeFile(accessibilityPath, JSON.stringify(accessibility, null, 2));
        } finally {
          await page.close();
        }
      }
    }
  } finally {
    await browser.close();
  }
}

async function crawl() {
  const queue = [baseURL];
  const visited = new Set();

  while (queue.length > 0 && pages.size < maxPages) {
    const url = queue.shift();
    const cleanURL = new URL(url);
    cleanURL.hash = "";
    if (!sameOrigin(cleanURL) || visited.has(cleanURL.toString())) continue;
    if (path.extname(cleanURL.pathname)) continue;

    visited.add(cleanURL.toString());
    const html = await fetchText(cleanURL);
    const pageFile = normalizePagePath(cleanURL);
    pages.set(cleanURL.toString(), {
      url: cleanURL.toString(),
      file: pageFile,
      title: extractPageTitle(html),
      bodyClasses: extractBodyClasses(html),
      inlineStyleCount: extractInlineStyles(html).length,
      inlineSVG: summarizeInlineSVG(html),
      source: html,
    });

    const hrefs = urlsFromAttributes(html, "href", cleanURL);
    const srcs = urlsFromAttributes(html, "src", cleanURL);
    const srcsets = urlsFromSrcset(html, cleanURL);
    const metadata = urlsFromMetaContent(html, cleanURL);
    for (const linked of [...hrefs, ...srcs, ...srcsets, ...metadata]) {
      linked.hash = "";
      recordAsset(linked);
      if (sameOrigin(linked) && !path.extname(linked.pathname) && pages.size + queue.length < maxPages) {
        queue.push(linked);
      }
    }
  }
}

async function writeCapture() {
  await crawl();
  await mkdir(outputRoot, { recursive: true });
  await mkdir(path.join(outputRoot, "pages"), { recursive: true });
  await mkdir(path.join(outputRoot, "css"), { recursive: true });
  await mkdir(path.join(outputRoot, "assets"), { recursive: true });

  const styleSummaries = [];
  for (const page of pages.values()) {
    await mkdir(path.dirname(path.join(outputRoot, "pages", page.file)), { recursive: true });
    await writeFile(path.join(outputRoot, "pages", page.file), page.source);
    for (const inlineStyle of extractInlineStyles(page.source)) {
      styleSummaries.push(summarizeCSS(inlineStyle));
    }
  }

  for (const entry of stylesheets.values()) {
    const url = new URL(entry.url);
    const css = await fetchText(url);
    const file = normalizeAssetPath(url, "css");
    entry.file = file;
    entry.summary = summarizeCSS(css);
    styleSummaries.push(entry.summary);
    for (const assetURL of urlsFromCSS(css, url)) {
      recordAsset(assetURL);
    }
    await mkdir(path.dirname(path.join(outputRoot, file)), { recursive: true });
    await writeFile(path.join(outputRoot, file), css);
  }

  for (const entry of assets.values()) {
    if (entry.type !== "icon") continue;
    const url = new URL(entry.url);
    const source = path.extname(url.pathname).toLowerCase() === ".svg" ? await fetchText(url) : await fetchBinary(url);
    const file = normalizeAssetPath(url, "assets");
    entry.file = file;
    await mkdir(path.dirname(path.join(outputRoot, file)), { recursive: true });
    await writeFile(path.join(outputRoot, file), source);
  }

  await captureRenderedArtifacts();

  const renderedArtifacts = expectedRenderedArtifactFiles().map(classifyRenderedFile);

  const report = {
    schema_version: 1,
    baseURL: baseURL.toString(),
    capturedAt: new Date().toISOString(),
    pages: [...pages.values()].map(({ source, ...page }) => page),
    stylesheets: [...stylesheets.values()],
    assets: [...assets.values()],
    renderedArtifacts,
    design: mergeSummaries(styleSummaries),
    iconography: {
      inlineSvgCount: [...pages.values()].reduce((total, page) => total + page.inlineSVG.count, 0),
      viewBoxes: [...new Set([...pages.values()].flatMap((page) => page.inlineSVG.viewBoxes))],
      strokeWidths: [...new Set([...pages.values()].flatMap((page) => page.inlineSVG.strokeWidths))],
      fills: [...new Set([...pages.values()].flatMap((page) => page.inlineSVG.fills))],
    },
  };

  await writeFile(path.join(outputRoot, "design-reference.json"), JSON.stringify(report, null, 2));
  await writeFile(path.join(outputRoot, "README.md"), renderMarkdown(report));

  console.log(JSON.stringify({
    outputRoot,
    pages: report.pages.length,
    stylesheets: report.stylesheets.length,
    assets: report.assets.length,
    renderedArtifacts: report.renderedArtifacts.length,
  }, null, 2));
}

writeCapture().catch((error) => {
  console.error(error);
  process.exit(1);
});
