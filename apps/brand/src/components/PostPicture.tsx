import { Component, useEffect, useRef, useState, type ReactNode } from "react"
import type { ImageGeneration as Effect, ImageGenerationHandle } from "img-fx"
import { useBrandColours } from "./brand-colours"
import { Button } from "@brainwav/brand-kit/ui/button"

// One stage at a time. The finished picture is there in every one of them.
const labels = { ready: "Show it being made", loading: "Getting it ready…", making: "Making the picture…", failed: "Didn’t load. Try again" }
let ImageGeneration: typeof Effect | undefined
// The effect brings a 3D library with it, so it is only fetched when someone is about to ask for it.
const fetchEffect = async () => (ImageGeneration ??= (await import("img-fx")).ImageGeneration)
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches
const early = () => { if (!calm()) fetchEffect().catch(() => { /* Pressing the button tries again, and says so if it fails. */ }) }

// Some devices cannot draw in 3D. Without this, the effect would take the picture and its button away with it.
class Guard extends Component<{ onFail: () => void; children: ReactNode }> {
  state = { broken: false }
  static getDerivedStateFromError() { return { broken: true } }
  componentDidCatch() { this.props.onFail() }
  render() { return this.state.broken ? null : this.props.children }
}

export default function PostPicture({ src, width, height, alt }: { src: string; width: number; height: number; alt: string }) {
  const colours = useBrandColours("ink", "blue-400", "blue-700", "blue", "blue-1000", "ai-orange")
  const [stage, setStage] = useState<keyof typeof labels>("ready"), effect = useRef<ImageGenerationHandle>(null), picture = useRef<HTMLImageElement>(null)
  useEffect(() => {
    if (stage !== "making") return
    // Wait for the pattern to be seen, then let it settle into the picture.
    const reveal = setTimeout(() => effect.current?.triggerReveal(), 2600), stop = setTimeout(() => setStage("ready"), 9000)
    return () => { clearTimeout(reveal); clearTimeout(stop) }
  }, [stage])
  async function show() {
    // The pattern moves a lot, so anyone who asks for less movement sees a plain fade.
    if (calm()) picture.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: "ease" })
    else {
      setStage("loading")
      try { await fetchEffect(); setStage("making") } catch { setStage("failed") }
    }
  }
  const busy = stage === "loading" || stage === "making"
  return (
    <>
      <div className="ch-making">
        <img ref={picture} src={src} width={width} height={height} loading="lazy" alt={alt} />
        {stage === "making" && colours && ImageGeneration && (
          <Guard onFail={() => setStage("failed")}><div aria-hidden="true">
            <ImageGeneration ref={effect} preset="pixels-organic" theme="dark" images={src} colors={[...Object.values(colours), colours.blue]} cardBg={colours.ink} borderRadius={0} className="w-full" revealHoldMs={1500}
              onCycle={(phase) => { if ((typeof phase === "string" ? phase : (phase as { phase?: string }).phase) === "visible") setTimeout(() => setStage("ready"), 200) }}>
              <div style={{ width: "100%", aspectRatio: `${width} / ${height}` }} />
            </ImageGeneration>
          </div></Guard>
        )}
      </div>
      <Button variant="secondary" aria-disabled={busy} className="mt-4" onPointerEnter={early} onFocus={early} onClick={() => !busy && show()}>{labels[stage]}</Button>
      <span className="sr-only" role="status">{stage === "ready" ? "" : labels[stage]}</span>
    </>
  )
}
