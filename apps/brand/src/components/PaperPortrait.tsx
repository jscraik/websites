import { useEffect, useRef, type RefObject } from "react"
import { HalftoneDots, ImageDithering, type PaperShaderElement } from "@paper-design/shaders-react"
import { dots, pixels, selected, shader, stock, supportsPaper, type Study, type Treatment } from "./portrait-study"

type Props = { image: HTMLImageElement; study: Study; source: RefObject<PaperShaderElement | null>; proof?: boolean }

// A single large reduction skips rows of dots and draws stripes across the
// glasses. Average pairs of rows and columns at each step instead.
function reduceDots(source: HTMLCanvasElement, target: HTMLCanvasElement) {
  const buffer = document.createElement("canvas")
  let side = Math.floor(source.width / 2)
  buffer.width = buffer.height = side
  const pen = buffer.getContext("2d")!
  pen.drawImage(source, 0, 0, side, side)
  while (side >= 2 * target.width) {
    const next = Math.floor(side / 2)
    pen.drawImage(buffer, 0, 0, side, side, 0, 0, next, next)
    side = next
  }
  target.getContext("2d")!.drawImage(buffer, 0, 0, side, side, 0, 0, target.width, target.height)
}

// The shader sets its buffer size after the frame has been laid out. Follow
// the buffer itself so the first proof never samples a 300 × 150 blank canvas.
function proofFrom(stage: PaperShaderElement, proof: HTMLCanvasElement) {
  function update() {
    const mount = stage.paperShaderMount
    const canvas = mount?.canvasElement
    if (!mount || !canvas || !canvas.width || canvas.width !== canvas.height) return
    mount.setFrame(0)
    reduceDots(canvas, proof)
  }
  const buffer = new MutationObserver(update)
  buffer.observe(stage, { subtree: true, attributeFilter: ["width", "height"] })
  const frame = requestAnimationFrame(update)
  return () => { buffer.disconnect(); cancelAnimationFrame(frame) }
}

function DotProof({ source, study }: Props) {
  const proof = useRef<HTMLCanvasElement>(null)
  useEffect(() => proofFrom(source.current!, proof.current!), [source, study.dotSize, study.paper, study.size])
  return <canvas ref={proof} width={study.size} height={study.size} />
}

// Dither squares keep a fixed CSS size. Draw them at each size independently.
function Marks({ treatment, ...props }: Props & { treatment: Treatment }) {
  const { image, study, proof, source } = props
  if (proof && treatment === "Halftone") return <DotProof {...props} />
  const palette = getComputedStyle(document.documentElement)
  const colorFront = palette.getPropertyValue("--bw-ink").trim()
  const colorBack = palette.getPropertyValue(stock[study.paper]).trim()
  const plate = { ...shader, image, colorFront, colorBack, width: "100%", height: "100%" }
  if (treatment === "Dither") {
    return <ImageDithering {...plate} {...pixels} colorHighlight={colorFront} size={study.pixelSize} />
  }
  return <HalftoneDots ref={source} {...plate} {...dots} size={study.dotSize / 100} />
}

export default function PaperPortrait(props: Props) {
  const { seam } = props.study
  return <>{selected(props.study).map((treatment, side) => {
    if (!supportsPaper(treatment)) return null
    const clipPath = side ? `inset(0 0 0 ${seam}%)` : `inset(0 ${100 - (seam ?? 100)}% 0 0)`
    return <div key={treatment} className="portrait-effect" aria-hidden="true" style={{ clipPath }}>
      <Marks {...props} treatment={treatment} />
    </div>
  })}</>
}
