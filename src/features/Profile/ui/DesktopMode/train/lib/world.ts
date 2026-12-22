import { EARTH_GRAVITY, type IPropSpec, type TQuat, type TVec3 } from "../model";
import { createBody, integrate, placeHome, wake, type IBody } from "./body";
import { collectContacts, solveContacts } from "./contacts";
import { floatPose, gravityAt, guidance, isFloatTime } from "./float";
import { createImpactTracker, type IImpact } from "./impacts";
import { cross, length, quatConj, quatMul, quatNorm, rotate, rotationBetween, scale, sub } from "./math";

const SUBSTEPS = 8;
const STEP = 1 / 60;
const MAX_LAG = 0.25;
const SLEEP_AFTER = 0.5;
const FREE_FLIGHT = 8;
const HOLD_RATE = 20;
/** С такой силой предмет звучит, когда его берут в руку, м/с. */
const GRAB_SPEED = 0.2;

export interface IGrip {
  body: IBody;
  target: TVec3;
}

export interface IPropWorld {
  bodies: IBody[];
  grip: IGrip | null;
  /** Кому сообщать об ударах; сама физика от слушателя не зависит. */
  onImpact: ((impact: IImpact) => void) | null;
  isIdle: () => boolean;
  advance: (time: number, dt: number) => void;
  grab: (body: IBody, target: TVec3) => void;
  release: () => void;
  nudge: (body: IBody, impulse: TVec3) => void;
}

/** Ориентация «как стоял», но с текущим разворотом вокруг вертикали: взятый предмет сам выравнивается в руке. */
const uprightPose = (b: IBody): TQuat => {
  const d = quatMul(b.q, quatConj(b.homeQ));
  const yaw = Math.hypot(d[2], d[3]) > 1e-3 ? quatNorm([0, 0, d[2], d[3]]) : ([0, 0, 0, 1] as TQuat);
  return quatMul(yaw, b.homeQ);
};

const steer = (b: IBody, q: TQuat, rate: number, dt: number) => {
  const e = rotationBetween(b.q, q), k = 1 - Math.exp(-2 * rate * dt), s = rate * rate * dt;
  for (let i = 0; i < 3; i++) b.w[i] += e[i] * s - b.w[i] * k;
};

const hold = (b: IBody, target: TVec3, g: number, dt: number) => {
  const d = sub(target, b.p), l = length(d), reach = l > 0.35 ? scale(d, 0.35 / l) : d;
  const k = 1 - Math.exp(-2 * HOLD_RATE * dt), s = HOLD_RATE * HOLD_RATE * dt;
  for (let i = 0; i < 3; i++) b.v[i] += reach[i] * s - b.v[i] * k;
  // Предмет чуть запаздывает за рукой: наклоняется по ходу движения, как настоящий.
  const lean = scale(cross([0, 0, 1], b.v), 0.22), a = length(lean);
  const tilt: TQuat = a > 1e-5
    ? [...scale(lean, Math.sin(Math.min(a, 0.7) / 2) / a), Math.cos(Math.min(a, 0.7) / 2)] as TQuat
    : [0, 0, 0, 1];
  steer(b, quatMul(tilt, g > 0.5 ? uprightPose(b) : b.q), 11, dt);
};

const applyForces = (b: IBody, t: number, g: number, isFloating: boolean, dt: number) => {
  if (isFloating) {
    const pose = floatPose(b, t), rate = guidance(b, t);
    if (pose.e > 0.0005 || g < 0.5) {
      const s = rate * rate * dt, c = 1 - Math.exp(-2 * rate * dt);
      const d = sub(pose.p, b.p), l = length(d), near = l > 0.25 ? scale(d, 0.25 / l) : d;
      for (let i = 0; i < 3; i++) b.v[i] += near[i] * s - b.v[i] * c;
      if (rate > 0.4) steer(b, pose.q, rate, dt);
      return;
    }
  }
  b.v[2] -= EARTH_GRAVITY * g * dt;
  // Лист бумаги планирует: воздух тормозит его плашмя, а ребром почти нет.
  if (b.spec.name === "ticket") {
    const n = rotate(b.q, [0, 0, 1]), vn = b.v[0] * n[0] + b.v[1] * n[1] + b.v[2] * n[2], k = 1 - Math.exp(-7 * dt);
    for (let i = 0; i < 3; i++) b.v[i] -= n[i] * vn * k;
  }
  // Подстаканник тяжёлый снизу и сам выпрямляется, поэтому чай не проливается.
  if (b.spec.shape === "cyl") steer(b, uprightPose(b), 9 * g, dt);
};

const damp = (b: IBody, g: number, dt: number) => {
  const isRolling = b.isTouching && g > 0.5;
  // Почти остановившийся предмет гасим сильнее: иначе стопка бесконечно дрожит на доли миллиметра.
  const calm = isRolling && length(b.v) < 0.06 && length(b.w) < 0.6 ? 8 : 0;
  const lin = Math.exp(-(0.15 + (isRolling ? 0.5 : 0) + calm) * dt), ang = Math.exp(-(0.3 + (isRolling ? 3.5 : 0) + calm) * dt);
  for (let i = 0; i < 3; i++) { b.v[i] *= lin; b.w[i] *= ang; }
};

const settleDown = (b: IBody, g: number) => {
  const isQuiet = !b.isHeld && b.isTouching && g > 0.95 && length(b.v) < 0.03 && length(b.w) < 0.35;
  b.quietFor = isQuiet ? b.quietFor + STEP : Math.max(0, b.quietFor - 4 * STEP);
  if (b.quietFor < SLEEP_AFTER) return;
  b.isAsleep = true;
  b.v = [0, 0, 0]; b.w = [0, 0, 0];
};

type TTracker = ReturnType<typeof createImpactTracker>;

const step = (bodies: IBody[], grip: IGrip | null, t: number, g: number, isFloating: boolean, tracker?: TTracker) => {
  const dt = STEP / SUBSTEPS;
  bodies.forEach((b) => { b.isTouching = false; });
  for (let i = 0; i < SUBSTEPS; i++) {
    for (const b of bodies) {
      if (b.isAsleep) continue;
      if (grip?.body === b) hold(b, grip.target, g, dt);
      else applyForces(b, t, g, isFloating, dt);
      damp(b, g, dt);
    }
    const contacts = collectContacts(bodies);
    tracker?.note(contacts, dt);
    solveContacts(contacts, dt, 3);
    for (const b of bodies) if (!b.isAsleep) integrate(b, dt);
  }
  for (const b of bodies) {
    b.freeFor = Math.max(0, b.freeFor - STEP);
    if (!b.isAsleep) settleDown(b, g);
  }
};

export const createPropWorld = (specs: IPropSpec[]): IPropWorld => {
  const bodies = specs.map(createBody), tracker = createImpactTracker();
  let lag = 0, lastTime = -1, wasFloating = false;
  // Модели стоят на столе с зазором в доли миллиметра: даём им осесть и запоминаем это как исходную расстановку.
  for (let i = 0; i < 120; i++) {
    step(bodies, null, 0, 1, false);
    bodies.forEach((b) => { b.v = scale(b.v, 0.6); b.w = scale(b.w, 0.6); });
  }
  bodies.forEach((b) => { b.homeP = [...b.p]; b.homeQ = [...b.q]; placeHome(b); });

  const world: IPropWorld = {
    bodies,
    grip: null,
    onImpact: null,
    isIdle: () => !world.grip && bodies.every((b) => b.isAsleep),
    advance: (time, dt) => {
      const isFloating = isFloatTime(time), jump = Math.abs(time - lastTime - dt);
      // Вкладка спала или видео перемотали: ставим предметы туда, где они должны быть в этот момент цикла.
      if (lastTime >= 0 && jump > 1.5 && jump < 82) {
        bodies.forEach((b) => {
          if (b.isHeld) return;
          placeHome(b);
          if (isFloating) { const pose = floatPose(b, time); b.p = pose.p; b.q = pose.q; wake(b); }
        });
      }
      if (isFloating && !wasFloating) bodies.forEach(wake);
      wasFloating = isFloating;
      lastTime = time;
      lag = Math.min(lag + dt, MAX_LAG);
      while (lag >= STEP) {
        lag -= STEP;
        if (world.isIdle()) continue;
        step(bodies, world.grip, time, gravityAt(time), isFloating, tracker);
        tracker.flush(world.onImpact);
      }
    },
    grab: (body, target) => {
      world.grip = { body, target };
      body.isHeld = true;
      world.onImpact?.({ body, other: null, surface: "hand", speed: GRAB_SPEED });
      // Соседи могли опираться на этот предмет — будим всех, кто рядом.
      bodies.forEach((b) => { if (length(sub(b.p, body.p)) < b.collider.bound + body.collider.bound + 0.05) wake(b); });
    },
    release: () => {
      if (!world.grip) return;
      const { body } = world.grip, l = length(body.v);
      if (l > 3) body.v = scale(body.v, 3 / l);
      body.isHeld = false;
      body.freeFor = FREE_FLIGHT;
      world.grip = null;
    },
    nudge: (body, impulse) => {
      wake(body);
      body.freeFor = Math.max(body.freeFor, FREE_FLIGHT * 0.6);
      for (let i = 0; i < 3; i++) body.v[i] += impulse[i];
    },
  };
  return world;
};
