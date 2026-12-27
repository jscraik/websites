import { readFileSync } from "node:fs";

const cssPath = process.env.PAGE_SURFACE_CSS_PATH ?? "src/styles/global.css";
const css = readFileSync(cssPath, "utf8");
const shellCssPath = process.env.PAGE_SURFACE_SHELL_CSS_PATH ?? "src/styles/shell.css";
const shellCss = readFileSync(shellCssPath, "utf8");
const routeRhythmPath = process.env.PAGE_SURFACE_ROUTE_RHYTHM_PATH ?? "src/styles/route-rhythm.css";
const routeRhythmCss = readFileSync(routeRhythmPath, "utf8");
const surfaceCss = `${css}\n${shellCss}\n${routeRhythmCss}`;
const tokensPath = "src/styles/brand-tokens.json";
const tokens = JSON.parse(readFileSync(tokensPath, "utf8"));
const tokensCssPath = "src/styles/brand-tokens.css";
const tokensCss = readFileSync(tokensCssPath, "utf8");

const failures = [];

if (tokens.colors?.portfolio_bg !== "#D5D6D0") {
  failures.push(tokensPath + ": colors.portfolio_bg must map to Jose neutral-03 #D5D6D0.");
}

if (!tokensCss.includes("--bds-color-portfolio-bg: #d5d6d0;")) {
  failures.push(tokensCssPath + ": portfolio background projection must match #D5D6D0.");
}

const forbiddenFullBleedPatterns = [
  /box-shadow:\s*0\s+0\s+0\s+100vmax/gi,
  /clip-path:\s*inset\(0\s+-100vmax\)/gi
];

const forbiddenTargetSurfacePatterns = [
  /#fun-facts:target,[\s\S]*?background:\s*var\(--surface-feature\);/m,
  /html:has\(#fun-facts:target\),[\s\S]*?background:\s*var\(--surface-feature\);/m
];

for (const pattern of forbiddenTargetSurfacePatterns) {
  if (pattern.test(css)) {
    failures.push(cssPath + ": deep-link targets must preserve the Jose neutral page surface.");
  }
}

for (const pattern of forbiddenFullBleedPatterns) {
  const matches = [...css.matchAll(pattern)];
  for (const match of matches) {
    const line = css.slice(0, match.index).split("\n").length;
    failures.push(
      cssPath + ":" + line + ": forbidden full-bleed section background pattern found. Page sections must not create hidden viewport-wide bands."
    );
  }
}

const homeRouteCanvasRules = [...routeRhythmCss.matchAll(
  /html body:not\(\.skillsbar-demo\):has\(\.home-hero\)\s*\{([^}]*)}/g,
)];

if (homeRouteCanvasRules.length !== 2) {
  failures.push(
    routeRhythmPath +
      ": expected one desktop and one mobile homepage canvas rule so the Jose fade has an explicit responsive owner.",
  );
}

for (const [index, match] of homeRouteCanvasRules.entries()) {
  const declarationBlock = match[1];
  const viewport = index === 0 ? "desktop" : "mobile";
  const requiredDeclarations = [
    ["paper fallback", /background-color:\s*var\(--paper\);/],
    [
      "Jose fade",
      /background-image:\s*linear-gradient\(180deg,\s*var\(--surface-card\),\s*var\(--paper\)\);/,
    ],
    ["top alignment", /background-position:\s*top;/],
    ["single paint", /background-repeat:\s*no-repeat;/],
    ["viewport-wide sizing", /background-size:\s*100%\s+[^;]+;/],
  ];

  for (const [label, pattern] of requiredDeclarations) {
    if (!pattern.test(declarationBlock)) {
      failures.push(
        routeRhythmPath +
          `: homepage ${viewport} canvas must declare ${label}; one continuous fade must span navigation and hero.`,
      );
    }
  }
}

const transparentHomepageShellRules = [...routeRhythmCss.matchAll(
  /html body:not\(\.skillsbar-demo\):has\(\.home-hero\) \.site-header,\s*html body:not\(\.skillsbar-demo\):has\(\.home-hero\) \.header-inner\s*\{([^}]*)}/g,
)];

if (transparentHomepageShellRules.length !== 2) {
  failures.push(
    routeRhythmPath +
      ": expected one desktop and one mobile transparent homepage shell rule; nested header gradients create inset side rails.",
  );
}

for (const [index, match] of transparentHomepageShellRules.entries()) {
  if (!/background:\s*transparent;/.test(match[1])) {
    const viewport = index === 0 ? "desktop" : "mobile";
    failures.push(
      routeRhythmPath +
        `: homepage ${viewport} navigation and hero shells must be transparent so they cannot restart or inset the route fade.`,
    );
  }
}

if (/\.blog-about-card\s*{[^}]*max-width:\s*440px;/m.test(css)) {
  failures.push(
    cssPath + ": collapsed .blog-about-card max-width: 440px rule found. Blog author cards need an explicit two-column desktop layout."
  );
}

const forbiddenSecondLineTitleRules = [
  /\.h1-name\s+span:nth-child\(2\)\s*{/g,
  /\.home-hero\s+h1\s+span:nth-child\(2\)\s*{/g
];

for (const pattern of forbiddenSecondLineTitleRules) {
  const matches = [...css.matchAll(pattern)];
  for (const match of matches) {
    const line = css.slice(0, match.index).split("\n").length;
    failures.push(
      cssPath + ":" + line + ": forbidden second-line hero title override found. Hero title lines must share the same display scale through the shared h1 rule."
    );
  }
}

const compressedTagRowPattern = /\.tag-row\s*{[^}]*min-height:\s*26px;/g;
for (const match of css.matchAll(compressedTagRowPattern)) {
  const line = css.slice(0, match.index).split("\n").length;
  failures.push(
    cssPath + ":" + line + ": forbidden compressed .tag-row min-height found. All work tags should use the shared Jose-measured tag-row height token."
  );
}

const compressedStartLinkPattern =
  /\.start-links\s+a\s*{[^}]*font-size:\s*calc\(var\(--jp-fluid-rem\)\s*\*\s*0\.875\)/g;
for (const match of css.matchAll(compressedStartLinkPattern)) {
  const line = css.slice(0, match.index).split("\n").length;
  failures.push(
    cssPath + ":" + line + ": forbidden compressed .start-links link font size found. Start links should inherit the shared Jose body text scale."
  );
}

const monoForcedStartLinkTextPattern =
  /\.start-links\s+a\s+span:last-child\s*{[^}]*font-family:\s*["']?Geist Mono/g;
for (const match of css.matchAll(monoForcedStartLinkTextPattern)) {
  const line = css.slice(0, match.index).split("\n").length;
  failures.push(
    cssPath + ":" + line + ": forbidden mono-forced .start-links link text found. Start-link labels should inherit the shared Jose body text family."
  );
}

const inflatedHeroIntroPattern =
  /\.home-hero__intro\s*{[^}]*max-width:\s*none;[^}]*padding-right:\s*var\(--jp-half-gap\)/g;
for (const match of css.matchAll(inflatedHeroIntroPattern)) {
  const line = css.slice(0, match.index).split("\n").length;
  failures.push(
    cssPath + ":" + line + ": forbidden inflated .home-hero__intro layout found. The hero intro should keep the shared Jose-measured stack width instead of padding past it."
  );
}

const requiredPaperRules = [
  {
    name: "Homepage neutral route canvas",
    pattern: /body:has\(\.home-hero\)\s*{[\s\S]*?background:\s*var\(--paper\);[\s\S]*?}/m
  },
  {
    name: "Footer Jose gradient",
    pattern: /html body:not\(\.skillsbar-demo\) \.site-footer\s*{[\s\S]*?background:\s*linear-gradient\(180deg,\s*var\(--paper\),\s*var\(--surface-card\)\);[\s\S]*?}/m
  },
  {
    name: "Shared header gradient",
    pattern: /html body:not\(\.skillsbar-demo\) \.site-header,[\s\S]*?html body:not\(\.skillsbar-demo\) \.header\s*{[\s\S]*?background:\s*linear-gradient\(180deg,\s*var\(--surface-card\),\s*var\(--paper\)\);[\s\S]*?}/m
  }
];

for (const rule of requiredPaperRules) {
  if (!rule.pattern.test(surfaceCss)) {
    failures.push(`${cssPath} or ${shellCssPath}: missing required var(--paper) surface rule for ${rule.name}.`);
  }
}

if (failures.length > 0) {
  console.error("Page surface validation failed:");
  for (const failure of failures) {
    console.error("- " + failure);
  }
  process.exit(1);
}

console.log("Page surface validation passed: var(--paper) maps to Jose neutral-03 #D5D6D0.");
