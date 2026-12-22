import { CABIN, type TQuat, type TVec3 } from "../model";
import { quatFromEuler, rotate, unrotate, sub } from "./math";
import { boxDistance } from "./shapes";

/** Чем отзывается поверхность на удар; null — невидимая граница, она молчит. */
export type TSurface = "wood" | "cloth" | "prop";

export interface ITouch {
  friction: number;
  bounce: number;
  surface: TSurface | null;
}

/** Мягкая обивка гасит удар, дерево столика — отзывается. */
export interface IObstacle extends ITouch {
  c: TVec3;
  q: TQuat;
  h: TVec3;
  r: number;
}

const box = (c: TVec3, size: TVec3, r: number, friction: number, bounce: number, surface: TSurface, tiltY = 0): IObstacle => ({
  c, h: [size[0] / 2, size[1] / 2, size[2] / 2], r, friction, bounce, surface, q: quatFromEuler(0, tiltY, 0),
});

const tableDepth = CABIN.tableBack - CABIN.tableFront;

export const OBSTACLES: IObstacle[] = [
  box([0, (CABIN.tableBack + CABIN.tableFront) / 2, CABIN.tableTop - 0.04], [CABIN.tableHalfW * 2, tableDepth, 0.08], 0.006, 0.42, 0.22, "wood"),
  ...[-1, 1].flatMap((s) => [
    box([s * (CABIN.halfW - 0.36), -1.06, 0.442], [0.62, 1.92, 0.18], 0.05, 0.75, 0.05, "cloth"),
    box([s * (CABIN.halfW - 0.108), -1.06, 0.86], [0.17, 1.92, 0.78], 0.045, 0.75, 0.05, "cloth", s * 0.14),
    box([s * (CABIN.halfW - 0.15), -0.52, 1.235], [0.09, 0.46, 0.2], 0.04, 0.6, 0.08, "cloth", s * 0.105),
    box([s * (CABIN.halfW - 0.33), -0.105, 0.645], [0.5, 0.085, 0.09], 0.024, 0.6, 0.1, "wood"),
  ]),
];

/** Стены, пол, потолок и невидимая граница перед камерой: внутренность одной большой коробки. */
export const ROOM = { lo: [-CABIN.halfW, CABIN.frontY, 0] as TVec3, hi: [CABIN.halfW, CABIN.wallY, CABIN.ceiling] as TVec3 };

export const obstacleDistance = (o: IObstacle, p: TVec3, n: TVec3) => {
  const local = unrotate(o.q, sub(p, o.c));
  const d = boxDistance(local, o.h, o.r, n);
  const w = rotate(o.q, n);
  n[0] = w[0]; n[1] = w[1]; n[2] = w[2];
  return d;
};
