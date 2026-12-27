import { readFileSync } from "node:fs";

const cssPath = process.env.PAGE_SURFACE_CSS_PATH ?? "src/styles/global.css";
const css = readFileSync(cssPath, "utf8");
const shellCssPath = process.env.PAGE_SURFACE_SHELL_CSS_PATH ?? "src/styles/shell.css";
const shellCss = readFileSync(shellCssPath, "utf8");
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

for (const pattern of forbiddenFullBleedPatterns) {
  const matches = [...css.matchAll(pattern)];
  for (const match of matches) {
    const line = css.slice(0, match.index).split("\n").length;
    failures.push(
      cssPath + ":" + line + ": forbidden full-bleed section background pattern found. Page sections must not create hidden viewport-wide bands."
    );
  }
}

const requiredPaperRules = [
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
  if (!rule.pattern.test(shellCss)) {
    failures.push(`${shellCssPath}: missing required var(--paper) surface rule for ${rule.name}.`);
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
