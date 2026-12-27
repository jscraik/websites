import { describe, expect, it } from "vitest";
import { cubeAt, cycleTime, moves } from "./cube-turn";

describe("cubeAt", () => {
  it("starts exactly where the still picture is", () => {
    expect(cubeAt(0)).toEqual({ view: { yaw: -0.4, pitch: 0.29 }, finished: 0, layer: [1, -1, 0.2] });
  });

  it("makes every move once, in order, and ends each cycle solved", () => {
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
