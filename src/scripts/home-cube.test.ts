import { describe, expect, it } from "vitest";
import { controlCube } from "./home-cube";

function setUp(matches = false) {
  const button = Object.assign(new EventTarget(), { textContent: "" });
  const quiet = Object.assign(new EventTarget(), { matches });
  const turns: boolean[] = [];
  controlCube(button as unknown as HTMLButtonElement, quiet as unknown as MediaQueryList, (next) => turns.push(next));
  return {
    press: () => button.dispatchEvent(new Event("click")),
    askForLessMotion(next: boolean) { quiet.matches = next; quiet.dispatchEvent(new Event("change")); },
    state: () => [turns.at(-1), button.textContent]
  };
}

const turning = [true, "Stop the cube"];
const stopped = [false, "Spin the cube"];

describe("controlCube", () => {
  it("turns until the button stops it, then starts from the button", () => {
    const cube = setUp();
    expect(cube.state()).toEqual(turning);
    cube.press();
    expect(cube.state()).toEqual(stopped);
    cube.press();
    expect(cube.state()).toEqual(turning);
  });

  it("starts still when less motion is already on", () => {
    expect(setUp(true).state()).toEqual(stopped);
  });

  it("stops when someone asks for less motion, and never restarts by itself", () => {
    const cube = setUp();
    cube.askForLessMotion(true);
    expect(cube.state()).toEqual(stopped);
    cube.askForLessMotion(false);
    expect(cube.state()).toEqual(stopped);
  });

  it("stays stopped by the button when the motion setting changes", () => {
    const cube = setUp();
    cube.press();
    cube.askForLessMotion(true);
    cube.askForLessMotion(false);
    expect(cube.state()).toEqual(stopped);
  });
});
