// Photographs a 3D scene in the brand's own colours and fonts, and saves it as a picture with a clear background.
// parcel.mjs and print.mjs each describe a scene. It runs in the browser, where T is three.js and c holds the colours.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import sharp from "sharp";
import { launchPatchedChrome } from "../../../scripts/lib/patched-chrome.mjs";
import { readDesign } from "../../../packages/brand-kit/scripts/theme.mjs";

const root = fileURLToPath(new URL("../../../", import.meta.url)), assets = path.join(root, "packages/brand-kit/assets");
const { ink, paper, blue, "ai-orange": orange } = readDesign().colors;
const types = { ".js": "text/javascript", ".svg": "image/svg+xml", ".webp": "image/webp", ".woff2": "font/woff2" };

const wrap = (scene) => `<!doctype html><link rel="icon" href="data:,"><style>
@font-face{font-family:News;src:url(/packages/brand-kit/assets/newsreader-variable.woff2);font-weight:200 800}
@font-face{font-family:Geist;src:url(/packages/brand-kit/assets/geist-variable.woff2);font-weight:100 900}
body{margin:0}</style><script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js"}}</script><script type="module">
import * as T from "three";
import { RoundedBoxGeometry } from "/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js";
const c = ${JSON.stringify({ ink, paper, blue, orange })}, W = 1480, H = 1400;
await Promise.all([document.fonts.load("500 100px News"), document.fonts.load("600 100px Geist"), document.fonts.load("400 100px Geist")]);
const gl = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
gl.setPixelRatio(2); gl.setSize(W, H); document.body.append(gl.domElement);
const scene = new T.Scene();
const lens = (angle, from, to) => { const camera = new T.PerspectiveCamera(angle, W / H, 1, 60); camera.position.set(...from); camera.lookAt(...to); return camera; };
const picture = async (name) => { const image = new Image(); image.src = "/packages/brand-kit/assets/" + name; await image.decode(); return image; };
const texture = (source) => { const map = new T.CanvasTexture(source); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 16; return map; };
const add = (shape, material, at = [0, 0, 0], to = scene) => { const m = new T.Mesh(shape, material); m.position.set(...at); to.add(m); return m; };
${scene}
gl.render(scene, camera); document.title = "done";
</script>`;

export async function photograph(scene, name) {
  const server = http.createServer((ask, reply) => {
    const url = decodeURIComponent(ask.url);
    if (url === "/") return reply.writeHead(200, { "content-type": "text/html" }).end(wrap(scene));
    const file = path.join(root, url);
    if (!/^\/(node_modules\/three|packages\/brand-kit\/assets)\//.test(url) || !file.startsWith(root) || !fs.existsSync(file)) return reply.writeHead(404).end();
    reply.writeHead(200, { "content-type": types[path.extname(file)] ?? "application/octet-stream" }).end(fs.readFileSync(file));
  }).listen(0, "127.0.0.1");
  await new Promise((ready) => server.once("listening", ready));
  const browser = await launchPatchedChrome(chromium);
  try {
    const tab = await browser.newPage({ viewport: { width: 1480, height: 1400 } });
    tab.on("pageerror", (error) => console.error(error.message)); tab.on("console", (line) => line.type() === "error" && console.error(line.text()));
    await tab.goto(`http://127.0.0.1:${server.address().port}/`);
    await tab.waitForFunction(() => document.title === "done", undefined, { timeout: 30000 });
    const data = await tab.evaluate(() => document.querySelector("canvas").toDataURL("image/png"));
    const drawn = await sharp(Buffer.from(data.split(",")[1], "base64")).resize(1480).png().toBuffer();
    const saved = await sharp(drawn).trim({ background: "#0000", threshold: 2 }).webp({ quality: 92, alphaQuality: 95 }).toFile(path.join(assets, name));
    console.log(`${name} ${saved.width} × ${saved.height}, ${Math.round(saved.size / 1024)} KB`);
  } finally { await browser.close(); server.close(); }
}
