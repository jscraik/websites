import { lazy, Suspense, useEffect, useRef, useState } from "react"
import type { ImageGenerationHandle } from "img-fx"
import { useBrandColours } from "./brand-colours"
import { Button } from "@brainwav/brand-kit/ui/button"

// The effect brings a 3D library with it, so it is only fetched when someone asks to see it.
const ImageGeneration = lazy(() => import("img-fx").then((all) => ({ default: all.ImageGeneration })))

export default function PostPicture({ src, width, height, alt }: { src: string; width: number; height: number; alt: string }) {
  const colours = useBrandColours("ink", "blue-400", "blue-700", "blue", "blue-1000", "ai-orange")
  const [making, setMaking] = useState(false), effect = useRef<ImageGenerationHandle>(null), picture = useRef<HTMLImageElement>(null)
  useEffect(() => {
    if (!making) return
    // Wait for the pattern to be seen, then let it settle into the picture.
    const reveal = setTimeout(() => effect.current?.triggerReveal(), 2600), stop = setTimeout(() => setMaking(false), 9000)
    return () => { clearTimeout(reveal); clearTimeout(stop) }
  }, [making])
  function show() {
    // The pattern moves a lot, so anyone who asks for less movement sees a plain fade.
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) picture.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: "ease" })
    else setMaking(true)
  }
  return (
    <>
      <div className="ch-making">
        <img ref={picture} src={src} width={width} height={height} loading="lazy" alt={alt} />
        {making && colours && (
          <Suspense fallback={null}>
            <div aria-hidden="true">
              <ImageGeneration ref={effect} preset="pixels-organic" theme="dark" images={src} colors={[...Object.values(colours), colours.blue]} cardBg={colours.ink} borderRadius={0} className="w-full" revealHoldMs={1500}
                onCycle={(phase) => { if ((typeof phase === "string" ? phase : (phase as { phase?: string }).phase) === "visible") setTimeout(() => setMaking(false), 200) }}>
                <div style={{ width: "100%", aspectRatio: `${width} / ${height}` }} />
              </ImageGeneration>
            </div>
          </Suspense>
        )}
      </div>
      <Button variant="secondary" aria-disabled={making} className="mt-4" onClick={() => !making && show()}>{making ? "Making the picture…" : "Show it being made"}</Button>
    </>
  )
}
