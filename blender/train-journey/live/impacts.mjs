// Какие удары слышит звук: покой, взять-поставить, прижать к столу, уронить, полный цикл без рук.
import { createPropWorld } from "./out/world.mjs";
import fs from "node:fs";
const m = JSON.parse(fs.readFileSync(new URL("./assets/props.json", import.meta.url)));
const W = createPropWorld(m.bodies), by = (n) => W.bodies.find((b) => b.spec.name === n);
let t = 0, log = []; W.onImpact = (i) => log.push(`${t.toFixed(2)} ${i.body.spec.name}${i.other ? "+" + i.other.spec.name : ""}/${i.surface} ${i.speed.toFixed(2)}`);
const run = (s, cb) => { const n = Math.round(s * 60); for (let i = 0; i < n; i++) { t += 1 / 60; cb?.(i / n); W.advance(t % 84, 1 / 60); } };
const show = (n) => { console.log(`${n}: ${log.length}`, log.slice(0, 14).join(" | ")); log = []; };
const move = (b, to, s) => { const p = [...b.p]; run(s, (k) => { W.grip.target = p.map((x, i) => x + (to[i] - x) * k); }); };
run(3); show("покой 3 с");
const a = by("apple"), h = [...a.p]; W.grab(a, [...a.p]); move(a, [h[0], h[1], h[2] + 0.12], 0.6); show("взять яблоко"); move(a, h, 0.8); show("опустить"); move(a, [h[0], h[1], h[2] - 0.1], 0.5); run(2); show("прижать к столу 2 с"); W.release(); run(1); show("отпустить");
W.grab(a, [...a.p]); move(a, [h[0], h[1], h[2] + 0.25], 0.6); log = []; W.release(); run(3); show("уронить с 25 см");
const g = by("holder"), q = [...g.p]; W.grab(g, [...g.p]); move(g, [q[0], q[1], q[2] + 0.06], 0.5); log = []; W.release(); run(2); show("стакан с 6 см");
const p = by("pillow0"), r = [...p.p]; W.grab(p, [...p.p]); move(p, [r[0], r[1], r[2] + 0.3], 0.6); log = []; W.release(); run(2); show("подушка");
t = 10; run(0.1); log = []; run(84); show("полный круг без рук");
