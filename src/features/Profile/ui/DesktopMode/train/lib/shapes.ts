import type { TPropShape, TVec3 } from "../model";
import { length } from "./math";

/** Опорная точка тела: шарик радиуса r. Одними точками касаемся препятствий, вторым телом — его полем расстояний. */
export interface IContactPoint {
  p: TVec3;
  r: number;
}

export interface ICollider {
  points: IContactPoint[];
  /** Расстояние до поверхности и нормаль наружу в системе тела. */
  distance: (p: TVec3, normal: TVec3) => number;
  /** Моменты инерции на единицу массы вокруг осей тела. */
  inertia: TVec3;
  bound: number;
}

export const boxDistance = (p: TVec3, h: TVec3, r: number, n: TVec3) => {
  const q: TVec3 = [Math.abs(p[0]) - h[0] + r, Math.abs(p[1]) - h[1] + r, Math.abs(p[2]) - h[2] + r];
  const sx = p[0] < 0 ? -1 : 1, sy = p[1] < 0 ? -1 : 1, sz = p[2] < 0 ? -1 : 1;
  if (q[0] <= 0 && q[1] <= 0 && q[2] <= 0) {
    const i = q[0] > q[1] ? (q[0] > q[2] ? 0 : 2) : q[1] > q[2] ? 1 : 2;
    n[0] = i === 0 ? sx : 0; n[1] = i === 1 ? sy : 0; n[2] = i === 2 ? sz : 0;
    return q[i] - r;
  }
  const x = Math.max(q[0], 0), y = Math.max(q[1], 0), z = Math.max(q[2], 0);
  const l = Math.hypot(x, y, z);
  n[0] = (sx * x) / l; n[1] = (sy * y) / l; n[2] = (sz * z) / l;
  return l - r;
};

const cylinderDistance = (p: TVec3, radius: number, hz: number, r: number, n: TVec3) => {
  const rho = Math.hypot(p[0], p[1]) || 1e-6;
  const a = rho - radius + r, b = Math.abs(p[2]) - hz + r, sz = p[2] < 0 ? -1 : 1;
  if (a <= 0 && b <= 0) {
    if (a > b) { n[0] = p[0] / rho; n[1] = p[1] / rho; n[2] = 0; return a - r; }
    n[0] = 0; n[1] = 0; n[2] = sz; return b - r;
  }
  const x = Math.max(a, 0), z = Math.max(b, 0), l = Math.hypot(x, z);
  n[0] = ((p[0] / rho) * x) / l; n[1] = ((p[1] / rho) * x) / l; n[2] = (sz * z) / l;
  return l - r;
};

const capsuleDistance = (p: TVec3, half: number, r: number, n: TVec3) => {
  const z = p[2] - Math.min(half, Math.max(-half, p[2]));
  const l = Math.hypot(p[0], p[1], z) || 1e-6;
  n[0] = p[0] / l; n[1] = p[1] / l; n[2] = z / l;
  return l - r;
};

/** Углы и середины рёбер: на рёбрах плоский предмет не проваливается между углами на чужой угол. */
const boxPoints = (h: TVec3, r: number, dense: boolean): IContactPoint[] => {
  const out: IContactPoint[] = [];
  const i: TVec3 = [Math.max(h[0] - r, 0), Math.max(h[1] - r, 0), Math.max(h[2] - r, 0)];
  for (let x = -1; x <= 1; x++)
    for (let y = -1; y <= 1; y++)
      for (let z = -1; z <= 1; z++) {
        const zeros = Number(x === 0) + Number(y === 0) + Number(z === 0);
        if (zeros > (dense ? 2 : 0)) continue;
        out.push({ p: [x * i[0], y * i[1], z * i[2]], r });
      }
  return out;
};

const boxInertia = (h: TVec3): TVec3 => [
  (h[1] ** 2 + h[2] ** 2) / 3, (h[0] ** 2 + h[2] ** 2) / 3, (h[0] ** 2 + h[1] ** 2) / 3,
];

export const createCollider = (shape: TPropShape, h: TVec3): ICollider => {
  const bound = length(h) + 0.002;
  if (shape === "sphere" || shape === "drop") {
    const r = h[2] * 1.02, k = 0.4 * r * r;                       // яблоко приплюснуто: стоит на донце, а не парит
    return {
      points: [{ p: [0, 0, 0], r }], inertia: [k, k, k], bound: r,
      distance: (p, n) => capsuleDistance(p, 0, r, n),
    };
  }
  if (shape === "lemon" || shape === "pen") {
    const r = (h[0] + h[1]) / 2, half = Math.max(h[2] - r, 0);
    const ends = shape === "lemon" ? 0.72 : 1;                    // у лимона носики тоньше середины
    return {
      points: [
        { p: [0, 0, 0], r },
        { p: [0, 0, h[2] - r * ends], r: r * ends },
        { p: [0, 0, -h[2] + r * ends], r: r * ends },
      ],
      inertia: boxInertia(h), bound, distance: (p, n) => capsuleDistance(p, half, r, n),
    };
  }
  if (shape === "cyl" || shape === "dish") {
    // Подстаканник: ручка в столкновениях не участвует. Блюдце: дно ниже бортика, сахар лежит в нём, а не на краю.
    const isDish = shape === "dish", radius = isDish ? h[0] : 0.0375;
    const r = Math.min(0.0025, h[2] * 0.45), foot = isDish ? 0.62 : 0.96;
    const shift = isDish ? h[2] * 0.335 : 0;
    const points: IContactPoint[] = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a);
      points.push({ p: [c * radius * foot, s * radius * foot, -h[2] + r], r });
      points.push({ p: [c * (radius - r), s * (radius - r), h[2] - r], r });
    }
    return {
      points, inertia: boxInertia([radius * 0.87, radius * 0.87, h[2]]), bound,
      distance: (p, n) => cylinderDistance([p[0], p[1], p[2] + shift], radius, h[2] - shift, r, n),
    };
  }
  if (shape === "pillow") {
    // Мягкая и пухлая: крупное скругление и чуть поджатые размеры — так она «утопает» в сиденье.
    const s: TVec3 = [h[0] * 0.8, h[1] * 0.8, h[2] * 0.62], r = Math.min(...s) * 0.75;
    return { points: boxPoints(s, r, true), inertia: boxInertia(s), bound, distance: (p, n) => boxDistance(p, s, r, n) };
  }
  const r = Math.min(0.0018, Math.min(...h) * 0.6);
  return { points: boxPoints(h, r, Math.max(...h) > 0.03), inertia: boxInertia(h), bound, distance: (p, n) => boxDistance(p, h, r, n) };
};
