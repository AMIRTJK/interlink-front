import type { IPropSpec, TQuat, TVec3 } from "../model";
import { add, cross, quatNorm, rotate, unrotate } from "./math";
import { createCollider, type ICollider } from "./shapes";

export interface IBody {
  spec: IPropSpec;
  collider: ICollider;
  invMass: number;
  p: TVec3;
  q: TQuat;
  v: TVec3;
  w: TVec3;
  homeP: TVec3;
  homeQ: TQuat;
  isHeld: boolean;
  isAsleep: boolean;
  isTouching: boolean;
  quietFor: number;
  /** Сколько секунд предмет ещё летит сам по себе после броска, прежде чем его мягко потянет на место. */
  freeFor: number;
  /** Проходит сквозь остальные: капля, пока поднимается из стакана или возвращается в него. */
  isGhost: boolean;
  /** Доля полного размера: капля вырастает из поверхности чая и втягивается обратно. */
  size: number;
  /** Собственная траектория вместо общей; есть только у капель. */
  follow?: (t: number) => TVec3;
}

export const createBody = (spec: IPropSpec): IBody => ({
  spec,
  collider: createCollider(spec.shape, spec.half),
  invMass: 1 / spec.mass,
  p: [...spec.pos], q: [...spec.rot], v: [0, 0, 0], w: [0, 0, 0],
  homeP: [...spec.pos], homeQ: [...spec.rot],
  isHeld: false, isAsleep: false, isTouching: false, quietFor: 0, freeFor: 0, isGhost: false, size: 1,
});

export const wake = (b: IBody) => {
  // Соседи толкают и спящего: без сброса накопленная за время сна скорость вышла бы рывком и стуком.
  if (b.isAsleep) { b.v = [0, 0, 0]; b.w = [0, 0, 0]; }
  b.isAsleep = false;
  b.quietFor = 0;
};

export const placeHome = (b: IBody) => {
  b.p = [...b.homeP]; b.q = [...b.homeQ];
  b.v = [0, 0, 0]; b.w = [0, 0, 0];
  b.isAsleep = true; b.isHeld = false; b.freeFor = 0;
};

/** Обратный тензор инерции, применённый к вектору в мировых осях. */
export const applyInvInertia = (b: IBody, x: TVec3): TVec3 => {
  const l = unrotate(b.q, x), i = b.collider.inertia, k = b.invMass;
  return rotate(b.q, [(l[0] * k) / i[0], (l[1] * k) / i[1], (l[2] * k) / i[2]]);
};

export const applyImpulse = (b: IBody, r: TVec3, j: TVec3, sign: number) => {
  const k = b.invMass * sign, dw = applyInvInertia(b, cross(r, j));
  b.v[0] += j[0] * k; b.v[1] += j[1] * k; b.v[2] += j[2] * k;
  b.w[0] += dw[0] * sign; b.w[1] += dw[1] * sign; b.w[2] += dw[2] * sign;
};

export const velocityAt = (b: IBody, r: TVec3): TVec3 => add(b.v, cross(b.w, r));

export const integrate = (b: IBody, dt: number) => {
  b.p[0] += b.v[0] * dt; b.p[1] += b.v[1] * dt; b.p[2] += b.v[2] * dt;
  const [x, y, z, w] = b.q, h = dt / 2, [a, c, d] = b.w;
  b.q = quatNorm([
    x + h * (a * w + c * z - d * y),
    y + h * (c * w + d * x - a * z),
    z + h * (d * w + a * y - c * x),
    w - h * (a * x + c * y + d * z),
  ]);
};
