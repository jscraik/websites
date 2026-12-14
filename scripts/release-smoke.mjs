import { readFile, writeFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";

const routes = new Map([
  ["/", "index.html"],
  ["/proof/", "proof/index.html"],
  ["/blog/", "blog/index.html"],
  ["/contact/", "contact/index.html"]
]);

function marker(revision, route) {
  return `<meta name="deployment-revision" content="${revision}:${route}">`;
}

async function stamp(revision) {
  for (const [route, file] of routes) {
    const path = `dist/${file}`;
    const html = await readFile(path, "utf8");
    if (!html.includes("</head>") || html.includes('name="deployment-revision"')) {
      throw new Error(`${path}: expected an unstamped HTML document`);
    }
    await writeFile(path, html.replace("</head>", `${marker(revision, route)}</head>`));
  }
}

async function checkRoute(origin, revision, route) {
  const response = await fetch(new URL(route, origin), {
    redirect: "manual",
    signal: AbortSignal.timeout(10_000)
  });
  if (response.status !== 200 || !response.headers.get("content-type")?.startsWith("text/html")) {
    await response.body?.cancel();
    throw new Error(`${route}: expected HTTP 200 HTML, got HTTP ${response.status}`);
  }
  if (!(await response.text()).includes(marker(revision, route))) {
    throw new Error(`${route}: expected revision ${revision} on this route`);
  }
}

async function verify(origin, revision, attempts) {
  for (let attempt = 1; ; attempt += 1) {
    const results = await Promise.allSettled(
      [...routes.keys()].map((route) => checkRoute(origin, revision, route))
    );
    const failures = results.filter((result) => result.status === "rejected");
    if (failures.length === 0) return;
    const detail = failures.map(({ reason }) => reason.message).join("\n");
    if (attempt === attempts) throw new Error(detail);
    console.error(`Release smoke attempt ${attempt} failed:\n${detail}`);
    await delay(2_000);
  }
}

function smokeOrigin(value) {
  const origin = new URL(value);
  const local = origin.protocol === "http:" && origin.hostname === "127.0.0.1";
  if ((!local && origin.protocol !== "https:") || origin.origin !== value) {
    throw new Error("Provide an HTTPS origin or a loopback test origin");
  }
  return origin;
}

async function checkProject() {
  const { CLOUDFLARE_ACCOUNT_ID: account, CLOUDFLARE_API_TOKEN: token,
    CLOUDFLARE_PAGES_PROJECT: project } = process.env;
  const url = new URL("https://api.cloudflare.com");
  url.pathname = `/client/v4/accounts/${encodeURIComponent(account)}/pages/projects/${encodeURIComponent(project)}`;
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    redirect: "error",
    signal: AbortSignal.timeout(10_000)
  });
  if (!response.ok) throw new Error(`Cannot read Pages project (HTTP ${response.status})`);
  const result = await response.json();
  if (!result.success || result.result?.name !== project || result.result?.production_branch !== "main") {
    throw new Error("Expected the configured Pages project to use main as its production branch");
  }
  const subdomain = result.result.subdomain;
  if (!/^[a-z0-9-]+\.pages\.dev$/.test(subdomain ?? "")) {
    throw new Error("Expected the Pages project to have an assigned pages.dev domain");
  }
  console.log(subdomain);
}

async function main([mode, revision, address, attemptCount = "1"]) {
  if (mode === "check-project") return checkProject();
  if (!/^[0-9a-f]{40}$/.test(revision ?? "")) throw new Error("Expected a full Git SHA");
  if (mode === "stamp") return stamp(revision);
  const attempts = Number(attemptCount);
  if (mode !== "verify" || !Number.isInteger(attempts) || attempts < 1 || attempts > 5) {
    throw new Error("Use stamp SHA or verify SHA ORIGIN [1–5 attempts]");
  }
  const origin = smokeOrigin(address);
  await verify(origin, revision, attempts);
  console.log(`Verified ${revision} across ${routes.size} routes at ${origin.origin}`);
}

await main(process.argv.slice(2)).catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
