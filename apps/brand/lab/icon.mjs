// Draws the brAInwav icon: the ring, with the neuron from the supplied artwork faint behind it. Run it again after changing it:
//   node apps/brand/lab/icon.mjs
// It writes brainwav-icon.svg and brainwav-icon-small.svg in packages/brand-kit/assets, and brainwav-screen.webp, the artwork for screens.
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { readDesign } from "../../../packages/brand-kit/scripts/theme.mjs";

const assets = fileURLToPath(new URL("../../../packages/brand-kit/assets/", import.meta.url));
const { ink, blue, "ai-orange": orange } = readDesign().colors;
// Points follow the supplied 1024 px picture: [x, y, width]. "fine" ones are left out of the small drawing. The short branch at the upper left is left out of both: the ring hides all but its tip.
const B=[
 {p:[[565,520,150],[606,445,74],[642,372,44],[657,300,34]]},
 {p:[[657,300,34],[652,245,24],[634,190,17],[629,92,7]]},
 {p:[[657,300,34],[692,232,24],[726,165,16],[764,96,7]]},
 {p:[[634,196,15],[598,156,9],[552,146,4]],fine:1},
 {p:[[575,520,130],[640,482,62],[705,456,38],[765,426,30]]},
 {p:[[765,426,30],[800,376,20],[832,318,14],[868,250,6]]},
 {p:[[765,426,30],[825,433,20],[900,410,13],[972,376,6]]},
 {p:[[822,434,14],[860,452,9],[920,482,4]],fine:1},
 {p:[[570,545,140],[628,612,64],[700,682,40],[782,730,30]]},
 {p:[[782,730,30],[850,742,18],[915,746,12],[982,738,6]]},
 {p:[[782,730,30],[832,788,20],[850,845,13],[846,922,6]]},
 {p:[[550,545,150],[575,640,66],[612,710,42],[650,772,32]]},
 {p:[[650,772,32],[661,828,20],[656,915,7]]},
 {p:[[650,772,32],[706,798,18],[766,856,6]]},
 {p:[[550,530,150],[478,576,58],[390,592,40],[262,572,32],[130,628,22],[8,758,8]]},
];
const at=(P,t)=>{const n=P.length-1,i=Math.min(n-1,Math.floor(t*n)),u=t*n-i,g=k=>P[Math.max(0,Math.min(n,k))];return [0,1,2].map(d=>{const a=g(i-1)[d],b=g(i)[d],c=g(i+1)[d],e=g(i+2)[d];return .5*(2*b+(c-a)*u+(2*a-5*b+4*c-e)*u*u+(3*b-a-3*c+e)*u*u*u)})};
const limb=(P,w)=>{const L=[],R=[],N=36;for(let i=0;i<=N;i++){const t=i/N,[x,y,v]=at(P,t),a=at(P,Math.max(0,t-.01)),b=at(P,Math.min(1,t+.01)),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,h=Math.max(1,w(v))/2,nx=-(b[1]-a[1])/l*h,ny=(b[0]-a[0])/l*h;L.push([x+nx,y+ny]);R.unshift([x-nx,y-ny])}const e=P[P.length-1];return `<path d="M${[...L,...R].map(p=>p.map(v=>Math.round(v)).join(" ")).join("L")}Z"/><circle cx="${e[0]}" cy="${e[1]}" r="${Math.round(w(e[2])/2)}"/>`};
const body=(small)=>B.filter(b=>!small||!b.fine).map(b=>limb(b.p,small?v=>v>=100?v:v*.72+26:v=>v*1.15+7)).join("");

const ring = 14, line = 4.6, centre = 7;
const icon = (small, note) => `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 64 64">
  <!-- ${note} -->
  <radialGradient id="glow"><stop offset=".55" stop-color="${blue}" stop-opacity="0"/><stop offset=".76" stop-color="${blue}" stop-opacity=".5"/><stop offset="1" stop-color="${blue}" stop-opacity="0"/></radialGradient>
  <clipPath id="tile"><rect width="64" height="64" rx="14"/></clipPath>
  <rect width="64" height="64" rx="14" fill="${ink}"/>
  <circle cx="32" cy="32" r="${ring * 1.55}" fill="url(#glow)"/>
  <g clip-path="url(#tile)"><g fill="${blue}" opacity="${small ? 0.7 : 0.62}" transform="translate(32.5 32) scale(.069) translate(-560 -532)">${body(small)}</g></g>
  <circle cx="32" cy="32" r="${ring}" fill="${ink}" stroke="${blue}" stroke-width="${line}"/>
  <circle cx="32" cy="32" r="${centre}" fill="${orange}"/>
</svg>
`;
writeFileSync(`${assets}brainwav-icon.svg`, icon(false, "The brAInwav icon from 96 px up: the ring, with the neuron faint behind it."));
writeFileSync(`${assets}brainwav-icon-small.svg`, icon(true, "The brAInwav icon from 32 to 95 px, with fewer and thicker branches. Below 32 px, use tab-icon.svg."));

// The supplied artwork has a faint grey line down its left edge. This copy repeats the next column over it, and is saved
// almost without loss, because ordinary compression breaks the dark glow into squares. The supplied file is not changed.
const { data, info } = await sharp(`${assets}brainwav.png`).removeAlpha().raw().toBuffer({ resolveWithObject: true });
for (let y = 0; y < info.height; y++) data.copy(data, y * info.width * 3, y * info.width * 3 + 3, y * info.width * 3 + 6);
await sharp(data, { raw: info }).webp({ nearLossless: true, quality: 60, effort: 6 }).toFile(`${assets}brainwav-screen.webp`);
