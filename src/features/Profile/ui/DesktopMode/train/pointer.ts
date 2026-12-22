import type { ICabinManifest, TVec3 } from "./model";
import type { IBody } from "./lib/body";
import { dragTarget, nudgeAlong, pickBody, screenPoint, screenRay, type IRay } from "./lib/drag";
import type { IPropWorld } from "./lib/world";

/** Кнопки, поля и карточка входа остаются кнопками, даже если за ними лежит яблоко. */
const CONTROLS = "button, a, input, label, form, [data-lock-card]";

interface IOptions {
  root: HTMLElement;
  canvas: HTMLCanvasElement;
  manifest: ICabinManifest;
  world: IPropWorld;
  gravity: () => number;
}

/**
 * Взаимодействие с предметами. Холст лежит под интерфейсом, поэтому события ловим на экране блокировки целиком
 * на фазе погружения и забираем себе только те, что пришлись на предмет: остальные клики работают как раньше.
 */
export const attachPointer = ({ root, canvas, manifest, world, gravity }: IOptions) => {
  let pointer = -1, isClickOurs = false, last: { x: number; y: number; at: number } | null = null;
  const previous = { cursor: root.style.cursor, touch: root.style.touchAction };

  // Точка, за которую взяли: предмет не прыгает центром под курсор.
  let grab: [number, number] = [0, 0];
  const rayOf = (e: MouseEvent, shift: readonly [number, number] = [0, 0]): IRay => {
    const r = canvas.getBoundingClientRect();
    return screenRay(manifest, e.clientX - r.left - shift[0], e.clientY - r.top - shift[1], r.width, r.height);
  };
  const isControl = (e: Event) => e.target instanceof Element && Boolean(e.target.closest(CONTROLS));
  const setCursor = (value: string) => { if (root.style.cursor !== value) root.style.cursor = value; };
  const pullTo = (body: IBody, ray: IRay): TVec3 => dragTarget(world, body, ray, gravity());

  const handleDown = (e: PointerEvent) => {
    isClickOurs = false;
    if (e.button !== 0 || pointer !== -1 || isControl(e)) return;
    const body = pickBody(world.bodies, rayOf(e));
    if (!body) return;
    const r = canvas.getBoundingClientRect(), center = screenPoint(manifest, body.p, r.width, r.height);
    grab = [e.clientX - r.left - center[0], e.clientY - r.top - center[1]];
    pointer = e.pointerId;
    isClickOurs = true;
    world.grab(body, pullTo(body, rayOf(e, grab)));
    setCursor("grabbing");
    e.preventDefault();
  };

  const handleMove = (e: PointerEvent) => {
    if (world.grip) {
      if (e.pointerId === pointer) world.grip.target = pullTo(world.grip.body, rayOf(e, grab));
      return;
    }
    const ray = rayOf(e);
    const body = isControl(e) ? null : pickBody(world.bodies, ray);
    setCursor(body ? "grab" : previous.cursor);
    const now = performance.now();
    if (body && last && gravity() < 0.5 && now - last.at < 80) {
      const depth = (body.p[1] - ray.from[1]) / ray.dir[1], k = (depth * 0.75) / Math.max(canvas.clientWidth, 1);
      const dt = Math.max((now - last.at) / 1000, 0.004);
      nudgeAlong(world, body, ((e.clientX - last.x) * k * 0.06) / dt, (-(e.clientY - last.y) * k * 0.06) / dt);
    }
    last = { x: e.clientX, y: e.clientY, at: now };
  };

  const handleUp = (e: PointerEvent) => {
    if (e.pointerId !== pointer) return;
    pointer = -1;
    world.release();
    setCursor("grab");
  };

  // Клик после перетаскивания не должен открывать форму входа.
  const handleClick = (e: MouseEvent) => {
    if (!isClickOurs) return;
    isClickOurs = false;
    e.stopPropagation();
    e.preventDefault();
  };

  root.style.touchAction = "none";
  root.addEventListener("pointerdown", handleDown, true);
  root.addEventListener("click", handleClick, true);
  window.addEventListener("pointermove", handleMove, { passive: true });
  window.addEventListener("pointerup", handleUp);
  window.addEventListener("pointercancel", handleUp);
  return () => {
    root.removeEventListener("pointerdown", handleDown, true);
    root.removeEventListener("click", handleClick, true);
    window.removeEventListener("pointermove", handleMove);
    window.removeEventListener("pointerup", handleUp);
    window.removeEventListener("pointercancel", handleUp);
    root.style.cursor = previous.cursor;
    root.style.touchAction = previous.touch;
  };
};
