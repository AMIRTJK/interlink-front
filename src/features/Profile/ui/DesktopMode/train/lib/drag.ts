import { CABIN, type ICabinManifest, type TVec3 } from "../model";
import { coverScale } from "../gl/camera";
import type { IBody } from "./body";
import { add, clamp, normalize, rotate, scale, sub, unrotate } from "./math";
import type { IPropWorld } from "./world";

/** Запас вокруг тонких предметов (ручка, ложка, очки), чтобы в них было легко попасть курсором. */
const PICK_MARGIN = 0.005;
const HOVER = 0.03;
const REACH = { x: 0.96, back: -0.13, front: -0.5, top: 2.05 } as const;
const NUDGE = 0.22;

export interface IRay {
  from: TVec3;
  dir: TVec3;
}

/** Луч из камеры через точку экрана; масштаб и обрезка те же, что у видео. */
export const screenRay = (m: ICabinManifest, x: number, y: number, width: number, height: number): IRay => {
  const [sx, sy] = coverScale(width, height);
  const nx = ((x / width) * 2 - 1) / sx, ny = (1 - (y / height) * 2) / sy;
  // Камера смотрит вдоль +Y без наклона, поэтому обратная проекция — это два деления.
  return { from: m.eye, dir: normalize([(nx + m.proj[8]) / m.proj[0], 1, (ny + m.proj[9]) / m.proj[5]]) };
};

/** Обратное действие: где на экране видна точка купе. */
export const screenPoint = (m: ICabinManifest, p: TVec3, width: number, height: number): [number, number] => {
  const [sx, sy] = coverScale(width, height), depth = p[1] - m.eye[1];
  const nx = (m.proj[0] * (p[0] - m.eye[0])) / depth - m.proj[8], ny = (m.proj[5] * (p[2] - m.eye[2])) / depth - m.proj[9];
  return [((nx * sx + 1) / 2) * width, ((1 - ny * sy) / 2) * height];
};

const hit = (b: IBody, ray: IRay): number => {
  if (b.isGhost || b.size < 0.5) return Infinity;
  const n: TVec3 = [0, 0, 0], l = sub(b.p, ray.from);
  const along = l[0] * ray.dir[0] + l[1] * ray.dir[1] + l[2] * ray.dir[2];
  let t = Math.max(along - b.collider.bound - PICK_MARGIN, 0);
  for (let i = 0; i < 40 && t < along + b.collider.bound; i++) {
    const p = unrotate(b.q, sub(add(ray.from, scale(ray.dir, t)), b.p));
    const d = b.collider.distance(p, n) - PICK_MARGIN;
    if (d < 0.0006) return t;
    t += d;
  }
  return Infinity;
};

export const pickBody = (bodies: IBody[], ray: IRay): IBody | null => {
  let best: IBody | null = null, near = Infinity;
  for (const b of bodies) {
    const t = hit(b, ray);
    if (t < near) { near = t; best = b; }
  }
  return best;
};

/** Насколько предмет выступает вниз от своего центра в текущем повороте. */
const reachDown = (b: IBody) => Math.max(...b.collider.points.map((c) => c.r - rotate(b.q, c.p)[2]));

/** Верх самого высокого предмета под точкой: взятую вещь проносим над остальными, а не сквозь них. */
const surfaceUnder = (bodies: IBody[], held: IBody, x: number, y: number) => {
  let z: number = Math.abs(x) < CABIN.tableHalfW + 0.03 ? CABIN.tableTop : CABIN.seatTop;
  for (const b of bodies) {
    if (b === held || b.isGhost || Math.hypot(b.p[0] - x, b.p[1] - y) > b.collider.bound * 0.8 + 0.02) continue;
    z = Math.max(z, b.p[2] + reachDown(b));
  }
  return z;
};

/**
 * Куда тянуть предмет вслед за курсором.
 * При тяжести курсор над столиком ведёт предмет вдоль столешницы, а выше неё — поднимает его перед окном.
 * В невесомости предмет движется в своей плоскости, параллельной экрану.
 */
export const dragTarget = (world: IPropWorld, b: IBody, ray: IRay, g: number): TVec3 => {
  const { from, dir } = ray;
  const at = (t: number): TVec3 => add(from, scale(dir, t));
  const toDepth = (y: number) => at((y - from[1]) / dir[1]);
  if (g < 0.5) {
    const p = toDepth(clamp(b.p[1], CABIN.frontY + 0.2, REACH.back));
    return [clamp(p[0], -REACH.x, REACH.x), p[1], clamp(p[2], 0.5, REACH.top)];
  }
  const down = reachDown(b);
  let floor: number = CABIN.tableTop, p: TVec3 = b.p;
  for (let i = 0; i < 2; i++) {
    const z = floor + down + HOVER, t = dir[2] < -0.02 ? (z - from[2]) / dir[2] : Infinity;
    const y = from[1] + dir[1] * t;
    p = y > REACH.back ? toDepth(REACH.back) : toDepth(Math.max(y, REACH.front));
    floor = surfaceUnder(world.bodies, b, p[0], p[1]);
  }
  return [clamp(p[0], -REACH.x, REACH.x), p[1], clamp(p[2], floor + down + HOVER, REACH.top)];
};

/** В невесомости хватает лёгкого касания: предмет отплывает по ходу курсора. */
export const nudgeAlong = (world: IPropWorld, b: IBody, dx: number, dy: number) => {
  const l = Math.hypot(dx, dy);
  if (l < 1e-4) return;
  const k = (Math.min(l * 1.4, NUDGE) / l) * Math.min(1, 0.35 * b.invMass + 0.25);
  world.nudge(b, [dx * k, 0.03 * k, dy * k]);
};
