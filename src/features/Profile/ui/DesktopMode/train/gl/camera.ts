import { FRAME_H, FRAME_W, type ICabinManifest, type TVec3 } from "../model";
import { cross, mulMatrix, normalize } from "../lib/math";

const NEAR = 0.6;
const FAR = 4;
/** Область, которую накрывает карта солнечной тени: столик и диваны у окна. */
const SHADOW_CENTER: TVec3 = [0, -0.38, 0.9];
const SHADOW_HALF = 0.98;

/** Камера Blender; ближнюю и дальнюю плоскости ставим свои — глубина нужна только в пределах купе. */
export const createCameraMatrix = (m: ICabinManifest) => {
  const proj = Float32Array.from(m.proj);
  proj[10] = -(FAR + NEAR) / (FAR - NEAR);
  proj[14] = (-2 * FAR * NEAR) / (FAR - NEAR);
  return mulMatrix(proj, m.view);
};

export const mirrorMatrix = (viewProj: Float32Array, height: number) =>
  mulMatrix(viewProj, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, -1, 0, 0, 0, 2 * height, 1]);

export const sunMatrix = (d: TVec3) => {
  const z = normalize(d), x = normalize(cross([0, 0, 1], z)), y = cross(z, x), k = 1 / SHADOW_HALF, c = SHADOW_CENTER;
  const t = (a: TVec3) => -(a[0] * c[0] + a[1] * c[1] + a[2] * c[2]) * k;
  return new Float32Array([
    x[0] * k, y[0] * k, -z[0] * k * 0.7, 0,
    x[1] * k, y[1] * k, -z[1] * k * 0.7, 0,
    x[2] * k, y[2] * k, -z[2] * k * 0.7, 0,
    t(x), t(y), -t(z) * 0.7, 1,
  ]);
};

/** Видео вписано по правилу object-fit: cover — слой обязан повторить тот же масштаб и обрезку. */
export const coverScale = (width: number, height: number): [number, number] => {
  const k = Math.max(width / FRAME_W, height / FRAME_H);
  return [(FRAME_W * k) / width, (FRAME_H * k) / height];
};
