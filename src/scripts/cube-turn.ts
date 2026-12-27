import type { Move, View } from "../../packages/brand-kit/cube";

const quarter = Math.PI / 2;
const mix: Move[] = [[1, 1, quarter], [0, 1, -quarter], [2, 0, quarter], [1, -1, quarter], [0, -1, quarter]];
/** Mixes the cube, then undoes every step, so it always ends solved. */
export const moves: Move[] = [...mix, ...mix.toReversed().map(([axis, layer, turn]): Move => [axis, layer, -turn])];

const home: View = { yaw: -0.4, pitch: 0.29 };
const lapTime = 16;
const settleTime = 0.6;
const moveTime = 0.36;
const restingTwist = 0.2;
// How far it leans on each lap: level, forward to show the top, back to show the bottom.
const leans = [0, 0.83, -1.2];
/** Three laps, in seconds. After this the cube repeats. */
export const cycleTime = lapTime * leans.length;

const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
const between = (t: number) => ease(Math.min(Math.max(t, 0), 1));

function leanAt(laps: number) {
  const nearest = Math.round(laps);
  const away = Math.abs(laps - nearest) / 0.32;
  return away < 1 ? leans[nearest % leans.length] * Math.cos((away * Math.PI) / 2) ** 2 : 0;
}

/** Where the cube is after so many seconds: its angle, how many moves are finished, and the layer part-way through one. */
export function cubeAt(seconds: number): { view: View; finished: number; layer: Move } {
  const time = seconds % cycleTime;
  const laps = time / lapTime;
  const view = { yaw: home.yaw - laps * Math.PI * 2, pitch: home.pitch + leanAt(laps) };
  const step = (time - settleTime) / moveTime;
  if (step >= 0 && step < moves.length) {
    const finished = Math.floor(step);
    const [axis, layer, turn] = moves[finished];
    return { view, finished, layer: [axis, layer, turn * ease(step - finished)] };
  }
  // The bottom layer rests part-way through a turn. It lines up before the mixing starts and turns back after it.
  const isMixed = step >= moves.length;
  const settled = isMixed ? between((step - moves.length) * moveTime / settleTime) : 1 - between(time / settleTime);
  return { view, finished: isMixed ? moves.length : 0, layer: [1, -1, restingTwist * settled] };
}
