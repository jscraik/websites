// Draws the printed pieces that open Print and presentations: a letterhead, two business cards and a slide, to the same scale. Run it again after changing it:
//   node apps/brand/lab/print.mjs
// It writes packages/brand-kit/assets/opening-print.webp. The sizes are the ones in the guide.
import { photograph } from "./studio.mjs";

await photograph(`
const camera = lens(29.6, [-1.7, 13.4, 8.2], [-0.08, 0, 0.16]);
gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
const mm = 0.0205, pt = 0.3528; // One millimetre in the scene, and one point in millimetres.

// Many weak lights close together make one soft light, so the shadows blur as they leave the paper.
for (let i = 0; i < 8; i++) {
  const turn = i * 2.4, out = 1.05 * Math.sqrt(i + 0.5), sun = new T.DirectionalLight(0xffffff, 0.3);
  sun.position.set(-4 + Math.cos(turn) * out, 9, -3.4 + Math.sin(turn) * out); sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 20 }); sun.shadow.mapSize.set(1536, 1536); sun.shadow.radius = 9; sun.shadow.bias = -0.0006;
  scene.add(sun);
}
scene.add(new T.AmbientLight(0xffffff, 1.15));
const floor = add(new T.PlaneGeometry(30, 30), new T.ShadowMaterial({ color: c.ink, opacity: 0.7 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;

// A sheet drawn in millimetres, then laid flat at a height and an angle.
const sheet = (w, h, thick, base, paint, [x, y, z], turn, more = {}) => {
  const dots = 12, art = document.createElement("canvas"); art.width = w * dots; art.height = h * dots;
  const pen = art.getContext("2d"); pen.scale(dots, dots); pen.fillStyle = base; pen.fillRect(0, 0, w, h); paint(pen);
  const group = new T.Group(); group.position.set(x, y, z); group.rotation.set(more.tip ?? 0, turn, more.lean ?? 0); scene.add(group);
  const side = new T.MeshStandardMaterial({ color: more.edge ?? base, roughness: 0.8 });
  const face = more.lit ? new T.MeshBasicMaterial({ map: texture(art), toneMapped: false }) : new T.MeshStandardMaterial({ map: texture(art), roughness: 0.85 });
  const slab = add(more.round ? new RoundedBoxGeometry(w * mm + more.round * 2, thick, h * mm + more.round * 2, 8, Math.min(more.round, thick / 2)) : new T.BoxGeometry(w * mm, thick, h * mm), side, [0, 0, 0], group);
  slab.castShadow = slab.receiveShadow = true;
  const top = add(new T.PlaneGeometry(w * mm, h * mm), face, [0, thick / 2 + 0.002, 0], group); top.rotation.x = -Math.PI / 2; top.receiveShadow = !more.lit;
  return group;
};
const write = (pen, text, x, y, size, font, color, spacing = 0) => {
  // Drawn 20 times larger, then scaled down, so the font uses its shapes for headings and not those for tiny print.
  pen.save(); pen.translate(x, y); pen.scale(0.05, 0.05); pen.font = font.replace("*", size * 20 + "px"); pen.fillStyle = color; pen.letterSpacing = spacing * size * 20 + "px"; pen.fillText(text, 0, 0);
  const wide = pen.measureText(text).width / 20; pen.restore(); return x + wide;
};
const news = "500 * News", bold = "600 * Geist", plain = "400 * Geist", mark = "600 * News";
const name = (pen, x, y, size, font, color) => { for (const [text, tone] of [["br", color], ["AI", c.orange], ["nwav", color]]) x = write(pen, text, x, y, size, font, tone, -0.02); };

// The letterhead: A4, with 20 mm margins.
sheet(210, 297, 0.012, c.paper, (pen) => {
  name(pen, 20, 27, 8, bold, c.ink);
  pen.textAlign = "right"; write(pen, "23 December 2026", 190, 27, 11 * pt, plain, c.ink); pen.textAlign = "left";
  write(pen, "What changed, and what", 20, 62, 9.4, news, c.ink, -0.015); write(pen, "still needs a check", 20, 73, 9.4, news, c.ink, -0.015);
  ["I changed the package description. The local check passed", "against the edited files.", "", "The installed plugin still shows the old wording. Next,", "compare its version with the package I tested."].forEach((line, i) => write(pen, line, 20, 91 + i * 7.6, 12 * pt * 1.25, plain, c.ink));
  write(pen, "Jamie Scott Craik, jscraik.com", 20, 277, 10 * pt, plain, c.ink); write(pen, "1", 188, 277, 10 * pt, plain, c.ink);
}, [-1.72, 0.01, -0.12], 0.13);

// The slide, on a glossy screen.
const room = new T.Scene(); room.background = new T.Color(0.05, 0.05, 0.05);
const strip = new T.Mesh(new T.PlaneGeometry(3, 10), new T.MeshBasicMaterial({ color: new T.Color(5, 5, 5), side: T.DoubleSide })); strip.position.set(6, 6, -8); strip.lookAt(0, 0, 0); room.add(strip);
const shine = new T.PMREMGenerator(gl).fromScene(room, 0.01).texture, neuron = await picture("brainwav-screen.webp");
const screen = sheet(196, 110.25, 0.17, c.ink, (pen) => {
  pen.fillStyle = "#000"; pen.fillRect(0, 0, 110.25, 110.25); pen.drawImage(neuron, 5, 5, 100.25, 100.25);
  ["Check a", "skill before", "you run it."].forEach((line, i) => write(pen, line, 119, 45 + i * 15, 14.2, news, c.paper, -0.02));
}, [1.52, 0.42, -1.72], -0.1, { round: 0.1, lit: true, tip: 0.1 });
screen.children[0].material = new T.MeshPhysicalMaterial({ color: c.ink, roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.05, envMap: shine });

// Business cards: 85 by 55 mm. The orange ones are the reverse. They are drawn larger than the letter, so they can be read.
const big = 1.55, card = (paint, base, at, turn, more) => sheet(85 * big, 55 * big, 0.03, base, (pen) => { pen.scale(big, big); paint(pen); }, at, turn, more);
const reverse = (pen) => { write(pen, "Build with AI.", 5, 41.5, 8.2, news, c.ink, -0.02); write(pen, "Know what worked.", 5, 50, 8.2, news, c.ink, -0.02); };
card(reverse, c.orange, [-0.42, 0.04, 2.02], 0.3); card(reverse, c.orange, [-0.37, 0.075, 2.0], 0.23); card(reverse, c.orange, [-0.32, 0.11, 1.96], 0.16);
card((pen) => { name(pen, 5, 13, 14 * pt * 1.5, mark, c.ink); write(pen, "Jamie Scott Craik", 5, 44.6, 10 * pt * 1.2, plain, c.ink); write(pen, "jscraik.com", 5, 50, 10 * pt * 1.2, plain, c.ink); }, c.paper, [2.2, 0.3, 0.98], -0.13, { tip: 0.05, lean: 0.07 });
`, "opening-print.webp");
