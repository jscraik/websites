import { cues, lastFrame, wave, words, type Treatment } from "./kinetic-type"

type Print = { frame: number; setting: number }
const lines = Array.from({ length: 18 }, (_, i) => i)
const phrase = words.join(" ")

function Ribbon({ frame, setting }: Print) {
  return <>
    <defs><path id="type-curve" d={wave(frame, setting)} /></defs>
    <g fill="none" stroke="var(--bw-blue)">
      {lines.map(i => <use key={i} href="#type-curve" y={i * 11 - 264} strokeWidth={.8 + i * .12} />)}
      {lines.map(i => <use key={i} href="#type-curve" y={i * 11 + 99} strokeWidth={2.8 - i * .12} />)}
      <use href="#type-curve" strokeWidth="150" y="16" stroke="var(--bw-ai-orange)" />
      <use href="#type-curve" strokeWidth="150" stroke="var(--bw-paper)" />
    </g>
    <text fontSize="85" dy="25" fill="var(--bw-ink)">
      <textPath href="#type-curve" startOffset="50%">{phrase}</textPath>
    </text>
  </>
}

function PrintedRings({ frame, setting }: Print) {
  const phase = frame / lastFrame * 2 * Math.PI
  const x = 480 + 268 * Math.cos(phase), y = 240 + 91 * Math.sin(phase)
  return <g clipPath="url(#type-letters)">
    <radialGradient id="type-inks" gradientUnits="userSpaceOnUse" cx={x} cy={y} r={setting * 2} spreadMethod="repeat">
      <stop offset=".5" stopColor="var(--bw-blue)" />
      <stop offset=".5" stopColor="var(--bw-paper)" />
    </radialGradient>
    <rect width="960" height="480" fill="url(#type-inks)" />
    <circle cx={x} cy={y} r="92" fill="var(--bw-ai-orange)" />
  </g>
}

function Mask(props: Print) {
  return <>
    <defs>
      <clipPath id="type-letters"><text fontSize="152" fontWeight="650">
        <tspan x="480" y="212">{words.slice(0, 2).join(" ")}</tspan>
        <tspan x="480" y="366">{words[2]}</tspan>
      </text></clipPath>
    </defs>
    <PrintedRings {...props} />
  </>
}

function Pulse({ marks, index, on }: { marks: number[]; index: number; on: boolean }) {
  const start = marks[index], length = marks[index + 1] - start
  const width = 816 / lastFrame
  return <g stroke={on ? "var(--bw-ai-orange)" : "var(--bw-blue)"} strokeWidth="4">
    {Array.from({ length }, (_, i) => {
      const x = 72 + width * (start + i + .5)
      const height = 2 + Math.sin(Math.PI * i / length) ** 2 * (38 + 22 * Math.cos(i * 2))
      return <path key={i} d={`M${x} ${307 - height}v${2 * height}`} />
    })}
  </g>
}

function Rhythm({ frame, setting }: Print) {
  const marks = cues(setting)
  const active = words.findLastIndex((_, i) => frame >= marks[i])
  const x = 72 + 816 * frame / lastFrame
  return <>
    <text x="480" y="204" fontSize="85">{words.map((word, i) =>
      <tspan key={word} fill={i === active ? "var(--bw-ai-orange)" : "var(--bw-paper)"}
        textDecoration={i === active ? "underline" : "none"}>
        {i ? " " : ""}{word}
      </tspan>)}</text>
    {words.map((word, i) => <Pulse key={word} marks={marks} index={i} on={i === active} />)}
    <path d={`M${x} 231v152`} stroke="var(--bw-paper)" strokeWidth="3" />
  </>
}

const prints = { Path: Ribbon, Mask, Rhythm }

export function TypePrint({ mode, ...props }: Print & { mode: Treatment }) {
  const Art = prints[mode]
  return <svg role="img" aria-label={phrase} viewBox="0 0 960 480" textAnchor="middle" width="960" height="480"
    fontFamily="var(--bw-heading)" fontWeight="var(--bw-heading-weight)" letterSpacing="-1" wordSpacing="6">
    <Art {...props} />
  </svg>
}
