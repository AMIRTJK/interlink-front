import { CABIN, type TVec3 } from "../model";
import { applyImpulse, applyInvInertia, velocityAt, wake, type IBody } from "./body";
import { add, AXES, cross, dot, rotate, scale, sub, unrotate } from "./math";
import { OBSTACLES, obstacleDistance, ROOM, type ITouch, type TSurface } from "./obstacles";

export interface IContact {
  a: IBody;
  b: IBody | null;
  ra: TVec3;
  rb: TVec3;
  n: TVec3;
  depth: number;
  friction: number;
  target: number;
  mass: number;
  jn: number;
  jt: TVec3;
  surface: TSurface | null;
  /** Скорость сближения до решения контакта, м/с. */
  speed: number;
}

const SLOP = 0.0002;
const MAX_PUSH = 0.5;
const BOUNCE_FROM = 0.35;
const WAKE_SPEED = 0.08;

const WALL: ITouch = { friction: 0.4, bounce: 0.3, surface: "wood" };
const GUARD: ITouch = { friction: 0.1, bounce: 0.05, surface: null };
const RIM: ITouch = { friction: 0.1, bounce: 0.1, surface: null };
const PROP: ITouch = { friction: 0.38, bounce: 0.18, surface: "prop" };

/** Наклонная невидимая граница перед столиком: упавшее вперёд соскальзывает обратно на стол, а не под камеру. */
const LEDGE = { halfW: 0.43, y: -0.6, z: 1.0, k: 0.6 };
const LEDGE_N = scale([0, 1, LEDGE.k], 1 / Math.hypot(1, LEDGE.k));

const effectiveMass = (a: IBody, b: IBody | null, ra: TVec3, rb: TVec3, d: TVec3) => {
  let k = a.invMass + dot(d, cross(applyInvInertia(a, cross(ra, d)), ra));
  if (b) k += b.invMass + dot(d, cross(applyInvInertia(b, cross(rb, d)), rb));
  return 1 / k;
};

const relative = (c: IContact) => {
  const va = velocityAt(c.a, c.ra);
  return c.b ? sub(va, velocityAt(c.b, c.rb)) : va;
};

const push = (out: IContact[], a: IBody, b: IBody | null, x: TVec3, n: TVec3, depth: number, { friction, bounce, surface }: ITouch) => {
  const ra = sub(x, a.p), rb: TVec3 = b ? sub(x, b.p) : [0, 0, 0];
  const c: IContact = {
    a, b, ra, rb, n: [...n], depth, friction, target: 0, mass: effectiveMass(a, b, ra, rb, n), jn: 0, jt: [0, 0, 0], surface, speed: 0,
  };
  const vn = dot(relative(c), n);
  c.speed = -vn;
  c.target = vn < -BOUNCE_FROM ? -vn * bounce : 0;
  out.push(c);
};

const roomContacts = (out: IContact[], a: IBody, x: TVec3, r: number) => {
  for (const i of AXES) {
    const lo = x[i] - ROOM.lo[i] - r, hi = ROOM.hi[i] - x[i] - r, n: TVec3 = [0, 0, 0];
    if (lo < 0) { n[i] = 1; push(out, a, null, x, n, -lo, WALL); }
    if (hi < 0) { n[i] = -1; push(out, a, null, x, n, -hi, WALL); }
  }
  if (a.isHeld || Math.abs(x[0]) > LEDGE.halfW) return;
  const isHigh = x[2] > LEDGE.z;
  const d = isHigh ? (x[1] - LEDGE.y + LEDGE.k * (x[2] - LEDGE.z)) * LEDGE_N[1] - r : x[1] - LEDGE.y - r;
  if (d < 0 && d > -0.35) push(out, a, null, x, isHigh ? LEDGE_N : [0, 1, 0], Math.min(-d, 0.02), GUARD);
};

/** Бортик столика: медленно катящееся яблоко останавливается у края, брошенное — перелетает. */
const rimContacts = (out: IContact[], a: IBody) => {
  const h = a.p[2] - CABIN.tableTop;
  if (a.isHeld || h < 0 || h > 0.12) return;
  const r = a.spec.shape === "sphere" || a.spec.shape === "lemon" ? 0.012 : -0.01;
  for (const s of [-1, 1]) {
    const d = CABIN.tableHalfW - s * a.p[0] - r;
    if (d < 0 && d > -0.04 && Math.abs(a.v[0]) < 0.9) push(out, a, null, a.p, [-s, 0, 0], Math.min(-d, 0.01), RIM);
  }
};

const obstacleContacts = (out: IContact[], a: IBody) => {
  const n: TVec3 = [0, 0, 0];
  const near = OBSTACLES.filter((o) => obstacleDistance(o, a.p, n) < a.collider.bound);
  for (const pt of a.collider.points) {
    const x = add(a.p, rotate(a.q, pt.p));
    roomContacts(out, a, x, pt.r);
    for (const o of near) {
      const d = obstacleDistance(o, x, n) - pt.r;
      if (d < 0) push(out, a, null, sub(x, scale(n, pt.r + d / 2)), n, -d, o);
    }
  }
  rimContacts(out, a);
};

const pairContacts = (out: IContact[], a: IBody, b: IBody) => {
  const n: TVec3 = [0, 0, 0];
  const first = out.length;
  for (const pt of a.collider.points) {
    const x = add(a.p, rotate(a.q, pt.p)), l = unrotate(b.q, sub(x, b.p));
    if (Math.hypot(l[0], l[1], l[2]) > b.collider.bound + pt.r) continue;
    const d = b.collider.distance(l, n) - pt.r;
    if (d >= 0) continue;
    const w = rotate(b.q, n);
    push(out, a, b, sub(x, scale(w, pt.r + d / 2)), w, -d, PROP);
  }
  if (out.length === first) return;
  const speed = Math.max(...out.slice(first).map((c) => Math.abs(dot(relative(c), c.n))));
  if (a.isAsleep && (b.isHeld || speed > WAKE_SPEED)) wake(a);
  if (b.isAsleep && (a.isHeld || speed > WAKE_SPEED)) wake(b);
};

export const collectContacts = (bodies: IBody[]) => {
  const out: IContact[] = [];
  bodies.forEach((a, i) => {
    if (a.isGhost) return;
    if (!a.isAsleep) obstacleContacts(out, a);
    for (let j = i + 1; j < bodies.length; j++) {
      const b = bodies[j];
      if (!b || b.isGhost || (a.isAsleep && b.isAsleep)) continue;
      const r = a.collider.bound + b.collider.bound;
      if (Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1], a.p[2] - b.p[2]) > r) continue;
      pairContacts(out, a, b);
      pairContacts(out, b, a);
    }
  });
  return out;
};

export const solveContacts = (contacts: IContact[], dt: number, iterations: number) => {
  for (let k = 0; k < iterations; k++) {
    for (const c of contacts) {
      const v = relative(c), vn = dot(v, c.n);
      const bias = Math.min((0.12 * Math.max(c.depth - SLOP, 0)) / dt, MAX_PUSH);
      const jn = Math.max(c.jn + (Math.max(c.target, bias) - vn) * c.mass, 0), dj = jn - c.jn;
      c.jn = jn;
      applyImpulse(c.a, c.ra, scale(c.n, dj), 1);
      if (c.b) applyImpulse(c.b, c.rb, scale(c.n, dj), -1);

      const u = relative(c), t = sub(u, scale(c.n, dot(u, c.n))), s = Math.hypot(t[0], t[1], t[2]);
      if (s > 1e-7) {
        const m = effectiveMass(c.a, c.b, c.ra, c.rb, scale(t, 1 / s));
        const want = sub(c.jt, scale(t, m)), l = Math.hypot(want[0], want[1], want[2]), max = c.friction * c.jn;
        const next = l > max ? scale(want, max / l) : want, d = sub(next, c.jt);
        c.jt = next;
        applyImpulse(c.a, c.ra, d, 1);
        if (c.b) applyImpulse(c.b, c.rb, d, -1);
      }
      c.a.isTouching = true;
      if (c.b) c.b.isTouching = true;
    }
  }
};
