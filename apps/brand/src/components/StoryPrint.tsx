import { ringSurface } from "./ring-print"
import { plateOffset, slipPosition, slips, type Exposure, type Story } from "./story-shots"
import { BlueHour } from "./BlueHour"

const paper = "var(--bw-paper)", ink = "var(--bw-ink)", blue = "var(--bw-blue)", orange = "var(--bw-ai-orange)"

// Sample the same relief as the coded ring. Each dot belongs to one of two printing plates.
function plates() {
  const { tones } = ringSurface(16, 80)
  const paths = ["", ""]
  tones.forEach((tone, i) => {
    if (tone <= 0) return
    const x = i % 80 - 40, y = Math.floor(i / 80) - 30
    const radius = Math.round(1 + 4.5 * (1 - Math.min(1, tone / 1.48)))
    const r = radius + " " + radius
    paths[Number(x + y * .5 < 0)] += "M" + (x * 9 + 4) + " " + (y * 9 + 4 - radius) + "a" + r + " 0 1 1-.1 0z"
  })
  return paths
}

const [keyPlate, bluePlate] = plates()
const corners = [[64, 60], [896, 60], [64, 480], [896, 480]]

function Register() {
  return <g fill="none" stroke={ink} strokeWidth="2">
    {corners.map(([x, y]) => <g key={x + "-" + y} transform={`translate(${x} ${y})`}>
      <path d="M-20 0h40M0-20v40" /><circle r="12" />
    </g>)}
  </g>
}

function ScreenPrint({ ms, setting }: Exposure) {
  const offset = plateOffset(ms, setting)
  return <>
    <rect width="960" height="540" fill={paper} />
    <Register />
    <g transform="translate(480 270)">
      <path d={keyPlate} fill={ink} />
      <path d={bluePlate} transform={`translate(${offset} 0)`} fill={blue} />
      <circle r="54" fill={orange} />
    </g>
  </>
}

function Stock() {
  return <defs>
    <filter id="slip-shade" x="-10%" y="-25%" width="120%" height="160%">
      <feDropShadow dx="4" dy="8" stdDeviation="6" floodColor={ink} floodOpacity=".35" />
    </filter>
    <pattern id="slip-grain" patternUnits="userSpaceOnUse" width="81" height="59">
      <path d="M3 7l4 -1m23 12l2 1m30 7l6 -2m-42 18h3m-18 13l6 1m41 -8l4 1m7 -42h5" stroke={ink} opacity=".12" />
      <path d="M4 29h5m42 -19h4m-21 22l3 1m24 -2h4m-21 22l2 -1m29 -2h3" stroke={paper} opacity=".4" />
    </pattern>
  </defs>
}

const stock = [paper, ink, orange]
const tear = Array.from({ length: 90 }, (_, i) => `L${720 - 8*i} ${120 + Math.round(2*Math.sin(i*43))}`).join("")

function Slip({ index, text }: { index: number; text: string }) {
  const colour = index === 1 ? paper : ink
  return <g fill={colour} filter="url(#slip-shade)">
    <path d={`M0 0H686L720 34V120${tear}H0Z`} fill={stock[index]} />
    <rect y="34" width="720" height="84" fill="url(#slip-grain)" />
    <path d="M686 0v34h34" opacity=".26" />
    <path d="M100 0v120" stroke={colour} strokeWidth="2" strokeDasharray="5 6" opacity=".55" />
    <text x="28" y="76" fontFamily="var(--bw-mono)" fontSize="40">0{index+1}</text>
    <text x="132" y="76" fontFamily="var(--bw-sans)" fontSize="43" fontWeight="550">{text}</text>
  </g>
}

function PaperCutout({ ms, setting }: Exposure) {
  return <>
    <rect width="960" height="540" fill={blue} /><Stock />
    <rect width="960" height="540" fill="url(#slip-grain)" />
    {slips.map((text, i) => {
      const travel = 1 - slipPosition(ms, setting, i)
      const x = [84, 146, 110][i] - (i === 0 ? 658 : 940) * travel
      const y = [60, 210, 360][i]
      return <g key={text} transform={`translate(${x} ${y}) rotate(${[-3, 2, -1][i] + 8 * travel} 360 60)`}>
        <Slip index={i} text={text} />
      </g>
    })}
  </>
}

const scenes = { Identity: ScreenPrint, Process: PaperCutout, Personal: BlueHour }

export function StoryPrint({ role, alt, ...exposure }: Exposure & { role: Story; alt: string }) {
  const Scene = scenes[role]
  return <svg viewBox="0 0 960 540" width="960" height="540" role="img" aria-label={alt}>
    <Scene {...exposure} />
  </svg>
}
