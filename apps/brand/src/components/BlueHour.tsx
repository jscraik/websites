import { memo } from "react"
import { progress, type Exposure } from "./story-shots"

const blue = "var(--bw-blue)", ink = "var(--bw-deep)", paper = "var(--bw-paper)", orange = "var(--bw-ai-orange)"
const noise = (i: number) => Math.sin(i * 42.17) * Math.cos(i * 34.7)
const hills = [
  [225, 157, 185, 127, 178, 194, 151, 190, 210, 189, 157, 218, 170],
  [211, 243, 213, 182, 212, 254, 218, 200, 249, 203, 224, 181, 206],
  [200, 218, 247, 250, 279, 253, 271, 285, 267, 240, 254, 239, 198],
]

function profile(heights: number[], layer: number) {
  let d = "M0 348"
  for (let x = 0; x < 960; x += 3) {
    const k = Math.floor(x / 80)
    const rise = (heights[k+1] - heights[k]) * (x % 80) / 80
    const grain = 5 * noise(x + layer) + 3 * Math.sin(x * .09) + 1.5 * Math.cos(x * .29)
    d += "L" + x + " " + Math.round(heights[k] + rise + grain)
  }
  return d + "L960 " + heights.at(-1) + "V348Z"
}

const ridges = hills.map(profile)
const flecks = Array.from({ length: 90 }, (_, i) => i)
const windows = [685, 422, 463, 512, 578, 619, 746, 809, 852]

function Dusk() {
  return <defs>
    <linearGradient id="dusk-sky" x2="0" y2="1">
      <stop stopColor={ink} /><stop offset=".34" stopColor={blue} />
      <stop offset=".58" stopColor={paper} /><stop offset=".72" stopColor={blue} />
      <stop offset="1" stopColor={ink} />
    </linearGradient>
    <radialGradient id="dusk-haze"><stop stopColor={paper} stopOpacity=".62" /><stop offset="1" stopColor={paper} stopOpacity="0" /></radialGradient>
    <radialGradient id="dusk-lamp"><stop stopColor={orange} /><stop offset="1" stopColor={orange} stopOpacity="0" /></radialGradient>
  </defs>
}

const Sky = memo(function Sky() {
  return <>
    <Dusk /><rect width="960" height="540" fill="url(#dusk-sky)" />
    {flecks.map(i => <circle key={i} cx={i * 78.137 % 960} cy={77 + 75 * noise(i)} r={.6 + i % 4 * .22} fill={paper} opacity=".8" />)}
    <circle cx="247" cy="82" r="93" fill="url(#dusk-haze)" /><circle cx="247" cy="82" r="27" fill={paper} />
    <g id="dusk-ridges" fill={ink}>
      {ridges.map((d, i) => <path key={i} d={d} opacity={.25 + i * .18} />)}
    </g>
    <use href="#dusk-ridges" transform="translate(0 556.8) scale(1 -.6)" opacity=".58" />
  </>
})

const Bank = memo(function Bank() {
  return <>
    <g id="dusk-bank" fill={ink}>
      <path d="M0 235Q67 238 166 308L410 348H0ZM285 348Q335 330 510 326T960 311V348Z" />
      {windows.map(x => <path key={x} d={`M${x-18} 339v-24l17-13 20 13v24Z`} />)}
    </g>
    <use href="#dusk-bank" transform="translate(0 556.8) scale(1 -.6)" opacity=".6" />
  </>
})

function reflection(count: number) {
  return flecks.slice(0, count).map(i => {
    const width = (noise(i + 3) + 1.2) * (3 + i * .14)
    return `M${(noise(i)*i*.44-width/2).toFixed(1)} ${2*i}h${width.toFixed(1)}`
  }).join("")
}

const lamp = reflection(44), moon = reflection(85)
function Light({ x, level }: { x: number; level: number }) {
  return <g transform={`translate(${x} 322)`} opacity={level} fill={orange}>
    <circle r="30" fill="url(#dusk-lamp)" opacity=".62" />
    <rect x="-7" y="-6" width="14" height="12" /><path d="M0 -6V6" stroke={ink} />
    <path transform="translate(0 29)" d={lamp} stroke={orange} strokeWidth="1.6" opacity=".85" />
  </g>
}

// Build the shoreline once. Leave a clear channel between the two reflections.
function fir(i: number) {
  const x = Math.round(i * 7 % 308 + 4 * noise(i)), y = Math.round(381 + x * .49)
  const h = 12 + (1 + noise(i)) * (310 - x) * .21
  const scale = `scale(${(.19 + h / 125).toFixed(2)} ${(h / 100).toFixed(2)})`
  return <use key={i} href="#dusk-fir" transform={`translate(${x} ${y}) ${scale}`} />
}

const Shore = memo(function Shore() {
  return <g fill={ink}>
    <defs><path id="dusk-fir" d="M0 -100L-8 -69l5 -3 -11 25 7 -3 -13 28 9 -3 -13 22 21 -4v35h6V-7l19 5 -14 -24 11 6 -13 -30 8 4 -11 -26 5 4Z" /></defs>
    <path d={moon} transform="translate(247 354) scale(1.6 1)" stroke={paper} opacity=".7" />
    <path d="M0 366L100 406 197 458 492 540H0ZM960 404L811 468 620 540H960Z" />
    {flecks.slice(0, 44).map(fir)}
    <g transform="translate(960 38) scale(-1 1)">{flecks.slice(44).map(fir)}</g>
  </g>
})

export function BlueHour({ ms, setting }: Exposure) {
  const t = progress(ms / 6000)
  return <>
    <Sky />
    <ellipse cx={322 + 133 * t} cy="246" rx="396" ry="45" fill="url(#dusk-haze)" />
    <ellipse cx={663 - 108 * t} cy="288" rx="356" ry="22" fill="url(#dusk-haze)" opacity=".6" />
    <Bank />
    {windows.slice(0, setting).map(x => <Light key={x} x={x} level={progress((t - .3) * 3)} />)}
    <Shore />
  </>
}
