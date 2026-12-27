import { cubeAt, moves } from "./cube-turn";

type Cube = NonNullable<ReturnType<typeof import("../../packages/brand-kit/cube").makeCube>>;

async function loadImage(src: string) {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

async function buildCube(canvas: HTMLCanvasElement) {
  const { tiles, styles } = canvas.dataset;
  if (!tiles || !styles) return null;
  const [{ makeCube }, small, large] = await Promise.all([import("../../packages/brand-kit/cube"), loadImage(tiles), loadImage(styles)]);
  return makeCube(canvas, small, large, getComputedStyle(canvas).getPropertyValue("--light-ink"));
}

/** Turns a built cube. It only draws while it is wanted, on screen and still moving. */
function makeTurner(cube: Cube) {
  let seconds = 0, pace = 0, finished = 0, last = 0, frame = 0;
  let isPlaying = false, isVisible = false;

  const draw = () => {
    const now = cubeAt(seconds);
    // A new cycle starts from solved, so finish any move the last frame skipped.
    if (now.finished < finished) { cube.solve(); finished = 0; }
    while (finished < now.finished) cube.finish(moves[finished++]);
    cube.draw(now.view, now.layer);
  };
  const tick = (time: number) => {
    const step = Math.min((time - last) / 1000, 0.04);
    last = time;
    pace += (Number(isPlaying) - pace) * Math.min(step * 8, 1);
    if (!isPlaying && pace < 0.01) pace = 0;
    seconds += step * pace;
    draw();
    frame = isVisible && (isPlaying || pace > 0) ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => {
    if (frame || !isVisible) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };
  return {
    draw,
    play(next: boolean) { isPlaying = next; wake(); },
    show(next: boolean) { isVisible = next; wake(); },
    end() { cancelAnimationFrame(frame); isVisible = false; },
  };
}

function fitCanvas(canvas: HTMLCanvasElement) {
  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = Math.round(canvas.clientWidth * scale);
  canvas.height = Math.round(canvas.clientHeight * scale);
}

/** Asking for less motion stops the cube. Only the button starts it again, so a stopped cube stays stopped. */
export function controlCube(
  button: Pick<HTMLButtonElement, "textContent" | "addEventListener">,
  quiet: Pick<MediaQueryList, "matches" | "addEventListener">,
  turn: (isPlaying: boolean) => void
) {
  let isPlaying = !quiet.matches;
  const play = (next: boolean) => {
    isPlaying = next;
    button.textContent = next ? "Stop the cube" : "Spin the cube";
    turn(next);
  };
  button.addEventListener("click", () => play(!isPlaying));
  quiet.addEventListener("change", () => { if (quiet.matches) play(false); });
  play(isPlaying);
}

async function startCube(root: HTMLElement) {
  const canvas = root.querySelector("canvas");
  const button = root.querySelector("button");
  const cube = canvas && button && (await buildCube(canvas));
  if (!cube) return;
  const turner = makeTurner(cube);
  const quiet = matchMedia("(prefers-reduced-motion: reduce)");

  new ResizeObserver(() => { fitCanvas(canvas); turner.draw(); }).observe(canvas);
  new IntersectionObserver(([entry]) => turner.show(entry.isIntersecting), { threshold: 0.15 }).observe(canvas);
  // If the device takes its 3D drawing away, the still picture comes back.
  canvas.addEventListener("webglcontextlost", () => { turner.end(); delete root.dataset.ready; });
  fitCanvas(canvas);
  turner.draw();
  root.dataset.ready = "";
  controlCube(button, quiet, turner.play);
}

/** Loads the cube shortly before it is seen. With reduced motion or data saving on, the still picture stays and nothing loads. */
export function initHomeCube() {
  const root = document.querySelector<HTMLElement>("[data-cube]");
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (!root || connection?.saveData || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const near = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    near.disconnect();
    startCube(root).catch(() => { /* The still picture is already there. */ });
  }, { rootMargin: "400px" });
  near.observe(root);
}
