import path from "node:path";

const CSS_VALUE_PATTERNS = {
  colors: /#[0-9a-f]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\)|\b(?:black|white|transparent|currentColor)\b/gi,
  fontSizes: /font-size\s*:\s*([^;}{]+)/gi,
  fontFamilies: /font-family\s*:\s*([^;}{]+)/gi,
  spacing: /(?:margin|padding|gap|inset|top|right|bottom|left|width|max-width|min-width|height|line-height)\s*:\s*([^;}{]+)/gi,
  radii: /border-radius\s*:\s*([^;}{]+)/gi,
  shadows: /box-shadow\s*:\s*([^;}{]+)/gi,
  transitions: /transition(?:-[\w-]+)?\s*:\s*([^;}{]+)/gi,
  animations: /animation(?:-[\w-]+)?\s*:\s*([^;}{]+)/gi,
  easings: /cubic-bezier\([^)]*\)|\b(?:linear|ease|ease-in|ease-out|ease-in-out|steps\([^)]*\))\b/gi,
  breakpoints: /@media[^{]+/gi,
  layout: /(?:display\s*:\s*(?:grid|flex)|grid-template[^:]*\s*:[^;}{]+|flex-[\w-]+\s*:[^;}{]+|justify-content\s*:[^;}{]+|align-items\s*:[^;}{]+)/gi,
  variables: /--[\w-]+\s*:\s*([^;}{]+)/gi,
};

const isWeb = (url) => url.protocol === "https:" || url.protocol === "http:";

export function urlsFromAttributes(html, attr, documentURL) {
  const urls = [];
  const pattern = new RegExp(`${attr}=["']([^"']+)["']`, "gi");
  for (const match of html.matchAll(pattern)) {
    try {
      const url = new URL(match[1], documentURL);
      if (isWeb(url)) urls.push(url);
    } catch {
      // Ignore invalid authoring fragments.
    }
  }
  return urls;
}

export function urlsFromSrcset(html, documentURL) {
  const urls = [];
  for (const match of html.matchAll(/srcset=["']([^"']+)["']/gi)) {
    for (const candidate of match[1].split(",")) {
      const raw = candidate.trim().split(/\s+/)[0];
      if (!raw) continue;
      try {
        const url = new URL(raw, documentURL);
        if (isWeb(url)) urls.push(url);
      } catch {
        // Ignore invalid candidates.
      }
    }
  }
  return urls;
}

export function urlsFromMetaContent(html, documentURL) {
  const urls = [];
  for (const match of html.matchAll(/<meta\b[^>]*content=["'](https?:\/\/[^"']+)["'][^>]*>/gi)) {
    try {
      urls.push(new URL(match[1], documentURL));
    } catch {
      // Ignore invalid metadata URLs.
    }
  }
  return urls;
}

export function urlsFromCSS(css, stylesheetURL) {
  const urls = [];
  for (const match of css.matchAll(/url\((['"]?)([^)'"]+)\1\)/gi)) {
    const raw = match[2];
    if (!raw || raw.startsWith("data:")) continue;
    try {
      const url = new URL(raw, stylesheetURL);
      if (isWeb(url)) urls.push(url);
    } catch {
      // Ignore invalid CSS URLs.
    }
  }
  return urls;
}

export function extractInlineStyles(html) {
  return [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((match) => match[1].trim());
}

export function extractPageTitle(html) {
  return html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.replace(/\s+/g, " ").trim() ?? "";
}

export function extractBodyClasses(html) {
  return html.match(/<body\b[^>]*class=["']([^"']+)["']/i)?.[1]?.split(/\s+/).filter(Boolean) ?? [];
}

export function summarizeInlineSVG(html) {
  const svgs = [...html.matchAll(/<svg\b([\s\S]*?)<\/svg>/gi)].map((match) => match[0]);
  const viewBoxes = new Set();
  const strokeWidths = new Set();
  const fills = new Set();

  for (const svg of svgs) {
    const viewBox = svg.match(/viewBox=["']([^"']+)["']/i)?.[1];
    if (viewBox) viewBoxes.add(viewBox);
    for (const stroke of svg.matchAll(/stroke-width=["']([^"']+)["']/gi)) {
      strokeWidths.add(stroke[1]);
    }
    for (const fill of svg.matchAll(/fill=["']([^"']+)["']/gi)) {
      fills.add(fill[1]);
    }
  }

  return {
    count: svgs.length,
    viewBoxes: [...viewBoxes],
    strokeWidths: [...strokeWidths],
    fills: [...fills],
  };
}

function uniqueMatches(text, pattern, limit = 120) {
  const found = new Set();
  pattern.lastIndex = 0;
  for (const match of text.matchAll(pattern)) {
    const value = (match[1] ?? match[0]).replace(/\s+/g, " ").trim();
    if (value) found.add(value);
    if (found.size >= limit) break;
  }
  return [...found];
}

export function summarizeCSS(css) {
  return Object.fromEntries(
    Object.entries(CSS_VALUE_PATTERNS).map(([key, pattern]) => [key, uniqueMatches(css, pattern)])
  );
}

export function mergeSummaries(summaries) {
  const merged = Object.fromEntries(Object.keys(CSS_VALUE_PATTERNS).map((key) => [key, new Set()]));
  for (const summary of summaries) {
    for (const [key, values] of Object.entries(summary)) {
      merged[key] ??= new Set();
      for (const value of values) merged[key].add(value);
    }
  }
  return Object.fromEntries(Object.entries(merged).map(([key, values]) => [key, [...values]]));
}

export function classifyAsset(url) {
  const ext = path.extname(url.pathname).toLowerCase();
  if ([".svg", ".ico"].includes(ext)) return "icon";
  if ([".png", ".jpg", ".jpeg", ".webp", ".avif", ".gif"].includes(ext)) return "image";
  if ([".woff", ".woff2", ".ttf", ".otf"].includes(ext)) return "font";
  if ([".js", ".mjs"].includes(ext)) return "script";
  if ([".css"].includes(ext)) return "stylesheet";
  return "other";
}
export function captureStyles() {
  const serializeRect = (element) => {
    if (!element) return null;
    const rect = element.getBoundingClientRect();
    return {
      x: rect.x,
      y: rect.y,
      width: rect.width,
      height: rect.height,
    };
  };
  const serializeStyle = (element) => {
    if (!element) return null;
    const style = window.getComputedStyle(element);
    return {
      selector: element.tagName.toLowerCase(),
      className: element.getAttribute("class") ?? "",
      text: element.textContent?.replace(/\s+/g, " ").trim().slice(0, 180) ?? "",
      rect: serializeRect(element),
      color: style.color,
      backgroundColor: style.backgroundColor,
      fontFamily: style.fontFamily,
      fontSize: style.fontSize,
      fontWeight: style.fontWeight,
      letterSpacing: style.letterSpacing,
      lineHeight: style.lineHeight,
      display: style.display,
      gridTemplateColumns: style.gridTemplateColumns,
      gap: style.gap,
      padding: style.padding,
      margin: style.margin,
      borderRadius: style.borderRadius,
      boxShadow: style.boxShadow,
      transitionDuration: style.transitionDuration,
      transitionTimingFunction: style.transitionTimingFunction,
    };
  };
  const selectors = [
    "body",
    "nav",
    ".nav-inner",
    "main",
    "section",
    "article",
    "h1",
    "h2",
    "h3",
    "p",
    "a",
    "img",
    "footer",
  ];

  return {
    url: window.location.href,
    title: document.title,
    viewport: {
      width: window.innerWidth,
      height: window.innerHeight,
    },
    scrollHeight: document.documentElement.scrollHeight,
    bodyClasses: [...document.body.classList],
    samples: selectors.flatMap((selector) =>
      [...document.querySelectorAll(selector)].slice(0, 12).map(serializeStyle)
    ),
  };
}

export function renderMarkdown(report) {
  const renderedByPage = new Map();
  for (const artifact of report.renderedArtifacts) {
    const key = `${artifact.page}:${artifact.viewport}`;
    const group = renderedByPage.get(key) ?? [];
    group.push(artifact);
    renderedByPage.set(key, group);
  }

  return `# Jose Ocando Design Reference Capture

This reference was generated from ${report.baseURL} on ${report.capturedAt}. It is a local design-analysis artifact for mapping Jamie's prototype against Jose Ocando's live portfolio without repeating the discovery step.

## Capture Scope

- Rendered artifacts indexed: ${report.renderedArtifacts.length}
- Browser-computed captures live under \`devtools/\`; full-page screenshots live under \`screenshots/\`

- Pages captured: ${report.pages.length}
- Stylesheets captured: ${report.stylesheets.length}
- Same-origin and CDN assets indexed: ${report.assets.length}
- Raw source files live under this directory: \`pages/\` and \`css/\`; asset URLs are indexed in \`design-reference.json\`

## Pages

${report.pages
  .map((page) => `- \`${page.url}\` -> \`${page.file}\` (${page.title || "untitled"})`)
  .join("\n")}

## Rendered Browser Artifacts

${[...renderedByPage.entries()]
  .map(([key, artifacts]) => {
    const [page, viewport] = key.split(":");
    const files = artifacts.map((artifact) => `\`${artifact.file}\``).join(", ");
    return `- \`${page}\` ${viewport}: ${files}`;
  })
  .join("\n") || "- n.a."}

${renderDesign(report)}

## Mapping Notes For Jamie's Prototype

- Use \`design-reference.json\` for machine-readable tokens, raw source paths, and rendered artifact indexes.
- Use \`devtools/*.computed.json\` for rendered spacing, typography, color, icon, motion, asset, and section-flow evidence.
- Use \`screenshots/*.png\` for visual parity and page pacing checks at desktop and mobile viewports.
- Treat this as the source capture, not the implementation target. Preserve Jamie's content and brand direction while matching Jose's structural proportions, type rhythm, navigation behavior, and section flow.
- Use the existing \`test:jose-parity\` guardrail after applying changes; this capture complements that guardrail by storing source evidence for repeated design decisions.
`;
}

function tokenList(values) {
  return values.map((value) => `- \`${value}\``).join("\n") || "- n.a.";
}

function renderDesign(report) {
  return `## Design Tokens

### Color

${tokenList(report.design.colors)}

### Typography

Font families:
${tokenList(report.design.fontFamilies)}

Font sizes:
${tokenList(report.design.fontSizes)}

### Spacing And Layout

Spacing, sizing, and line-height values:
${tokenList(report.design.spacing.slice(0, 160))}

Layout declarations:
${tokenList(report.design.layout)}

Breakpoints:
${tokenList(report.design.breakpoints)}

### Effects

Radii:
${tokenList(report.design.radii)}

Shadows:
${tokenList(report.design.shadows)}

Transitions:
${tokenList(report.design.transitions)}

Animations:
${tokenList(report.design.animations)}

Easing:
${tokenList(report.design.easings)}

### Iconography And Assets

Inline SVG summary:
- SVG instances: \`${report.iconography.inlineSvgCount}\`
- View boxes: ${report.iconography.viewBoxes.map((value) => `\`${value}\``).join(", ") || "n.a."}
- Stroke widths: ${report.iconography.strokeWidths.map((value) => `\`${value}\``).join(", ") || "n.a."}
- Fill values: ${report.iconography.fills.map((value) => `\`${value}\``).join(", ") || "n.a."}

${report.assets
  .filter((asset) => asset.type === "icon" || asset.type === "font" || asset.type === "image")
  .slice(0, 120)
  .map((asset) => `- ${asset.type}: \`${asset.url}\`${asset.file ? ` -> \`${asset.file}\`` : ""}`)
  .join("\n") || "- n.a."}`;
}
