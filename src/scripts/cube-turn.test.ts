import { describe, expect, it } from "vitest";
import { cubeAt, cycleTime, moves } from "./cube-turn";

describe("cubeAt", () => {
  it("starts exactly where the still picture is", () => {
    expect(cubeAt(0)).toEqual({ view: { yaw: -0.4, pitch: 0.29 }, finished: 0, layer: [1, -1, 0.2] });
  });

  it("restores every cubie's position and orientation", () => {
    const coordinates = [-1, 0, 1];
    const solved = coordinates.flatMap(x => coordinates.flatMap(y => coordinates.map(z => ({
      position: [x, y, z],
      basis: [[1, 0, 0], [0, 1, 0], [0, 0, 1]]
    }))));
    const cube = structuredClone(solved);
    expect(moves.length).toBeGreaterThan(0);
    for (const [index, [axis, layer, turn]] of moves.entries()) {
      expect(Math.abs(turn)).toBe(Math.PI / 2);
      const a = (axis + 1) % 3;
      const b = (axis + 2) % 3;
      const sign = Math.sign(turn);
      for (const { position, basis } of cube) {
        if (position[axis] !== layer) continue;
        for (const vector of [position, ...basis]) {
          // Quarter turn in the plane perpendicular to the axis. Normalise signed zero.
          [vector[a], vector[b]] = [-sign * vector[b] || 0, sign * vector[a] || 0];
        }
      }
      if (index === 0) expect(cube).not.toEqual(solved);
    }
    expect(cube).toEqual(solved);
  });

  it("makes every move once, in order, before restarting", () => {
    const seen = new Set<number>();
    let last = 0;
    for (let time = 0; time < cycleTime; time += 1 / 60) {
      const { finished } = cubeAt(time);
      expect(finished).toBeGreaterThanOrEqual(last);
      last = finished;
      seen.add(finished);
    }
    expect(seen.size).toBe(moves.length + 1);
    expect(cubeAt(cycleTime).finished).toBe(0);
  });

  it("never jumps, including where the cycle repeats", () => {
    const step = 1 / 120;
    for (let time = 0; time < cycleTime; time += step) {
      const a = cubeAt(time).view;
      const b = cubeAt(time + step).view;
      const turned = Math.abs(a.yaw - b.yaw) % (Math.PI * 2);
      expect(Math.min(turned, Math.PI * 2 - turned)).toBeLessThan(0.01);
      expect(Math.abs(a.pitch - b.pitch)).toBeLessThan(0.02);
    }
  });
});
