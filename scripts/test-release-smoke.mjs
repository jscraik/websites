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

const execute = promisify(execFile);
const checker = fileURLToPath(new URL("release-smoke.mjs", import.meta.url));
const candidate = "a".repeat(40);
const previous = "b".repeat(40);
const files = new Map([
  ["/", "index.html"],
  ["/proof/", "proof/index.html"],
  ["/blog/", "blog/index.html"],
  ["/contact/", "contact/index.html"]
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
