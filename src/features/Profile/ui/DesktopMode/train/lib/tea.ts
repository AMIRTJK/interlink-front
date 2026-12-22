import { CABIN, FLOAT_TIME, type IPropSpec, type TVec3 } from "../model";
import { createBody, placeHome, wake, type IBody } from "./body";
import { add, clamp, rotate, scale, smoother, sub, unrotate } from "./math";

/** Дно чая относительно центра подстаканника и размеры стакана изнутри, метры. */
const BASE = CABIN.tableTop + 0.0129;
const LEVEL = 0.07;
const RADIUS = 0.0282;
const BLOB = 0.0215;
/** С этой доли подъёма шар чая полностью вышел из стакана и летает сам по себе. */
const DETACHED = 0.5;

export const TEA_MESH = { segments: 48, rows: 84 } as const;
export const TEA_BOX = { lo: [-0.045, -0.045, -0.002] as TVec3, sz: [0.09, 0.09, 0.2] as TVec3 };

/** Мелкие капли: радиус, смещение от оси стакана, высота, задержка. */
const DROPS = [
  [0.0095, 0.052, 0.03, 0.258, 0.5],
  [0.0062, -0.04, 0.024, 0.222, 1.4],
  [0.0115, -0.03, -0.036, 0.314, 0.9],
  [0.0043, 0.03, -0.028, 0.18, 2.0],
  [0.0051, 0.01, 0.042, 0.354, 1.7],
] as const;

/** Поверхность чая наклоняется по двум горизонтальным осям. */
const TILT_AXES = [0, 1] as const;

export interface ITea {
  /** Подстаканник, в котором стоит стакан. */
  holder: IBody;
  drops: IBody[];
  /** Чай внутри стакана: уровень, радиус и высота шара, пока он ещё соединён с поверхностью. */
  level: number;
  neck: { radius: number; z: number };
  tilt: [number, number];
  update: (time: number, dt: number) => void;
}

/** Ось стакана: центр подстаканника сдвинут от неё ручкой. */
export const glassAxis = (spec: IPropSpec): [number, number] => {
  const glass = spec.parts.find((p) => p.mat === "glass");
  return glass ? [glass.lo[0] + glass.sz[0] / 2, glass.lo[1] + glass.sz[1] / 2] : [0, 0];
};

const dropSpec = (name: string, r: number, pos: TVec3): IPropSpec => ({
  name, shape: "drop", mass: Math.max(4200 * r ** 3 * 3, 0.004), half: [r, r, r], pos, rot: [0, 0, 0, 1], parts: [],
  float: { lift: 0, drift: [0, 0], tilt: [0, 0, 0], spin: [0, 0, 0], delay: 0, seed: 0 },
});

const { start, end, rise, fall } = FLOAT_TIME;
const blobLift = (t: number) =>
  Math.min(smoother((t - start - 1) / (rise + 1.2)), 1 - smoother((t - (end - fall - 1.4)) / (fall + 0.4)));
const dropLift = (t: number, delay: number) =>
  Math.min(smoother((t - start - 1.6 - delay) / (rise + 1)), 1 - smoother((t - (end - fall - 1.7 - delay * 0.3)) / fall));

export const createTea = (holder: IBody): ITea => {
  const axis = glassAxis(holder.spec), offset = BASE - holder.homeP[2];
  /** Точка на оси стакана на высоте z от дна чая — с учётом того, куда стакан сейчас передвинут. */
  const inGlass = (x: number, y: number, z: number): TVec3 => add(holder.p, rotate(holder.q, [axis[0] + x, axis[1] + y, offset + z]));

  const drops = [
    { r: BLOB, x: 0, y: 0, z: 0, delay: 0 },
    ...DROPS.map(([r, x, y, z, delay]) => ({ r, x, y, z, delay })),
  ].map((d, i) => {
    const b = createBody(dropSpec(i ? `drop${i}` : "blob", d.r, inGlass(0, 0, LEVEL)));
    b.size = 0; b.isGhost = true;
    b.follow = i
      ? (t) => {
          const e = dropLift(t, d.delay), m = smoother(e * 1.4 - 0.4), s = 0.006 * e;
          return inGlass(d.x * m + s * Math.sin(0.7 * t + i), d.y * m + s * Math.cos(0.6 * t + 2 * i),
            LEVEL - 0.012 + (d.z - LEVEL + 0.012) * e + 0.008 * e * Math.sin(0.8 * t + 2 * i));
        }
      : (t) => {
          const e = blobLift(t);
          return inGlass(0.01 * e * Math.sin(0.5 * t), 0.006 * e * Math.cos(0.43 * t), LEVEL - 0.02 + (0.15 + 0.008 * Math.sin(0.6 * t)) * e);
        };
    return { b, delay: d.delay };
  });

  let prevV: TVec3 = [0, 0, 0];
  const slosh = { v: [0, 0] as [number, number] };
  const tea: ITea = {
    holder,
    drops: drops.map((d) => d.b),
    level: LEVEL,
    neck: { radius: 0, z: 0 },
    tilt: [0, 0],
    update: (t, dt) => {
      const e = blobLift(t), isDetached = e > DETACHED;
      const radius = BLOB * smoother(e * 2.6);
      tea.level = LEVEL - ((4 / 3) * radius ** 3) / RADIUS ** 2 - 0.004 * smoother(e * 1.6);
      tea.neck = { radius: isDetached ? 0 : radius, z: LEVEL - 0.02 + 0.15 * e };
      drops.forEach(({ b, delay }, i) => {
        const k = i ? dropLift(t, delay) : e, was = b.size;
        b.size = i ? smoother(k * 5) : Number(isDetached);
        b.isGhost = i ? k < 0.72 && !b.isHeld : !isDetached;
        if (b.size > 0 && was === 0) { b.p = b.follow!(t); b.v = [0, 0, 0]; b.w = [0, 0, 0]; wake(b); }
        if (b.size === 0 && !b.isAsleep) placeHome(b);
      });
      // Поверхность наклоняется против ускорения стакана и успокаивается, качнувшись несколько раз.
      const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n;
      const a = scale(sub(holder.v, prevV), 1 / Math.max(dt, 1e-3));
      prevV = [...holder.v];
      const l = unrotate(holder.q, [clamp(a[0], -25, 25), clamp(a[1], -25, 25), 0]), up = unrotate(holder.q, [0, 0, 1]);
      for (let k = 0; k < n; k++)
        for (const i of TILT_AXES) {
          const goal = e > 0.02 ? 0 : clamp(-l[i] / 9.81 - up[i], -0.5, 0.5);
          slosh.v[i] += (520 * (goal - tea.tilt[i]) - 5.5 * slosh.v[i]) * h;
          tea.tilt[i] = clamp(tea.tilt[i] + slosh.v[i] * h, -0.6, 0.6);
        }
    },
  };
  return tea;
};

/** Радиус жидкости на высоте z: цилиндр чая, плавно слитый с выходящим из него шаром. */
const radiusAt = (z: number, tea: ITea) => {
  const { radius: R, z: zc } = tea.neck, k = 0.01;
  let last = 0;
  for (let i = 0; i <= 44; i++) {
    const r = (RADIUS * i) / 44;
    let d = z - tea.level - 0.0012 * Math.exp((r - RADIUS) / 0.0018);
    if (R > 1e-4) {
      const s = Math.hypot(r, z - zc) - R, q = clamp(0.5 + (0.5 * (s - d)) / k, 0, 1);
      d = s * (1 - q) + d * q - k * q * (1 - q);
    }
    if (d < 0) last = r;
  }
  return last;
};

/** Поверхность вращения в упаковке, общей для всех сеток: 16 байт на вершину. */
export const writeTeaMesh = (tea: ITea, out: ArrayBuffer) => {
  const u16 = new Uint16Array(out), i8 = new Int8Array(out);
  const { segments, rows } = TEA_MESH, { lo, sz } = TEA_BOX;
  const top = Math.max(tea.level, tea.neck.radius > 1e-4 ? tea.neck.z + tea.neck.radius : 0) + 0.0022;
  const z = Array.from({ length: rows }, (_, i) => 0.0005 + ((top - 0.0005) * i) / (rows - 1));
  // Сгущаем строки к поверхности чая: иначе она превращается в ступеньку.
  if (tea.neck.radius < 1e-4) for (let i = 0; i < rows; i++) { const q = i / (rows - 1); z[i] = 0.0005 + (top - 0.0005) * (1 - (1 - q) ** 2.4); }
  const r = z.map((v) => radiusAt(v, tea));
  r[0] = 0; r[rows - 1] = 0;
  for (let i = 0; i < rows; i++) {
    const a = Math.max(i - 1, 0), b = Math.min(i + 1, rows - 1), zi = z[i] ?? 0, ri = r[i] ?? 0;
    const dz = (z[b] ?? zi) - (z[a] ?? zi), dr = (r[b] ?? ri) - (r[a] ?? ri), l = Math.hypot(dz, dr) || 1, nr = dz / l, nz = i === rows - 1 ? 1 : i === 0 ? -1 : -dr / l;
    for (let s = 0; s <= segments; s++) {
      const an = (s / segments) * 2 * Math.PI, c = Math.cos(an), sn = Math.sin(an), v = i * (segments + 1) + s;
      u16[v * 8] = ((ri * c - lo[0]) / sz[0]) * 65535;
      u16[v * 8 + 1] = ((ri * sn - lo[1]) / sz[1]) * 65535;
      u16[v * 8 + 2] = ((zi - lo[2]) / sz[2]) * 65535;
      i8[v * 16 + 8] = nr * c * 127; i8[v * 16 + 9] = nr * sn * 127; i8[v * 16 + 10] = nz * 127; i8[v * 16 + 11] = 127;
    }
  }

};

/** Смещение сетки чая относительно центра подстаканника. */
export const offsetFromHolder = (holder: IBody): TVec3 => [...glassAxis(holder.spec), BASE - holder.homeP[2]];
