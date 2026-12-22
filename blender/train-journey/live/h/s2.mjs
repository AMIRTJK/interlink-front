import fs from "node:fs";
export default (S) => { for (const f of [240, 1140, 2220, 3060]) { const n = `f${f}`; const b = new URL(`../shots/bg/${String(f).padStart(5, "0")}.png`, import.meta.url); if (fs.existsSync(b)) fs.copyFileSync(b, new URL(`../shots/m/${n}.bg.png`, import.meta.url)); S.t = f / 60; S.run(0.05); S.shot(n, f / 60); } };
