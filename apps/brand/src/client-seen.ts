import type { ClientDirective } from "astro"

// client:seen wakes an example when it reaches the screen, and never while the first screen is still loading.
// Its script is fetched a little early: once someone scrolls, points, taps or types, for anything within 600px.
const signs = ["pointermove", "pointerdown", "keydown", "scroll", "touchstart"]
let started = false
const intent = new Promise<void>((resolve) => {
  const go = () => { started = true; for (const sign of signs) removeEventListener(sign, go, true); resolve() }
  for (const sign of signs) addEventListener(sign, go, { capture: true, passive: true })
})
const painted = new Promise<void>((resolve) => {
  if (document.readyState === "complete") resolve()
  else addEventListener("load", () => resolve(), { once: true })
})

const when = (island: HTMLElement, rootMargin: string) => new Promise<void>((resolve) => {
  const watch = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return
    watch.disconnect(); resolve()
  }, { rootMargin })
  // The island itself has no box, so its contents are watched.
  for (const child of island.children) watch.observe(child)
})

const seen: ClientDirective = (load, _options, island) => {
  let script: ReturnType<typeof load> | undefined
  // A failed download is forgotten, so the next try starts again.
  const fetchScript = () => (script ??= load().catch((error) => { script = undefined; throw error }))
  void intent.then(() => when(island, "600px")).then(fetchScript).catch(() => {})
  void (started ? intent : Promise.race([painted, intent])).then(() => when(island, "0px")).then(async () => (await fetchScript())())
}
export default seen
