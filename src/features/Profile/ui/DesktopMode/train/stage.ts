import { createClock } from "./clock";
import { createRenderer } from "./gl/renderer";
import { gravityAt } from "./lib/float";
import type { IImpact } from "./lib/impacts";
import { createTea } from "./lib/tea";
import { createPropWorld } from "./lib/world";
import { loadSceneAssets } from "./loader";
import { SCENE_BASE } from "./model";
import { attachPointer } from "./pointer";

const MAX_PIXEL_RATIO = 1.5;
const MAX_WIDTH = 2560;
/** Пока ничего не движется, хватает 30 кадров: меняется только свет за окном. */
const IDLE_FRAME_MS = 32;

interface IOptions {
  /** Сюда добавляется холст: он создаётся заново при каждом запуске, потерянный контекст WebGL не оживить. */
  host: HTMLElement;
  video: HTMLVideoElement;
  root: HTMLElement;
  signal: AbortSignal;
  onReady: () => void;
  onImpact: (impact: IImpact) => void;
}

/** Живой слой поверх видео: предметы, физика и мышь. Возвращает функцию остановки. */
export const startStage = async ({ host, video, root, signal, onReady, onImpact }: IOptions) => {
  const canvas = document.createElement("canvas");
  canvas.className = "absolute inset-0 block w-full h-full";
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, depth: false, premultipliedAlpha: true, powerPreference: "high-performance" });
  if (!gl) throw new Error("WebGL2 недоступен");
  const assets = await loadSceneAssets(SCENE_BASE, signal);
  if (signal.aborted) return () => undefined;
  const world = createPropWorld(assets.manifest.bodies);
  world.onImpact = onImpact;
  const holder = world.bodies.find((b) => b.spec.name === "holder") ?? world.bodies[0];
  if (!holder) throw new Error("В манифесте сцены нет предметов");
  const tea = createTea(holder);
  world.bodies.push(...tea.drops);
  const renderer = createRenderer(gl, assets, world.bodies, tea);
  const clock = createClock(video);
  const detach = attachPointer({ root, canvas, manifest: assets.manifest, world, gravity: () => gravityAt(clock.now()) });

  host.append(canvas);

  let frame = 0, last = performance.now(), drawn = 0, isReady = false;
  const fitCanvas = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO, MAX_WIDTH / Math.max(canvas.clientWidth, 1));
    const width = Math.max(1, Math.round(canvas.clientWidth * ratio)), height = Math.max(1, Math.round(canvas.clientHeight * ratio));
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
  };
  const loop = (now: number) => {
    frame = requestAnimationFrame(loop);
    const time = clock.now(), dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    world.advance(time, dt);
    tea.update(time, dt);
    if (world.isIdle() && now - drawn < IDLE_FRAME_MS) return;
    drawn = now;
    fitCanvas();
    renderer.draw(canvas.width, canvas.height, time);
    if (!isReady) { isReady = true; onReady(); }
  };
  const handleLost = (e: Event) => { e.preventDefault(); cancelAnimationFrame(frame); detach(); canvas.style.visibility = "hidden"; };
  canvas.addEventListener("webglcontextlost", handleLost);
  frame = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(frame);
    canvas.removeEventListener("webglcontextlost", handleLost);
    detach();
    clock.dispose();
    canvas.remove();
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
};
