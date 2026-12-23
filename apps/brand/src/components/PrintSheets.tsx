import { useState } from "react"
import { Button } from "@brainwav/brand-kit/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@brainwav/brand-kit/ui/toggle-group"

// Every sheet is drawn from the guide's own sizes: cards and the letter in millimetres, slides in points.
const pt = 0.3528
type Sheet = { label: string; w: number; h: number; clear: number; size: string; unit: number; field?: string; draw: React.ReactNode }
const news = { fontFamily: "var(--bw-heading)", fontWeight: 600, letterSpacing: "-.02em" }, geist = { fontFamily: "var(--bw-sans)" }
const Name = (props: React.SVGProps<SVGTextElement>) => <text {...props}>br<tspan fill="var(--bw-ai-orange)">AI</tspan>nwav</text>
const lines = (text: string[], x: number, y: number, step: number) => text.map((line, index) => <tspan key={line} x={x} y={y + index * step}>{line}</tspan>)

const kinds: Record<string, { says: string; sheets: Sheet[] }> = {
  Card: {
    says: "Name 14 pt, contact 10 pt, and 5 mm clear inside the edge. The working line goes on the back.",
    sheets: [
      { label: "Front", w: 85, h: 55, clear: 5, size: "85 × 55 mm", unit: 1, draw: <><Name x="5.8" y={5.9 + 14 * pt * 0.72} fontSize={14 * pt} style={news} /><text fontSize={10 * pt} style={geist}>{lines(["Jamie Scott Craik", "jscraik.com"], 5.8, 43.6, 4.9)}</text></> },
      { label: "Back", w: 85, h: 55, clear: 5, size: "85 × 55 mm", unit: 1, field: "ai-orange", draw: <text fontSize="7.7" style={{ ...news, fontWeight: 500 }}>{lines(["Build with AI.", "Know what worked."], 5.8, 39.2, 8.8)}</text> },
    ],
  },
  Letter: {
    says: "Body 11 to 12 pt, with 20 mm margins. Wordmark top left, date top right, contact and page number at the foot.",
    sheets: [{ label: "A4 letterhead", w: 210, h: 297, clear: 20, size: "210 × 297 mm", unit: 2.1, draw: <>
      <Name x="21.5" y="28.5" fontSize="8" style={{ ...geist, fontWeight: 600 }} /><text x="188.5" y="28.5" textAnchor="end" fontSize={11 * pt} style={geist}>23 December 2026</text>
      <text fontSize="8.4" style={{ ...news, fontWeight: 500 }}>{lines(["What changed, and what still needs a check"], 21.5, 58, 9)}</text>
      <text fontSize={11.5 * pt} style={geist}>{lines(["I changed the package description. The local check passed", "against the edited files."], 21.5, 74, 6.4)}{lines(["The installed plugin still shows the old wording. Next, compare", "its version with the package I tested."], 21.5, 91, 6.4)}</text>
      <text x="21.5" y="274.5" fontSize={10 * pt} style={geist}>Jamie Scott Craik, jscraik.com</text><text x="188.5" y="274.5" textAnchor="end" fontSize={10 * pt} style={geist}>1</text>
    </> }],
  },
  Slides: {
    says: "Titles 36 to 48 pt, body 24 to 30 pt, captions 18 pt or larger. One claim and one piece of evidence on each slide.",
    sheets: [
      { label: "Cover", w: 960, h: 540, clear: 0, size: "16:9", unit: 10.5, field: "ink", draw: <text fontSize="48" fill="var(--bw-paper)" style={{ ...news, fontWeight: 500 }}>{lines(["Check a skill", "before you", "run it."], 590, 225, 54)}</text> },
      { label: "Evidence", w: 960, h: 540, clear: 0, size: "16:9", unit: 10.5, draw: <><text x="60" y="110" fontSize="48" style={{ ...news, fontWeight: 500 }}>The local check passed.</text><text fontSize="28" style={{ fontFamily: "var(--bw-mono)" }}>{lines(["✓ Local checks passed", "○ Installed build untested"], 60, 400, 46)}</text><text x="60" y="495" fontSize="18" style={geist}>The version and the full output are in the appendix.</text></> },
    ],
  },
}

export default function PrintSheets({ art }: { art: string }) {
  const [kind, setKind] = useState("Card"), [measured, setMeasured] = useState(true)
  const { says, sheets } = kinds[kind]
  return (
    <div className="ch-sheets">
      <div className="controls">
        <ToggleGroup type="single" variant="filled" spacing={1} value={kind} onValueChange={(next) => next && setKind(next)} aria-label="Piece to show">
          {Object.keys(kinds).map((name) => <ToggleGroupItem key={name} value={name}>{name}</ToggleGroupItem>)}
        </ToggleGroup>
        <Button variant="secondary" aria-pressed={measured} onClick={() => setMeasured(!measured)}>{measured ? "Hide sizes" : "Show sizes"}</Button>
      </div>
      <div className="stage" data-kind={kind} data-measured={measured || undefined}>
        {sheets.map(({ label, w, h, clear, size, unit, field = "paper", draw }) => {
          const edge = 9 * unit
          return (
            <svg key={label} viewBox={`${-unit} ${-edge} ${w + unit * 2} ${h + edge + unit}`} role="img" aria-label={`${label}, ${size}${clear ? `, ${clear} mm clear inside every edge` : ""}`}>
              <text className="size" y={-3.2 * unit} fontSize={3.7 * unit}>{label}<tspan className="guide" x={w} textAnchor="end">{size}</tspan></text>
              <rect width={w} height={h} fill={`var(--bw-${field})`} />
              <g fill="var(--bw-ink)" aria-hidden="true">{label === "Cover" ? <><rect width="540" height="540" fill="var(--bw-artwork-black)" /><image href={art} x="20" y="20" width="500" height="500" />{draw}</> : draw}</g>
              {clear > 0 && <g className="guide" aria-hidden="true"><rect x={clear} y={clear} width={w - clear * 2} height={h - clear * 2} fill="none" stroke={field === "paper" ? "var(--bw-blue)" : "var(--bw-ink)"} strokeWidth={unit * 0.35} strokeDasharray={`${unit * 1.6} ${unit}`} /></g>}
            </svg>
          )
        })}
      </div>
      <p role="status">{says}</p>
    </div>
  )
}
