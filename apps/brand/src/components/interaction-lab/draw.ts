import type { Draw, Inks } from "./paper.ts"
import { isAgent, isLoop, type StudyId } from "./studies.ts"
import { inbox, crop, trace } from "./proof.ts"
import { pack, handover, verdict } from "./desks.ts"
import { beams, eclipse } from "./light-loops.ts"
import { afterglow, paperSky } from "./grain.ts"
import { echoes, water } from "./ripples.ts"
import { layers, layout, fold } from "./plates.ts"
import { route, slicesOfLight, tiles } from "./objects.ts"
import { folds, register, tide, orbit, scope, current } from "./signal.ts"
import { press, sketch, type, bulbs, mosaic } from "./print.ts"
import { moth, panes } from "./wings.ts"
import { relief, stitch, chart, foil, brushes } from "./material.ts"
import { windowLight, rain, gradient, lens, negative, pool } from "./light.ts"
import { flute, slices, scales, prism, smear, glitch } from "./glass.ts"

export const plates: Record<StudyId, Draw> = {
  folds, register, tide, orbit, scope, current,
  moth, press, sketch, type, bulbs, mosaic,
  relief, stitch, panes, chart, foil, brushes,
  window: windowLight, rain, gradient, lens, negative, pool,
  flute, slices, scales, prism, smear, glitch,
  layers, layout, route, fold, sections: slicesOfLight, tiles,
  beams, eclipse, afterglow, paperSky, echoes, water,
  inbox, crop, trace, pack, handover, verdict,
}

export function draw(sheet: HTMLCanvasElement, id: StudyId, value: number, inks: Inks) {
  const c = sheet.getContext("2d")
  if (!c) return false
  const width = Math.min(1500, Math.max(600, Math.round(sheet.clientWidth * devicePixelRatio)))
  if (sheet.width !== width) {
    sheet.width = width
    sheet.height = Math.round(width * 2 / 3)
  }
  c.save()
  c.scale(width / 600, sheet.height / 400)
  const position = isAgent(id) ? value : (isLoop(id) ? value % 100 : value) / 100
  plates[id](c, position, inks)
  c.restore()
  return true
}
