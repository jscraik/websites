// The studies are finite, user-started demonstrations. Losing the view pauses at the current frame.
export function timing(fps: number, lastFrame: number) {
  return {
    lastFrame,
    milliseconds: (frame: number) => Math.round(frame * 1000 / fps),
    seconds: (frame: number) => (frame / fps).toFixed(2),
    frameAt: (start: number, ms: number) => Math.min(lastFrame, start + Math.round(ms * fps / 1000)),
  }
}

export function playOnce(duration: number, show: (ms: number) => void, stop: () => void) {
  const began = performance.now()
  const tick = (now: number) => {
    const elapsed = Math.max(0, now - began)
    show(Math.min(elapsed, duration))
    if (elapsed >= duration) stop()
    else id = requestAnimationFrame(tick)
  }
  let id = requestAnimationFrame(tick)
  return () => cancelAnimationFrame(id)
}

export function watchStudy(target: Element, stop: () => void, onPreference?: (quiet: boolean) => void) {
  const quiet = matchMedia("(prefers-reduced-motion: reduce)")
  const update = () => { stop(); onPreference?.(quiet.matches) }
  const seen = new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) stop() })
  seen.observe(target)
  onPreference?.(quiet.matches)
  quiet.addEventListener("change", update)
  document.addEventListener("visibilitychange", stop)
  return () => {
    quiet.removeEventListener("change", update)
    document.removeEventListener("visibilitychange", stop)
    seen.disconnect()
  }
}
