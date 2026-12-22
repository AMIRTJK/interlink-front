import { CABIN, FLOAT_TIME, type TQuat, type TVec3 } from "../model";
import type { IBody } from "./body";
import { clamp, quatFromEuler, quatMul, smoother } from "./math";

const PERIOD = 84;
const DEG = Math.PI / 180;

/** Тяжесть для физики: 1 — рельсы, 0 — космос. Уходит быстро, возвращается вслед за опустившимися предметами. */
export const gravityAt = (t: number) => {
  const { start, end } = FLOAT_TIME;
  return t < start + 5 ? 1 - smoother((t - start + 0.4) / 0.9) : smoother((t - end + 1.6) / 2);
};

/** Нижние предметы садятся первыми: блюдце раньше сахара, книга раньше очков. */
const landingStart = (b: IBody) =>
  FLOAT_TIME.end - FLOAT_TIME.fall - 1.3 + 1.1 * clamp((b.homeP[2] - CABIN.tableTop) / 0.07, 0, 1);

/** Доля всплытия предмета: 0 — лежит на месте, 1 — парит. */
export const liftAt = (b: IBody, t: number) => {
  const { start, rise, fall } = FLOAT_TIME, delay = b.spec.float.delay;
  return smoother((t - start - delay) / rise) * (1 - smoother((t - landingStart(b)) / fall));
};

/** Где предмет должен парить в момент t, если его никто не трогал: подъём, лёгкий дрейф и медленное вращение. */
export const floatPose = (b: IBody, t: number): { p: TVec3; q: TQuat; e: number } => {
  if (b.follow) return { p: b.follow(t), q: b.q, e: 1 };
  const f = b.spec.float, e = liftAt(b, t), s = f.seed * 1.7, w = 0.55;
  const start = FLOAT_TIME.start + f.delay;
  const turn = smoother((t - start) / (landingStart(b) + FLOAT_TIME.fall - start));
  const p: TVec3 = [
    b.homeP[0] + e * (f.drift[0] + 0.012 * Math.sin(w * t * 0.9 + s)),
    b.homeP[1] + e * (f.drift[1] + 0.01 * Math.sin(w * t * 0.7 + 2.1 * s)),
    b.homeP[2] + e * (f.lift + 0.014 * Math.sin(w * t * 1.1 + 3.3 * s)),
  ];
  const angle = (i: 0 | 1 | 2) =>
    f.tilt[i] * DEG * e * (1 + 0.25 * Math.sin(w * t * 0.8 + s + i)) + 2 * Math.PI * f.spin[i] * turn;
  return { p, q: quatMul(quatFromEuler(angle(0), angle(1), angle(2)), b.homeQ), e };
};

/** Жёсткость, с которой предмет тянет к своему месту: брошенный летит по инерции, к посадке возвращаются все. */
export const guidance = (b: IBody, t: number) => {
  const landing = smoother((t - (FLOAT_TIME.end - FLOAT_TIME.fall - 2.6)) / 2.6);
  const calm = clamp(1 - b.freeFor / 4, 0, 1);
  return 0.12 + 2.4 * Math.max(calm * calm, landing) + 4 * landing;
};

/** Секунды внутри цикла [0; 84). */
export const wrapTime = (t: number) => ((t % PERIOD) + PERIOD) % PERIOD;

export const isFloatTime = (t: number) => t > FLOAT_TIME.start - 0.4 && t < FLOAT_TIME.end + 0.4;
