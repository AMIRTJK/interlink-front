import { createPropWorld } from "./out/world.mjs";
import fs from "node:fs";
const m = JSON.parse(fs.readFileSync(new URL("./assets/props.json", import.meta.url)));
const W = createPropWorld(m.bodies), by = (n) => W.bodies.find((b) => b.spec.name === n);
const f = (a) => a.map((x) => x.toFixed(3)).join(" ");
for (const b of W.bodies) { const s = b.spec.pos; console.log("home", b.spec.name.padEnd(8), "shift mm", b.homeP.map((x, i) => ((x - s[i]) * 1000).toFixed(1)).join(" "), "rot", (2 * Math.acos(Math.min(1, Math.abs(b.homeQ.reduce((a, x, i) => a + x * b.spec.rot[i], 0)))) * 57.3).toFixed(1)); }
let t = 0; const run = (s, cb) => { const n = Math.round(s * 60); for (let i = 0; i < n; i++) { t += 1 / 60; cb?.(i / n); W.advance(t % 84, 1 / 60); } };
run(1); console.log("idle", W.isIdle());
const a = by("apple"), p0 = [...a.p]; W.grab(a, [...a.p]);
run(1, (k) => { W.grip.target = [p0[0] - 0.25 * k, p0[1], p0[2] + 0.25 * k]; }); console.log("held", f(a.p), f(W.grip.target)); W.release();
let mx = 0; run(4, () => { mx = Math.max(mx, Math.hypot(...a.v)); }); console.log("dropped apple", f(a.p), "vmax", mx.toFixed(2), "sleep", a.isAsleep, "idle", W.isIdle()); for (const b of W.bodies) if (!b.isAsleep) console.log("  awake", b.spec.name, f(b.p), "v", f(b.v), "w", f(b.w), b.isTouching);
for (const b of W.bodies) if (Math.hypot(...b.p.map((x, i) => x - b.homeP[i])) > 0.004) console.log(" moved", b.spec.name, f(b.p));
const c = by("book1"); W.grab(c, [...c.p]); const q0 = [...c.p]; run(0.6, (k) => { W.grip.target = [q0[0] + 0.35 * k, q0[1] - 0.1 * k, q0[2] + 0.1 * k]; }); W.release(); run(4);
console.log("book1 thrown", f(c.p), "glasses", f(by("glasses").p), "idle", W.isIdle()); for (const b of W.bodies) if (!b.isAsleep) console.log("  awake", b.spec.name, f(b.p), "v", f(b.v), "w", f(b.w));
t = 59; const T0 = performance.now(); run(11); console.log("cruise t", t, "ms/step", ((performance.now() - T0) / 660).toFixed(2)); for (const b of W.bodies) console.log("  fl", b.spec.name.padEnd(8), f(b.p), "|", b.homeP.map((x, i) => (b.p[i] - x).toFixed(3)).join(" "));
run(14); console.log("after", t); for (const b of W.bodies) { const d = Math.hypot(...b.p.map((x, i) => x - b.homeP[i])); console.log("  back", b.spec.name.padEnd(8), (d * 1000).toFixed(1) + "mm", b.isAsleep); }
