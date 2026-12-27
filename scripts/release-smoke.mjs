import { readFile, writeFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";

const routes = new Map([
  ["/", "index.html"],
  ["/proof/", "proof/index.html"],
  ["/now/", "now/index.html"]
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

function isDocument(response) {
  const type = response.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase();
  return response.status === 200 && type === "text/html" && response.headers.get("cf-mitigated") !== "challenge";
}

async function checkRoute(origin, revision, route) {
  const response = await fetch(new URL(route, origin), {
    redirect: "manual",
    signal: AbortSignal.timeout(10_000)
  });
  if (!isDocument(response)) {
    await response.body?.cancel();
    const reason = response.headers.get("cf-mitigated") === "challenge" ? " (Cloudflare challenge)" : "";
    throw new Error(`${route}: expected HTTP 200 HTML, got HTTP ${response.status}${reason}`);
  }
  if (!(await response.text()).includes(marker(revision, route))) {
    throw new Error(`${route}: expected revision ${revision} on this route`);
  }
}

async function checkRoutes(origin, revision) {
  const results = await Promise.allSettled(
    [...routes.keys()].map((route) => checkRoute(origin, revision, route))
  );
  const failures = results.filter((result) => result.status === "rejected");
  if (failures.length) throw new Error(failures.map(({ reason }) => reason.message).join("\n"));
}

async function verify(check, attempts) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await check();
    } catch (error) {
      if (attempt === attempts) throw error;
      console.error(`Release smoke attempt ${attempt} failed:\n${error.message}`);
      await delay(2_000);
    }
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

const publicHost = "jscraik.com";

async function pagesResource(env, suffix) {
  const { CLOUDFLARE_ACCOUNT_ID: account, CLOUDFLARE_API_TOKEN: token, CLOUDFLARE_PAGES_PROJECT: name } = env;
  if (!account || !token || !name) throw new Error("Missing Cloudflare Pages configuration");
  const base = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(account)}`;
  const response = await fetch(`${base}/pages/projects/${encodeURIComponent(name)}${suffix}`, {
    headers: { Authorization: `Bearer ${token}` },
    redirect: "error",
    signal: AbortSignal.timeout(10_000)
  });
  if (!response.ok) throw new Error(`Cannot read Pages configuration (HTTP ${response.status})`);
  const data = await response.json().catch(() => null);
  if (data?.success !== true || !data.result) throw new Error("Invalid Pages API response");
  return data.result;
}

async function checkProject(env) {
  const project = await pagesResource(env, "");
  if (project.name !== env.CLOUDFLARE_PAGES_PROJECT || project.production_branch !== "main") {
    throw new Error("Expected the configured Pages project to use main as its production branch");
  }
  if (typeof project.subdomain !== "string" || !/^[a-z0-9-]+\.pages\.dev$/.test(project.subdomain)) {
    throw new Error("Expected the Pages project to have an assigned pages.dev domain");
  }
  const domain = await pagesResource(env, `/domains/${publicHost}`);
  const attached = Array.isArray(project.domains) && project.domains.some((host) => host === publicHost);
  if (domain.name !== publicHost || domain.status !== "active" || !attached) {
    throw new Error(`Expected ${publicHost} to be active on this Pages project`);
  }
  return project;
}

function matchesUpload(origin, subdomain, url) {
  const id = origin.hostname.split(".")[0];
  return /^[a-f0-9]{8}$/.test(id) && origin.href === `https://${id}.${subdomain}/` &&
    (url === origin.origin || url === origin.href);
}

function checkDeployment(project, revision, origin) {
  // latest_deployment can be a preview. Only the canonical deployment serves production.
  const deployment = project.canonical_deployment;
  const stage = deployment?.latest_stage;
  const metadata = deployment?.deployment_trigger?.metadata;
  if (deployment?.environment !== "production" || !matchesUpload(origin, project.subdomain, deployment.url)) {
    throw new Error("Expected the uploaded URL to be the current production deployment");
  }
  if (metadata?.branch !== "main" || metadata.commit_hash !== revision ||
      stage?.name !== "deploy" || stage.status !== "success") {
    throw new Error(`Expected a successful production deployment of main at ${revision}`);
  }
}

/** Return the public browser checklist only after verifying the current Pages deployment and its HTML. */
export async function verifyProduction(revision, origin, env = process.env) {
  checkDeployment(await checkProject(env), revision, origin);
  await checkRoutes(origin, revision);
  // Do not hand off a release superseded while its HTML was being checked.
  checkDeployment(await checkProject(env), revision, origin);
  const pages = [...routes.keys()].map((route) => `https://${publicHost}${route}  ${revision}:${route}`);
  return [
    "Before approving verify-live-pages, check each URL in a browser for direct HTTP 200 HTML.",
    "Compare the deployment-revision meta tag with the expected value on each page.",
    ...pages
  ].join("\n");
}

async function main([mode, revision, address, attemptCount = "1"]) {
  if (mode === "check-project") return console.log((await checkProject(process.env)).subdomain);
  if (!/^[0-9a-f]{40}$/.test(revision ?? "")) throw new Error("Expected a full Git SHA");
  if (mode === "stamp") return stamp(revision);
  const attempts = Number(attemptCount);
  if (!["verify", "verify-production"].includes(mode) || !Number.isInteger(attempts) || attempts < 1 || attempts > 5) {
    throw new Error("Use stamp SHA or verify/verify-production SHA ORIGIN [1–5 attempts]");
  }
  const origin = smokeOrigin(address);
  const production = mode === "verify-production";
  const check = production ? () => verifyProduction(revision, origin) : () => checkRoutes(origin, revision);
  const checklist = await verify(check, attempts);
  console.log(`Verified ${revision} across ${routes.size} routes at ${origin.origin}`);
  if (production) console.log(checklist);
}

if (import.meta.main) {
  await main(process.argv.slice(2)).catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
