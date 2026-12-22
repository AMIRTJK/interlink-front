import type { TQuat, TVec3 } from "../model";

/** Номера осей вектора: с ними обращение к TVec3 по индексу остаётся проверенным. */
export const AXES = [0, 1, 2] as const;

export const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

/** Плавная ступень с нулевыми скоростью и ускорением на концах. */
export const smoother = (x: number) => {
  const t = clamp(x, 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
};

export const add = (a: TVec3, b: TVec3): TVec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: TVec3, b: TVec3): TVec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a: TVec3, k: number): TVec3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: TVec3, b: TVec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const length = (a: TVec3) => Math.hypot(a[0], a[1], a[2]);
export const cross = (a: TVec3, b: TVec3): TVec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const normalize = (a: TVec3): TVec3 => scale(a, 1 / (length(a) || 1));

export const quatMul = (a: TQuat, b: TQuat): TQuat => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
export const quatConj = (q: TQuat): TQuat => [-q[0], -q[1], -q[2], q[3]];
export const quatNorm = (q: TQuat): TQuat => {
  const k = 1 / (Math.hypot(q[0], q[1], q[2], q[3]) || 1);
  return [q[0] * k, q[1] * k, q[2] * k, q[3] * k];
};

export const rotate = (q: TQuat, v: TVec3): TVec3 => {
  const tx = 2 * (q[1] * v[2] - q[2] * v[1]);
  const ty = 2 * (q[2] * v[0] - q[0] * v[2]);
  const tz = 2 * (q[0] * v[1] - q[1] * v[0]);
  return [
    v[0] + q[3] * tx + q[1] * tz - q[2] * ty,
    v[1] + q[3] * ty + q[2] * tx - q[0] * tz,
    v[2] + q[3] * tz + q[0] * ty - q[1] * tx,
  ];
};
export const unrotate = (q: TQuat, v: TVec3): TVec3 => rotate([-q[0], -q[1], -q[2], q[3]], v);

export const quatFromEuler = (x: number, y: number, z: number): TQuat => {
  const qx: TQuat = [Math.sin(x / 2), 0, 0, Math.cos(x / 2)];
  const qy: TQuat = [0, Math.sin(y / 2), 0, Math.cos(y / 2)];
  const qz: TQuat = [0, 0, Math.sin(z / 2), Math.cos(z / 2)];
  return quatMul(qz, quatMul(qy, qx));
};

/** Вектор поворота (ось × угол), который переводит ориентацию from в to кратчайшим путём. */
export const rotationBetween = (from: TQuat, to: TQuat): TVec3 => {
  let d = quatMul(to, quatConj(from));
  if (d[3] < 0) d = [-d[0], -d[1], -d[2], -d[3]];
  const s = Math.hypot(d[0], d[1], d[2]);
  if (s < 1e-6) return [0, 0, 0];
  const k = (2 * Math.atan2(s, d[3])) / s;
  return [d[0] * k, d[1] * k, d[2] * k];
};

/** Матрица «тело → мир» по столбцам, как ждёт WebGL; s — равномерный масштаб тела. */
export const composeMatrix = (p: TVec3, q: TQuat, out: Float32Array, s = 1) => {
  const [x, y, z, w] = q;
  out.set([
    (1 - 2 * (y * y + z * z)) * s, 2 * (x * y + z * w) * s, 2 * (x * z - y * w) * s, 0,
    2 * (x * y - z * w) * s, (1 - 2 * (x * x + z * z)) * s, 2 * (y * z + x * w) * s, 0,
    2 * (x * z + y * w) * s, 2 * (y * z - x * w) * s, (1 - 2 * (x * x + y * y)) * s, 0,
    p[0], p[1], p[2], 1,
  ]);
  return out;
};

export const mulMatrix = (a: ArrayLike<number>, b: ArrayLike<number>) => {
  const r = new Float32Array(16);
  const cell = (c: number, i: number, k: number) => (a[k * 4 + i] ?? 0) * (b[c * 4 + k] ?? 0);
  for (let c = 0; c < 4; c++)
    for (let i = 0; i < 4; i++) r[c * 4 + i] = cell(c, i, 0) + cell(c, i, 1) + cell(c, i, 2) + cell(c, i, 3);
  return r;
};
