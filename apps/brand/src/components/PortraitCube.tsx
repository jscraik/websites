import { useEffect, useRef, useState } from "react"
import { FlutedGlass, type PaperShaderElement } from "@paper-design/shaders-react"
import { Pause, Play } from "lucide-react"
import { Button } from "@brainwav/brand-kit/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@brainwav/brand-kit/ui/toggle-group"
import { home, makeCube, type Move } from "@brainwav/brand-kit/cube"

// Where to stand to see each style. The first four go round the sides, then the top and the bottom.
const quarter = Math.PI / 2, round = Math.PI * 2
const round4 = ["Tiles", "ASCII", "Glass", "Words"]
const styles = [...round4, "Dots", "Lights"]
const pitches: Record<string, number> = { Dots: 1.12, Lights: -0.95 }
const twist = 0.2 // The bottom layer rests part-way through a turn, as in the still picture.
const mix: Move[] = [[1, 1, quarter], [0, 1, -quarter], [2, 0, quarter], [1, -1, quarter], [0, -1, quarter]]
const moves: Move[] = [...mix, ...mix.toReversed().map(([axis, layer, turn]): Move => [axis, layer, -turn])]
const moveTime = 0.36, turnTime = 16 // Seconds for one layer to turn, and for the whole cube to go round.
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2)

type Spring = { at: number; speed: number; to: number; damping: number }
const spring = (at: number): Spring => ({ at, speed: 0, to: at, damping: 1 })
const settle = (s: Spring, dt: number) => {
  const w = round / 0.55
  for (let i = 0; i < 4; i++) { s.speed += (w * w * (s.to - s.at) - 2 * s.damping * w * s.speed) * (dt / 4); s.at += s.speed * (dt / 4) }
  if (Math.abs(s.to - s.at) < 0.0005 && Math.abs(s.speed) < 0.005) { s.at = s.to; s.speed = 0 }
}
const nearest = (yaw: number, near: number) => yaw + Math.round((near - yaw) / round) * round

const facing = (yaw: number, pitch: number) => (pitch > 0.72 ? "Dots" : pitch < -0.35 ? "Lights" : round4[((Math.round((home.yaw - yaw) / quarter) % 4) + 4) % 4])

// The cube is always in exactly one of these. "failed" also covers a device that takes its 3D drawing away: the still picture stays.
//   loading → resting or failed
//   resting ⇄ spinning → stopped → spinning or resting
//   any of those three → dragging → resting
type Stage = "loading" | "resting" | "spinning" | "stopped" | "dragging" | "failed"

type Controls = { show: (style: string) => void; spin: () => void; stop: () => void }

export default function PortraitCube({ still, tiles, sheet, alt, tile = false }: { still: string; tiles: string; sheet: string; alt: string; tile?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null), controls = useRef<Controls>(null)
  const [stage, setStage] = useState<Stage>("loading"), [calm, setCalm] = useState(false)
  const ready = stage !== "loading" && stage !== "failed", spinning = stage === "spinning"
  const [side, setSide] = useState(styles[0]), [pane, setPane] = useState<{ image: string; ink: string; paper: string } | null>(null)
  const glassRef = useRef<PaperShaderElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current!, gone = new AbortController(), { signal } = gone
    const quiet = matchMedia("(prefers-reduced-motion: reduce)")
    const yaw = spring(home.yaw), pitch = spring(home.pitch), rest = spring(twist)
    let cube: ReturnType<typeof makeCube> = null, frame = 0, last = 0
    let queue: Move[] = [], turned = 0
    let current: Stage = "loading", visible = true, pace = 0, mixed = NaN
    // Where a finger went down. It is only a drag once it has moved.
    let press: { id: number; x: number; y: number; yaw: number; pitch: number; trail: { x: number; y: number; t: number }[] } | null = null
    // The only way to change stage.
    const go = (next: Stage) => {
      if (current === "dragging") { press = null; delete canvas.dataset.held }
      if (next === "dragging") canvas.dataset.held = ""
      if (next !== "spinning") pace = 0
      current = next; setStage(next)
    }

    const draw = () => cube?.draw({ yaw: yaw.at, pitch: pitch.at }, queue.length ? [queue[0][0], queue[0][1], queue[0][2] * ease(turned / moveTime)] : [1, -1, rest.at])
    // Bends the glass a little more as the cube turns, and copies it across only when it has changed.
    let bent = NaN
    const bend = () => {
      const mount = glassRef.current?.paperShaderMount
      if (!mount || Math.abs(yaw.at - bent) < 0.004) return
      bent = yaw.at
      cube!.glass(mount.canvasElement)
      mount.setUniforms({ u_shift: Math.sin(yaw.at * 2) * 0.35 })
    }
    const tick = (time: number) => {
      frame = 0
      const dt = Math.min((time - last) / 1000, 0.04)
      last = time
      if (current === "spinning") {
        pace += (round / turnTime - pace) * Math.min(dt * 3, 1)
        yaw.at = yaw.to = yaw.at - pace * dt
        const gone = (home.yaw - yaw.at) / round, laps = Math.floor(gone)
        // Three laps: it mixes and solves, tips forward to show the top, then back to show the bottom. It tips as the front
        // comes round, because that is when the pictures on the top and the bottom are the right way up.
        const tip = Math.round(gone), off = Math.abs(gone - tip) / 0.32, much = off < 1 ? Math.cos((off * Math.PI) / 2) ** 2 : 0
        const way = [0, 0.83, -1.2][((tip % 3) + 3) % 3]
        pitch.to = home.pitch + way * much
        settle(pitch, dt)
        if (laps % 3 === 0 && laps !== mixed && !queue.length) { mixed = laps; queue = [...moves]; rest.to = 0 }
        setSide(facing(yaw.at, pitch.at))
      } else if (current !== "dragging") { settle(yaw, dt); settle(pitch, dt) }
      // A layer can only turn once the bottom one is back in line.
      if (queue.length && rest.at === 0 && current !== "stopped") {
        turned += dt
        if (turned >= moveTime) {
          cube!.finish(queue.shift()!); turned = 0
          if (!queue.length) rest.to = resting
        }
      } else if (current !== "stopped") settle(rest, dt)
      bend(); draw()
      // When stopped, half-turned layers stay as they are.
      const busy = current === "spinning" || current === "dragging" || (current === "resting" && queue.length > 0)
      if (visible && (busy || (current === "stopped" ? [yaw, pitch] : [yaw, pitch, rest]).some((s) => s.at !== s.to || s.speed))) wake()
    }
    const wake = () => { if (cube && !frame) { frame = requestAnimationFrame(tick); if (performance.now() - last > 100) last = performance.now() } }
    let resting = twist
    // Comes to rest on a style. Any layers part-way through carry on until it is solved. A throw passes its own yaw, so the cube carries on the way it was going.
    const restOn = (style: string, near = yaw.at) => {
      if (current === "loading" || current === "failed") return
      go("resting")
      const place = round4.indexOf(style)
      // The top and bottom are turned almost square on, so the face stays upright.
      yaw.to = nearest(place < 0 ? -0.15 : home.yaw - place * quarter, near)
      pitch.to = pitches[style] ?? home.pitch
      resting = style === styles[0] ? twist : 0
      if (!queue.length) rest.to = resting
      setSide(style)
      if (quiet.matches) for (const s of [yaw, pitch, rest]) { s.at = s.to; s.speed = 0 }
      wake()
    }
    controls.current = {
      show(style) { yaw.damping = 1; restOn(style) },
      spin() {
        if (quiet.matches || current === "loading" || current === "failed") return
        go("spinning"); yaw.speed = 0; resting = twist
        if (!queue.length) rest.to = twist
        wake()
      },
      // Holds everything exactly where it is.
      stop() { if (current !== "spinning") return; go("stopped"); yaw.speed = pitch.speed = 0; pitch.to = pitch.at },
    }

    // On a tile the cube sits on a link, so it turns but cannot be dragged.
    if (!tile) canvas.addEventListener("pointerdown", (event) => {
      if (press || !cube || event.button !== 0) return
      press = { id: event.pointerId, x: event.clientX, y: event.clientY, yaw: yaw.at, pitch: pitch.at, trail: [] }
    }, { signal })
    const span = () => 3.2 / canvas.clientWidth
    addEventListener("pointermove", (event) => {
      if (event.pointerId !== press?.id) return
      const mouse = event.pointerType === "mouse"
      let x = event.clientX - press.x, y = event.clientY - press.y
      if (current !== "dragging") {
        if (Math.hypot(x, y) < (mouse ? 2 : 10)) return
        // Start from here, so the cube does not jump by the distance it waited for.
        canvas.setPointerCapture(event.pointerId)
        Object.assign(press, { x: event.clientX, y: event.clientY, yaw: yaw.at, pitch: pitch.at })
        x = y = 0; go("dragging"); yaw.speed = pitch.speed = 0
      }
      press.trail = [...press.trail.filter(({ t }) => event.timeStamp - t < 90), { x: event.clientX, y: event.clientY, t: event.timeStamp }]
      yaw.at = yaw.to = press.yaw + x * span()
      // Past straight up or down it gives less and less.
      const tilt = press.pitch + y * span(), over = Math.max(Math.abs(tilt) - 1.3, 0)
      pitch.at = pitch.to = Math.sign(tilt) * (Math.min(Math.abs(tilt), 1.3) + 0.4 * (1 - 1 / ((over * 0.55) / 0.4 + 1)))
      wake()
    }, { signal })
    const release = (event: PointerEvent) => {
      if (event.pointerId !== press?.id) return
      if (current !== "dragging") { press = null; return } // A tap changes nothing.
      const { trail } = press, first = trail.find(({ t }) => event.timeStamp - t < 90), end = trail.at(-1)
      const time = first && end ? (end.t - first.t) / 1000 : 0
      const speedX = time > 0.01 ? ((end!.x - first!.x) / time) * span() : 0, speedY = time > 0.01 ? ((end!.y - first!.y) / time) * span() : 0
      // Go to the side the throw was heading for.
      const toYaw = yaw.at + speedX * 0.18, toPitch = pitch.at + speedY * 0.12
      yaw.speed = quiet.matches ? 0 : speedX; pitch.speed = quiet.matches ? 0 : speedY; yaw.damping = 0.85
      restOn(facing(toYaw, toPitch), toYaw)
    }
    addEventListener("pointerup", release, { signal })
    addEventListener("pointercancel", release, { signal })
    canvas.addEventListener("webglcontextlost", () => { cancelAnimationFrame(frame); cube = null; go("failed") }, { signal })
    const setQuiet = () => { setCalm(quiet.matches); if (quiet.matches && current === "spinning") { queue = []; turned = 0; cube?.solve(); restOn(styles[0]) } }
    quiet.addEventListener("change", setQuiet, { signal }); setQuiet()

    const size = new ResizeObserver(() => {
      const scale = Math.min(devicePixelRatio, 2)
      canvas.width = Math.round(canvas.clientWidth * scale); canvas.height = Math.round(canvas.clientHeight * scale)
      draw()
    })
    let played = false
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !played) { played = true; controls.current?.spin() }
      else if (visible) wake()
    }, { threshold: 0.25 })
    const load = async (src: string) => { const image = new Image(); image.src = src; await image.decode(); return image }
    Promise.all([load(tiles), load(sheet)]).then(([small, large]) => {
      if (signal.aborted) return
      const colour = (name: string) => getComputedStyle(canvas).getPropertyValue(`--bw-${name}`).trim(), ink = colour("ink")
      cube = makeCube(canvas, small, large, ink)
      if (!cube) return go("failed")
      go("resting"); size.observe(canvas); seen.observe(canvas)
      if (tile) return
      const plain = document.createElement("canvas")
      plain.width = plain.height = large.width
      plain.getContext("2d")!.drawImage(large, 0, -3 * large.width)
      setPane({ image: plain.toDataURL("image/webp", 0.9), ink, paper: colour("paper") })
    }).catch(() => { if (!signal.aborted) go("failed") })
    return () => { gone.abort(); size.disconnect(); seen.disconnect(); cancelAnimationFrame(frame) }
  }, [tiles, sheet, tile])

  if (tile) return (
    <div className="ch-cube" data-stage={stage} data-ready={ready || undefined} data-spinning={spinning || undefined}>
      <div className="ch-turn">
        <img src={still} width="1480" height="1400" loading="lazy" alt={alt} />
        <canvas ref={canvasRef} aria-hidden="true" />
      </div>
      {ready && !calm && <Button variant="ghost" size="icon" aria-label={spinning ? "Stop the cube" : "Spin the cube"} onClick={() => (spinning ? controls.current?.stop() : controls.current?.spin())}>{spinning ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}</Button>}
    </div>
  )
  return (
    <div className="ch-cube" data-stage={stage} data-ready={ready || undefined} data-side={side} data-spinning={spinning || undefined}>
      <div className="ch-turn">
        <img src={still} width="1480" height="1400" alt={alt} draggable={false} />
        <canvas ref={canvasRef} aria-hidden="true" />
        {pane && <FlutedGlass ref={glassRef} className="ch-glass" aria-hidden="true" image={pane.image} colorBack={pane.ink} colorShadow={pane.ink} colorHighlight={pane.paper}
          size={0.7} distortionShape="prism" distortion={0.4} shadows={0.25} highlights={0.15} edges={0} minPixelRatio={1} maxPixelCount={600000} webGlContextAttributes={{ preserveDrawingBuffer: true }} />}
      </div>
      <div className="ch-sides">
        <ToggleGroup type="single" variant="filled" spacing={1} value={side} onValueChange={(next) => next && controls.current?.show(next)} aria-label="Style to show" className="grid grid-cols-3 sm:flex sm:flex-wrap sm:justify-center">
          {styles.map((name) => <ToggleGroupItem key={name} value={name}>{name}</ToggleGroupItem>)}
        </ToggleGroup>
        {!calm && <Button variant="secondary" onClick={() => (spinning ? controls.current?.stop() : controls.current?.spin())}>{spinning ? "Stop" : "Spin"}</Button>}
      </div>
    </div>
  )
}
