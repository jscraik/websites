// Draws the signed parcel for Positioning: a glossy Ink box, taped in orange and sealed with the icon. Run it again after changing it:
//   node apps/brand/lab/parcel.mjs
// It writes packages/brand-kit/assets/opening-positioning.webp.
import { photograph } from "./studio.mjs";

await photograph(`
const camera = lens(25, [-5.6, 5.1, 11.6], [0.05, -0.12, 0]);
// A dark room with a few white panels, so the gloss has something clean to reflect.
const room = new T.Scene(), panel = (w, h, at, power) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(power, power, power), side: T.DoubleSide })); m.position.set(...at); m.lookAt(0, 0, 0); room.add(m); };
room.background = new T.Color(0.035, 0.035, 0.035);
panel(2.4, 9, [5, 8, -6], 7); panel(1.1, 9, [7.5, 8, -4], 7); panel(2.2, 7, [9, 1.5, 5.5], 2.6); panel(1.4, 9, [-9, 3, 0.5], 4);
scene.environment = new T.PMREMGenerator(gl).fromScene(room, 0.012).texture;
const key = new T.DirectionalLight(0xffffff, 1.5); key.position.set(-4, 8, 7); scene.add(key);
const fill = new T.DirectionalLight(0xffffff, 1.7); fill.position.set(-2, 1.5, 10); scene.add(fill);
const gloss = (color, more = {}) => new T.MeshPhysicalMaterial({ color, roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.09, ...more });

const w = 4.1, h = 2.5, d = 2.9, r = 0.17, tapeAt = -1.2, tape = 0.74, lift = 0.022;
add(new RoundedBoxGeometry(w, h, d, 10, r), gloss(c.ink, { roughness: 0.5, clearcoatRoughness: 0.05 }));
// The tape follows the rounded edges, and stops part-way down the front, under the seal.
const outline = new T.Shape(), R = r + lift, y = h / 2 + lift, z = d / 2 + lift, end = 0.12;
outline.moveTo(-z, end); outline.lineTo(-z, y - R); outline.absarc(-z + R, y - R, R, Math.PI, Math.PI / 2, true);
outline.lineTo(z - R, y); outline.absarc(z - R, y - R, R, Math.PI / 2, 0, true); outline.lineTo(z, end); outline.lineTo(z - 0.06, end); outline.lineTo(z - 0.06, 0.6); outline.lineTo(-z + 0.06, 0.6); outline.lineTo(-z + 0.06, end);
const strip = add(new T.ExtrudeGeometry(outline, { depth: tape, bevelEnabled: false, curveSegments: 24 }), gloss(c.orange, { roughness: 0.45, envMapIntensity: 0.55 }));
strip.rotation.y = -Math.PI / 2; strip.position.set(tapeAt + tape / 2, 0, 0);

// The seal: the icon, with its ring and centre as glossy pieces.
const seal = (radius, thick, color, front, more) => { const s = new T.Shape().absarc(0, 0, radius - 0.03, 0, Math.PI * 2); const m = add(new T.ExtrudeGeometry(s, { depth: thick, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 6, curveSegments: 96 }), gloss(color, { envMapIntensity: 0.6, ...more }), [tapeAt, end - 0.05, front]); return m; };
const face = d / 2 + 0.02, size = 0.78, unit = size / 32; // The icon is 64 units wide, and the seal is a circle cut from it.
seal(size, 0.05, c.ink, face);
// The branches come from the icon itself, so the two always match. The ring and its centre are raised on top.
const art = await picture("brainwav-icon.svg");
const cut = document.createElement("canvas"); cut.width = cut.height = 1024; const cutter = cut.getContext("2d");
cutter.beginPath(); cutter.arc(512, 512, 488, 0, Math.PI * 2); cutter.clip(); cutter.drawImage(art, 0, 0, 1024, 1024);
const branches = new T.CanvasTexture(cut); branches.colorSpace = T.SRGBColorSpace; branches.anisotropy = 16;
add(new T.PlaneGeometry(size * 2, size * 2), new T.MeshBasicMaterial({ map: branches, transparent: true, toneMapped: false }), [tapeAt, end - 0.05, face + 0.084]);
seal(16.3 * unit, 0.09, c.blue, face); seal(11.7 * unit, 0.1, c.ink, face); seal(7 * unit, 0.14, c.orange, face);

// The label is printed straight on the box, in the brand's own fonts.
const print = document.createElement("canvas"); print.width = 2048; print.height = 1024; const pen = print.getContext("2d");
pen.fillStyle = c.paper; pen.font = "500 392px News"; pen.letterSpacing = "-9px"; pen.fillText("Skills SDK", 20, 470);
pen.font = "600 212px Geist"; pen.letterSpacing = "-4px"; let x = 32;
for (const [text, tone] of [["by br", c.paper], ["AI", c.orange], ["nwav", c.paper]]) { pen.fillStyle = tone; pen.fillText(text, x, 800); x += pen.measureText(text).width; }
const map = new T.CanvasTexture(print); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 16;
add(new T.PlaneGeometry(2.42, 1.21), new T.MeshBasicMaterial({ map, transparent: true, toneMapped: false }), [0.83, -0.46, d / 2 + 0.004]);

// A soft shadow on the floor.
const floor = document.createElement("canvas"); floor.width = floor.height = 1024; const soft = floor.getContext("2d");
for (const [blur, grow, strength] of [[60, 10, 0.6], [22, 0, 0.85]]) { soft.filter = "blur(" + blur + "px)"; soft.globalAlpha = strength; soft.fillStyle = "#fff"; const a = w * 85 + grow, b = d * 85 + grow; soft.fillRect(512 - a, 512 - b, a * 2 + 24, b * 2); }
const shadow = new T.CanvasTexture(floor); shadow.colorSpace = T.SRGBColorSpace;
const shade = add(new T.PlaneGeometry(6.024, 6.024), new T.MeshBasicMaterial({ color: c.ink, map: shadow, transparent: true, depthWrite: false }), [0, -h / 2 - 0.01, 0]);
shade.rotation.x = -Math.PI / 2;
`, "opening-positioning.webp");
