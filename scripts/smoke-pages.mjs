import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const pages = [
  {
    route: "/",
    file: "index.html",
    includes: ["Jamie Scott Craik", "I find why developer tools fail and prove it, then check", "SkillsProof", "Skills SDK", "/work/skillsbar/", "/work/skills-sdk/", "/personal/jamie-developer.webp", 'aria-label="SkillsProof case study"', "Brand guide"]
  },
  {
    route: "/404",
    file: "404.html",
    includes: ["Page not found", "See my work", 'href="/" data-key="0"', 'aria-label="404 shortcuts"', "noindex, nofollow"]
  },
  {
    route: "/proof/",
    file: "proof/index.html",
    includes: ["Work you can <em>check</em>", "Skills SDK", "SkillsProof", "What you can check", "Not yet", "A smaller project", "CLI Tools"]
  },
  {
    route: "/now/",
    file: "now/index.html",
    includes: ["Looking for", "22 years in the British Army", "Squadron sergeant major", "Warrant Officer Class One", "University Campus North Lincolnshire", "June 2027"]
  },
  {
    route: "/demos/skillsbar/",
    file: "demos/skillsbar/index.html",
    includes: ["SkillsProof", "Every step. Every fault. <em>One glance.</em>", "Installed copy found", "Publication", "Runtime"]
  },
  {
    route: "/work/skillsbar/",
    file: "work/skillsbar/index.html",
    includes: ["SkillsProof", "My part", "How the fix was checked", "What isn’t finished", "Runtime: Stale", "/demos/skillsbar/"]
  },
  {
    route: "/work/skills-sdk/",
    file: "work/skills-sdk/index.html",
    includes: ["Skills SDK", "My part", "How the fix was checked", "What isn’t finished", "skill name has 65 characters"]
  },
  {
    route: "/work/cli-proof-series/",
    file: "work/cli-proof-series/index.html",
    includes: ["CLI Tools", "My part", "How the fix was checked", "What isn’t finished", "Would download 0, skip 0, fail 1"]
  }
];

// Jamie removed Contact, the blog, AI-native DevRel and Proof Log on 27 December 2026.
const absentPages = [
  { route: "/contact/", file: "contact/index.html" },
  { route: "/blog/", file: "blog/index.html" },
  { route: "/blog/rss.xml", file: "blog/rss.xml" },
  { route: "/articles/", file: "articles" },
  { route: "/work/ai-native-devrel/", file: "work/ai-native-devrel" },
  { route: "/work/brainwav-io/", file: "work/brainwav-io" }
];

const failures = [];

for (const page of pages) {
  const path = join("dist", page.file);

  if (!existsSync(path)) {
    failures.push(`${page.route}: missing dist artifact ${path}`);
    continue;
  }

  const html = readFileSync(path, "utf8");
  for (const expected of page.includes) {
    if (!html.includes(expected)) {
      failures.push(`${page.route}: expected text not found: ${expected}`);
    }
  }
}

for (const page of absentPages) {
  const path = join("dist", page.file);
  if (existsSync(path)) {
    failures.push(`${page.route}: removed, unpublished or externally routed pages must not generate ${path}`);
  }
}

const redirects = existsSync("dist/_redirects") ? readFileSync("dist/_redirects", "utf8").split("\n") : [];
for (const [from, to] of [["/contact", "/now/"], ["/work/brainwav-io", "/proof/"]]) {
  for (const address of [from, `${from}/`]) {
    if (!redirects.includes(`${address} ${to} 301`)) failures.push(`${address}: the old address must redirect to ${to}.`);
  }
}

const sitemap = readFileSync(join("dist", "sitemap.xml"), "utf8");
for (const match of sitemap.matchAll(/<loc\b[^>]*>([^<]+)<\/loc>/gi)) {
  let pathname;
  try {
    pathname = new URL(match[1].trim(), "https://jscraik.com").pathname;
  } catch {
    failures.push("/sitemap.xml: invalid loc URL.");
    continue;
  }
  if (["/404", "/404/", "/404.html"].includes(pathname)) {
    failures.push("/sitemap.xml: 404 recovery page must not be indexed.");
    break;
  }
}

if (failures.length > 0) {
  console.error("Smoke page checks failed:");
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exit(1);
}

console.log(`Smoke page checks passed for ${pages.length} generated routes.`);
