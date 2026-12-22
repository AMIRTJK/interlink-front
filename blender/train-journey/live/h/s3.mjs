import { screenPoint, screenRay, pickBody, dragTarget, gravityAt } from "../out/live.mjs";
import fs from "node:fs";
const m = JSON.parse(fs.readFileSync(new URL("../assets/props.json", import.meta.url)));
export default (S) => {
  const W = 1280, H = 720, w = S.world, bg = (n, f) => fs.copyFileSync(new URL(`../shots/bg/${f}.png`, import.meta.url), new URL(`../shots/d/${n}.bg.png`, import.meta.url));
  for (const n of ["apple", "pen", "glasses", "spoon", "holder", "sugar1", "pillow0", "book0", "ticket"]) { const c = screenPoint(m, S.by(n).p, W, H), b = pickBody(w.bodies, screenRay(m, c[0], c[1], W, H)); console.log("pick", n, c.map(Math.round).join(","), "->", b?.spec.name); }
  const drag = (n, path, s) => { const b = S.by(n); const c = screenPoint(m, b.p, W, H); w.grab(b, dragTarget(w, b, screenRay(m, c[0], c[1], W, H), 1));
    S.run(s, (k) => { const i = Math.min(Math.floor(k * path.length), path.length - 1), a = i ? path[i - 1] : c, f = k * path.length - i, p = [a[0] + (path[i][0] - a[0]) * f, a[1] + (path[i][1] - a[1]) * f]; w.grip.target = dragTarget(w, b, screenRay(m, p[0], p[1], W, H), gravityAt(S.t % 84)); }); };
  S.t = 4; drag("apple", [[600, 480], [560, 380]], 0.8); bg("d1", "00240"); S.shot("d1", 4); w.release(); S.run(0.25); bg("d2", "00240"); S.shot("d2", 4); S.run(1.5);
  drag("holder", [[560, 560], [520, 470]], 0.7); bg("d3", "00240"); S.shot("d3", 4); w.release(); S.run(1.2);
  drag("book1", [[700, 600], [820, 420]], 0.5); w.release(); S.run(0.12); bg("d4", "00240"); S.shot("d4", 4); S.run(2); bg("d5", "00240"); S.shot("d5", 4);
  S.t = 59; S.run(6); bg("z1", "03060"); S.shot("z1", 67); S.run(5); bg("z2", "03060"); S.shot("z2", 70); drag("lemon", [[900, 300]], 0.4); w.release(); S.run(1.5); bg("z3", "03060"); S.shot("z3", 71); };
