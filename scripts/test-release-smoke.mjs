import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { once } from "node:events";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

import { verifyProduction } from "./release-smoke.mjs";

const execute = promisify(execFile);
const checker = fileURLToPath(new URL("release-smoke.mjs", import.meta.url));
const candidate = "a".repeat(40);
const previous = "b".repeat(40);
const files = new Map([
  ["/", "index.html"],
  ["/proof/", "proof/index.html"],
  ["/now/", "now/index.html"]
]);

async function artifact(root, revision) {
  const cwd = join(root, revision);
  for (const file of files.values()) {
    const path = join(cwd, "dist", file);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, "<!doctype html><html><head><title>Portfolio</title></head><body>Fixture</body></html>");
  }
  await execute(process.execPath, [checker, "stamp", revision], { cwd });
  return cwd;
}

async function responseFor(request, response, cwd, misroute) {
  const route = misroute && request.url === "/proof/" ? "/" : request.url;
  const file = files.get(route);
  if (!file) {
    response.writeHead(404).end();
    return;
  }
  const body = await readFile(join(cwd, "dist", file));
  response.writeHead(200, { "content-type": "text/html" }).end(body);
}

test("checks candidate, stale and restored revisions and rejects an HTTP 200 wrong route", async (t) => {
  const root = await mkdtemp(join(tmpdir(), "release-smoke-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const oldArtifact = await artifact(root, previous);
  const newArtifact = await artifact(root, candidate);
  let active = newArtifact;
  let misroute = false;
  const server = createServer((request, response) => {
    responseFor(request, response, active, misroute).catch(() => response.writeHead(500).end());
  });
  server.listen(0, "127.0.0.1");
  t.after(() => server.close());
  await once(server, "listening");
  const origin = `http://127.0.0.1:${server.address().port}`;
  const verify = (revision) => execute(process.execPath, [checker, "verify", revision, origin]);

  await verify(candidate);
  misroute = true;
  await assert.rejects(verify(candidate), /\/proof\/: expected revision/);
  misroute = false;
  active = oldArtifact;
  await assert.rejects(verify(candidate), /expected revision/);
  await verify(previous);
});

const productionURL = new URL("https://abcdef12.portfolio.pages.dev");
const env = {
  CLOUDFLARE_ACCOUNT_ID: "account",
  CLOUDFLARE_PAGES_PROJECT: "portfolio",
  CLOUDFLARE_API_TOKEN: "fixture-token"
};

function release() {
  return {
    name: "portfolio", production_branch: "main", subdomain: "portfolio.pages.dev",
    domains: ["portfolio.pages.dev", "jscraik.com"],
    canonical_deployment: {
      id: "abcdef12-1234-1234-1234-123456789abc", environment: "production",
      url: productionURL.origin,
      deployment_trigger: { metadata: { branch: "main", commit_hash: candidate } },
      latest_stage: { name: "deploy", status: "success" }
    }
  };
}

function cloudflare(t) {
  const fixture = {
    project: release(), domain: { name: "jscraik.com", status: "active" },
    paths: [], page: (path) => new Response(`<meta name="deployment-revision" content="${candidate}:${path}">`,
      { headers: { "content-type": "text/html; charset=utf-8" } })
  };
  t.mock.method(globalThis, "fetch", async (input, options) => {
    const url = new URL(input);
    if (url.origin === "https://api.cloudflare.com") return apiResponse(fixture, url, options);
    assert.equal(url.origin, productionURL.origin);
    assert.equal(options.redirect, "manual");
    assert.equal(new Headers(options.headers).has("authorization"), false);
    fixture.paths.push(url.pathname);
    return fixture.page(url.pathname);
  });
  return fixture;
}

function apiResponse(fixture, url, options) {
  const base = "/client/v4/accounts/account/pages/projects/portfolio";
  assert.equal(options.redirect, "error");
  assert.equal(new Headers(options.headers).get("authorization"), "Bearer fixture-token");
  if (fixture.failure) return fixture.failure();
  assert.ok([base, base + "/domains/jscraik.com"].includes(url.pathname));
  return Response.json({ success: true, result: url.pathname === base ? fixture.project : fixture.domain });
}

test("reads authenticated Pages metadata and checks all three production pages anonymously", async (t) => {
  const fixture = cloudflare(t);
  fixture.project.canonical_deployment.url = productionURL.href;
  fixture.project.latest_deployment = { environment: "preview", url: "https://baadf00d.portfolio.pages.dev" };
  const checklist = await verifyProduction(candidate, productionURL, env);
  assert.deepEqual(fixture.paths, [...files.keys()]);
  assert.match(checklist, /verify-live-pages/);
  const expected = [...files.keys()].map((path) => `https://jscraik.com${path}  ${candidate}:${path}`);
  assert.deepEqual(checklist.split("\n").filter((line) => line.startsWith("https://")), expected);
});

test("rejects an invalid project or domain list before reading any HTML", async (t) => {
  const fixture = cloudflare(t);
  for (const change of [
    { name: "other" }, { production_branch: "other" }, { domains: ["www.jscraik.com"] },
    { domains: ["jscraik.com.example", "notjscraik.com"] },
    { subdomain: "other.pages.dev" }, { subdomain: "portfolio.pages.dev.example" },
    { subdomain: ["portfolio.pages.dev"] }, { domains: "sub.jscraik.com" }, { canonical_deployment: null }
  ]) {
    fixture.project = { ...release(), ...change };
    await assert.rejects(verifyProduction(candidate, productionURL, env), /Pages|production/);
  }
  assert.deepEqual(fixture.paths, []);
});

test("rejects incomplete, preview and stale deployments before reading any HTML", async (t) => {
  const fixture = cloudflare(t);
  for (const change of [
    { environment: "preview" }, { url: "https://baadf00d.portfolio.pages.dev" },
    { latest_stage: { name: "deploy", status: "failure" } },
    { latest_stage: { name: "build", status: "success" } },
    { deployment_trigger: { metadata: { branch: "preview", commit_hash: candidate } } },
    { deployment_trigger: { metadata: { branch: "main", commit_hash: previous } } }
  ]) {
    fixture.project = release();
    Object.assign(fixture.project.canonical_deployment, change);
    await assert.rejects(verifyProduction(candidate, productionURL, env), /production/);
  }
  assert.deepEqual(fixture.paths, []);
});

test("requires both a deployment on the configured host and an active public domain", async (t) => {
  const fixture = cloudflare(t);
  for (const host of ["portfolio.pages.dev", "abcdef12.other.pages.dev", "abcdef12.portfolio.pages.dev.example"]) {
    const wrong = new URL("https://" + host);
    fixture.project.canonical_deployment.url = wrong.origin;
    await assert.rejects(verifyProduction(candidate, wrong, env), /production/);
  }
  fixture.project = release();
  for (const domain of [{ name: "jscraik.com", status: "pending" }, { name: "other.com", status: "active" }]) {
    fixture.domain = domain;
    await assert.rejects(verifyProduction(candidate, productionURL, env), /jscraik\.com/);
  }
  assert.deepEqual(fixture.paths, []);
});

test("rejects a deployment or domain that changed while the three documents were checked", async (t) => {
  const fixture = cloudflare(t);
  const page = fixture.page;
  for (const change of [
    () => { fixture.project.canonical_deployment.deployment_trigger.metadata.commit_hash = previous; },
    () => { fixture.domain.status = "pending"; }
  ]) {
    fixture.project = release();
    fixture.paths = [];
    fixture.page = (path) => { change(); return page(path); };
    await assert.rejects(verifyProduction(candidate, productionURL, env), /successful production|active/);
    assert.deepEqual(fixture.paths, [...files.keys()]);
  }
});

test("rejects Pages API failure without exposing response data", async (t) => {
  const fixture = cloudflare(t);
  for (const failure of [
    () => new Response("sensitive", { status: 403 }),
    () => Response.json({ success: false, result: release(), errors: ["sensitive"] }),
    () => new Response("sensitive malformed JSON")
  ]) {
    fixture.failure = failure;
    await assert.rejects(verifyProduction(candidate, productionURL, env),
      (error) => /Pages/.test(error.message) && !/fixture-token|sensitive/.test(error.message));
  }
  assert.deepEqual(fixture.paths, []);
});

test("never accepts a challenge, redirect, fallback, stale revision or non-HTML response", async (t) => {
  const fixture = cloudflare(t);
  const page = fixture.page;
  for (const bad of [
    () => new Response(null, { status: 403, headers: { "cf-mitigated": "challenge" } }),
    () => Response.redirect("https://jscraik.com/"),
    () => page("/"),
    () => new Response(`<meta name="deployment-revision" content="${previous}:/proof/">`,
      { headers: { "content-type": "text/html" } }),
    () => new Response(`<meta name="deployment-revision" content="${candidate}:/proof/">`)
  ]) {
    fixture.page = (path) => path === "/proof/" ? bad() : page(path);
    await assert.rejects(verifyProduction(candidate, productionURL, env), /\/proof\/: expected/);
  }
});

test("rejects a challenge or the wrong media type even with a 200 and matching marker", async (t) => {
  const fixture = cloudflare(t);
  const page = fixture.page;
  for (const [key, value] of [["cf-mitigated", "challenge"], ["content-type", "text/html-invalid"]]) {
    fixture.page = (path) => {
      const response = page(path);
      if (path === "/proof/") response.headers.set(key, value);
      return response;
    };
    await assert.rejects(verifyProduction(candidate, productionURL, env), /\/proof\/: expected/);
  }
});
